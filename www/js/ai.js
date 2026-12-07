/* Study Companion: on-device solver first, OpenRouter AI for everything else.
   Chat history, rename, copy/share, photo + document attachments. */
(() => {
  const { $, $$, ls, esc, I } = SC;
  const DEF = { key: '', model: 'google/gemini-2.5-flash', level: 'high school' };
  let cfg = Object.assign({}, DEF, ls.get('sc_ai', {}));
  let saved = ls.get('sc_chats', []);
  let chat = fresh(); let pending = []; let busy = false, ctl = null;
  const msgsEl = $('#msgs'), ta = $('#in');
  const MODELS = ['google/gemini-2.5-flash', 'google/gemini-2.0-flash-001', 'openai/gpt-4o-mini', 'anthropic/claude-3.5-haiku', 'meta-llama/llama-3.3-70b-instruct', 'deepseek/deepseek-chat'];
  const PROMPTS = ['Solve x² − 5x + 6 = 0', 'Area of a circle with radius 7 cm', 'Solve x + y = 10 and x − y = 2', 'What is 15% of 240?', 'Volume of a cylinder radius 3 height 5', 'Explain Newton’s second law with an example', 'How do I balance a chemical equation?', 'Perimeter of a rectangle 8 by 3', 'Teach me how to factorise quadratics'];
  const SYS = () => `You are SmartCalc's Study Companion, a patient tutor for maths, physics and chemistry (student level: ${cfg.level}). Teach step by step: restate the problem, name the idea, show each step with the formula and numbers, give a clear final answer with units, then add a one-line check or tip. Keep answers focused and friendly. Use plain text with simple Markdown (bold, numbered steps, short lists). Write maths in plain readable text (x², √, ×, ÷), not LaTeX. If an image or document is attached, read it carefully first and solve what it asks.`;

  function fresh() { return { id: 'c' + Date.now(), title: 'New chat', msgs: [], saved: false }; }
  const uid = () => 'c' + Date.now() + Math.random().toString(36).slice(2, 5);
  const persist = () => {
    const slim = saved.map((c) => ({ ...c, msgs: c.msgs.map((m) => ({ ...m, docs: m.docs && m.docs.map((d) => ({ name: d.name, mime: d.mime, text: d.text })) })) }));
    if (!ls.set('sc_chats', slim)) { saved.forEach((c) => c.msgs.forEach((m) => delete m.imgs)); ls.set('sc_chats', saved); SC.toast('Storage was full — old chat photos were dropped'); }
  };
  const saveCfg = () => ls.set('sc_ai', cfg);

  /* ---------- rendering ---------- */
  const bubble = (m, i) => {
    if (m.role === 'user') {
      const th = (m.imgs && m.imgs.length ? `<div class="th">${m.imgs.map((u) => `<img src="${u}" alt="">`).join('')}</div>` : '') +
        (m.docs && m.docs.length ? `<div class="th">${m.docs.map((d) => `<span class="dchip">${I('doc')}<span>${esc(d.name)}</span></span>`).join('')}</div>` : '');
      return `<div class="m user">${th}${m.text ? `<div class="bub">${esc(m.text).replace(/\n/g, '<br>')}</div>` : ''}</div>`;
    }
    const wait = !m.text;
    return `<div class="m assistant ${wait ? 'wait' : ''}" data-i="${i}"><div class="av">${I('bot')}</div><div style="flex:1;min-width:0"><div class="ab">${wait ? '<span class="dots"><i></i><i></i><i></i></span>' : SC.md(m.text)}</div>${wait ? '' : `<div class="mact2"><button data-act="copy" aria-label="Copy answer">${I('copy')}Copy</button><button data-act="share" aria-label="Share answer">${I('share')}Share</button>${m.local ? '<span class="tag">Solved on-device</span>' : ''}</div>`}</div></div>`;
  };
  function empty() {
    const ps = SC.shuffle(PROMPTS).slice(0, 3);
    return `<div class="empty"><div class="logo">${I('bot')}</div><h2>${esc(SC.nextAiLine())}</h2><p>Ask a question, snap a photo of your homework, or attach a PDF.</p><div class="chips">${ps.map((p) => `<button data-p="${esc(p)}">${esc(p)}</button>`).join('')}</div><small>Equations, geometry and percentages are solved instantly on your phone — no internet needed.</small></div>`;
  }
  function render(stick) {
    msgsEl.innerHTML = chat.msgs.length ? chat.msgs.map(bubble).join('') : empty();
    if (stick !== false) msgsEl.scrollTop = msgsEl.scrollHeight;
    $('#aiTitle').textContent = chat.saved ? chat.title : 'Study Companion';
    $('#saveBtn').classList.toggle('on', chat.saved);
    $('#modelName').textContent = cfg.key ? cfg.model : 'No API key set';
    sendIcon();
  }
  const sendIcon = () => { $('#sendBtn').innerHTML = busy ? I('stop') : I('send'); };
  function renderList() {
    const list = [...saved].sort((a, b) => b.updated - a.updated);
    $('#chatList').innerHTML = list.length
      ? '<h5>Saved chats</h5>' + list.map((c) => `<div class="ci ${c.id === chat.id ? 'on' : ''}" data-id="${c.id}"><span>${esc(c.title)}</span><button data-act="ren" aria-label="Rename">${I('pencil')}</button><button data-act="del" aria-label="Delete">${I('trash')}</button></div>`).join('')
      : '<p class="mut" style="padding:0 14px">No saved chats yet. Tap the bookmark to keep one.</p>';
  }

  /* ---------- drawer (back button closes it) ---------- */
  const drawerOpen = () => $('#drawer').classList.contains('open');
  function setDrawer(o) { $('#drawer').classList.toggle('open', o); $('#scrim').classList.toggle('on', o); }
  function openDrawer() { renderList(); setDrawer(true); history.pushState({ s: 'ai', d: (history.state && history.state.d) || 0, dr: 1 }, ''); }
  function closeDrawer() { if (!drawerOpen()) return; setDrawer(false); if (history.state && history.state.dr) history.back(); }
  $('#chatMenu').onclick = () => (drawerOpen() ? closeDrawer() : openDrawer());
  $('#scrim').onclick = closeDrawer;
  function askFromTool(prompt, localMd) {
    if (SC.cur !== 'ai') SC.go('ai');
    if (busy && ctl) ctl.abort();
    if (chat.msgs.length) { chat = fresh(); }
    pending = []; renderAttach(); closeDrawer();
    if (!cfg.key) {
      chat.msgs.push({ role: 'user', text: prompt.length > 260 ? prompt.slice(0, 257) + '…' : prompt }, { role: 'assistant', text: (localMd || 'Add your OpenRouter key in AI settings to get a full explanation.') + '\n\n_This is the built-in explanation. Add your OpenRouter key in AI settings for a deeper, personalised answer._', local: true });
      render(); return;
    }
    render(); ta.value = prompt; autosize(); send(true);
  }
  window.SCAI = { closeIfOpen() { if (!drawerOpen()) return false; closeDrawer(); return true; }, ask: askFromTool, onPop(st) { if (!st.dr && drawerOpen()) setDrawer(false); }, onShow() { if (!chat.msgs.length) render(); } };

  $('#newChat').onclick = () => { if (busy && ctl) ctl.abort(); chat = fresh(); pending = []; renderAttach(); closeDrawer(); render(); };
  $('#chatList').onclick = async (e) => {
    const it = e.target.closest('.ci'); if (!it) return;
    const c = saved.find((x) => x.id === it.dataset.id); if (!c) return;
    const act = e.target.closest('[data-act]');
    if (act && act.dataset.act === 'ren') return rename(c);
    if (act && act.dataset.act === 'del') {
      if (await SC.ask({ title: 'Delete chat?', text: `“${c.title}” will be removed from this device.`, ok: 'Delete', danger: true })) {
        saved = saved.filter((x) => x.id !== c.id); persist();
        if (chat.id === c.id) chat = fresh(); render(); renderList();
      }
      return;
    }
    if (busy && ctl) ctl.abort();
    chat = JSON.parse(JSON.stringify(c)); closeDrawer(); render();
  };
  async function rename(c) {
    const t = await SC.ask({ title: 'Rename chat', value: c.title, ok: 'Save' });
    if (!t) return;
    c.title = t.slice(0, 80); c.updated = Date.now(); persist();
    if (chat.id === c.id) { chat.title = c.title; $('#aiTitle').textContent = c.title; }
    renderList(); SC.toast('Renamed');
  }
  $('#aiTitle').onclick = () => { const c = saved.find((x) => x.id === chat.id); if (c) rename(c); else SC.toast('Save the chat (bookmark) to rename it'); };

  /* ---------- saving ---------- */
  function saveChat(silent) {
    if (!chat.msgs.length) return !silent && SC.toast('Nothing to save yet');
    const first = chat.msgs.find((m) => m.role === 'user');
    if (!chat.saved || chat.title === 'New chat') chat.title = ((first && (first.text || (first.docs && first.docs[0] && first.docs[0].name))) || 'Photo question').slice(0, 44);
    chat.saved = true; chat.updated = Date.now();
    const copy = JSON.parse(JSON.stringify(chat));
    const i = saved.findIndex((c) => c.id === chat.id);
    if (i >= 0) saved[i] = copy; else saved.push(copy);
    persist(); render(false); if (!silent) SC.toast('Chat saved');
  }
  $('#saveBtn').onclick = async () => {
    if (chat.saved) {
      if (await SC.ask({ title: 'Remove from saved?', text: 'The chat stays open now but won’t be kept after you start a new one.', ok: 'Remove' })) { saved = saved.filter((c) => c.id !== chat.id); chat.saved = false; persist(); render(false); }
    } else saveChat();
  };

  /* ---------- copy / share on every answer ---------- */
  msgsEl.onclick = (e) => {
    const p = e.target.closest('[data-p]'); if (p) { ta.value = p.dataset.p; autosize(); ta.focus(); return; }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const m = chat.msgs[+b.closest('.m').dataset.i]; if (!m) return;
    const text = SC.plain(m.text);
    if (b.dataset.act === 'copy') SC.copy(text, 'Answer copied'); else SC.share('Study Companion', text);
  };

  /* ---------- attachments: + → camera / photos / documents ---------- */
  const shrink = (file) => new Promise((res, rej) => {
    const r = new FileReader();
    r.onerror = rej;
    r.onload = () => {
      const img = new Image();
      img.onerror = rej;
      img.onload = () => {
        const M = 1400, k = Math.min(1, M / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.82));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
  const readAs = (file, how) => new Promise((res, rej) => { const r = new FileReader(); r.onerror = rej; r.onload = () => res(r.result); r[how](file); });
  async function addFiles(files, kind) {
    for (const f of [...files]) {
      try {
        if (f.type.startsWith('image/')) {
          if (pending.filter((p) => p.kind === 'img').length >= 4) { SC.toast('Up to 4 photos per message'); break; }
          pending.push({ kind: 'img', url: await shrink(f) });
        } else {
          if (pending.filter((p) => p.kind === 'doc').length >= 3) { SC.toast('Up to 3 documents per message'); break; }
          const ext = (f.name.split('.').pop() || '').toLowerCase();
          if (ext === 'pdf' || f.type === 'application/pdf') {
            if (f.size > 8 * 1048576) { SC.toast('PDF is over 8 MB — try a smaller one'); continue; }
            pending.push({ kind: 'doc', name: f.name, mime: 'application/pdf', data: await readAs(f, 'readAsDataURL') });
          } else if (['txt', 'md', 'csv', 'json', 'tsv', 'log'].includes(ext) || f.type.startsWith('text/')) {
            let t = await readAs(f, 'readAsText'); if (t.length > 30000) { t = t.slice(0, 30000) + '\n…(truncated)'; SC.toast('Long file — the first 30,000 characters are used'); }
            pending.push({ kind: 'doc', name: f.name, mime: 'text/plain', text: t });
          } else SC.toast('Supported documents: PDF, TXT, MD, CSV, JSON');
        }
      } catch { SC.toast('Could not read ' + f.name); }
    }
    renderAttach();
  }
  function renderAttach() {
    $('#attach').innerHTML = pending.map((p, i) => `<div class="att">${p.kind === 'img' ? `<img src="${p.url}" alt="">` : `<span class="dchip">${I('doc')}<span>${esc(p.name)}</span></span>`}<button data-i="${i}" aria-label="Remove">${I('x')}</button></div>`).join('');
    $('#attach').style.paddingBottom = pending.length ? '4px' : '0';
  }
  $('#attach').onclick = (e) => { const b = e.target.closest('button'); if (b) { pending.splice(+b.dataset.i, 1); renderAttach(); } };
  $('#plusBtn').onclick = () => SC.sheet('Add to your question', `
      <button class="srow" id="pCam"><span class="ico">${I('camera')}</span><div><b>Camera</b><small>Take a photo of a problem</small></div></button>
      <button class="srow" id="pImg"><span class="ico">${I('image')}</span><div><b>Photos</b><small>Choose from your gallery</small></div></button>
      <button class="srow" id="pDoc"><span class="ico">${I('doc')}</span><div><b>Documents</b><small>PDF, TXT, MD, CSV</small></div></button>`, (box) => {
    const pick = (inp) => () => { inp.click(); SC.closeSheet(); };
    $('#pCam', box).onclick = pick($('#fCam')); $('#pImg', box).onclick = pick($('#fImg')); $('#pDoc', box).onclick = pick($('#fDoc'));
  });
  [['#fCam', 'img'], ['#fImg', 'img'], ['#fDoc', 'doc']].forEach(([s, k]) => { $(s).onchange = (e) => { addFiles(e.target.files, k); e.target.value = ''; }; });

  /* ---------- sending ---------- */
  const autosize = () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 140) + 'px'; };
  ta.oninput = autosize;
  ta.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && window.innerWidth > 700) { e.preventDefault(); send(); } };
  $('#sendBtn').onclick = () => send();

  const apiMsg = (m) => {
    if (m.role === 'assistant') return { role: 'assistant', content: m.text };
    const docs = m.docs || [], pdfs = docs.filter((d) => d.data), txt = docs.filter((d) => d.text);
    let text = (m.text || 'Please look at the attachment and teach me how to solve it, step by step.') + txt.map((d) => `\n\n[File: ${d.name}]\n${d.text}`).join('');
    const bare = docs.filter((d) => !d.data && !d.text);
    if (bare.length) text += '\n\n(Earlier attachments not kept: ' + bare.map((d) => d.name).join(', ') + ')';
    if (!(m.imgs && m.imgs.length) && !pdfs.length) return { role: 'user', content: text };
    return { role: 'user', content: [{ type: 'text', text }, ...(m.imgs || []).map((u) => ({ type: 'image_url', image_url: { url: u } })), ...pdfs.map((d) => ({ type: 'file', file: { filename: d.name, file_data: d.data } }))] };
  };

  async function send(remote) {
    if (busy) { if (ctl) ctl.abort(); return; }
    const text = ta.value.trim();
    if (!text && !pending.length) return;
    const user = { role: 'user', text, imgs: pending.filter((p) => p.kind === 'img').map((p) => p.url), docs: pending.filter((p) => p.kind === 'doc').map(({ name, mime, data, text: t }) => ({ name, mime, data, text: t })) };
    if (!user.imgs.length) delete user.imgs; if (!user.docs.length) delete user.docs;

    // 1) on-device rules (no internet, no key)
    if (!remote && !user.imgs && !user.docs) {
      const r = window.Solver && Solver.solve(text);
      if (r) {
        chat.msgs.push(user, { role: 'assistant', text: r.text, local: true });
        ta.value = ''; autosize(); render(); if (chat.saved) saveChat(true); return;
      }
    }
    // 2) online AI
    if (!cfg.key) { openAiSettings('To answer this I need the online AI. Add your free OpenRouter key — equations, shapes and percentages still work without it.'); return; }
    chat.msgs.push(user); ta.value = ''; autosize(); pending = []; renderAttach();
    const bot = { role: 'assistant', text: '' }; chat.msgs.push(bot); render();
    busy = true; sendIcon(); ctl = new AbortController();
    const hasPdf = (user.docs || []).some((d) => d.data);
    try {
      const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST', signal: ctl.signal,
        headers: { Authorization: 'Bearer ' + cfg.key, 'Content-Type': 'application/json', 'HTTP-Referer': 'https://smartcalc.app', 'X-Title': 'SmartCalc Pro' },
        body: JSON.stringify({ model: cfg.model, stream: true, messages: [{ role: 'system', content: SYS() }, ...chat.msgs.slice(0, -1).map(apiMsg)], ...(hasPdf ? { plugins: [{ id: 'file-parser', pdf: { engine: 'pdf-text' } }] } : {}) }),
      });
      if (!r.ok) { let d = ''; try { d = (await r.json()).error.message; } catch {} throw new Error(r.status === 401 ? 'Your API key was rejected. Check it in AI settings.' : r.status === 402 ? 'Out of credits on OpenRouter.' : d || 'Request failed (' + r.status + ')'); }
      const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '';
      for (;;) {
        const { done, value } = await rd.read(); if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split('\n'); buf = lines.pop();
        for (const l of lines) {
          if (!l.startsWith('data:')) continue; const d = l.slice(5).trim(); if (!d || d === '[DONE]') continue;
          try { const t = JSON.parse(d).choices[0].delta.content; if (t) { bot.text += t; const el = $(`.m[data-i="${chat.msgs.length - 1}"] .ab`, msgsEl); if (el) { el.innerHTML = SC.md(bot.text); msgsEl.scrollTop = msgsEl.scrollHeight; } } } catch {}
        }
      }
      if (!bot.text) bot.text = 'I didn’t get a reply. Please try again.';
    } catch (e) {
      if (e.name === 'AbortError') bot.text = bot.text || '_Stopped._';
      else bot.text = (bot.text ? bot.text + '\n\n' : '') + '⚠️ ' + (/Failed to fetch|NetworkError|Load failed/i.test(e.message) ? 'No internet connection. Equations, shapes and percentages still work offline.' : e.message);
    } finally { busy = false; ctl = null; render(); if (chat.saved) saveChat(true); }
  }

  /* ---------- AI settings ---------- */
  function openAiSettings(msg) {
    SC.sheet('AI settings', `${msg ? `<div class="note" style="margin:0 24px 8px">${esc(msg)}</div>` : ''}
      <div style="padding:0 24px">
        <span class="lab">OpenRouter API key</span><input class="dtin" id="akey" type="password" placeholder="sk-or-v1-…" value="${esc(cfg.key)}" autocomplete="off">
        <small class="mut">Free keys at openrouter.ai/keys. The key stays on this device and is only sent to OpenRouter.</small>
        <span class="lab">Model</span><input class="dtin" id="amodel" list="mlist" value="${esc(cfg.model)}"><datalist id="mlist">${MODELS.map((m) => `<option value="${m}">`).join('')}</datalist>
        <span class="lab">Student level</span><div class="chrow" id="alevel">${['primary', 'junior secondary', 'high school', 'university'].map((l) => `<button data-v="${l}" class="${cfg.level === l ? 'on' : ''}">${l}</button>`).join('')}</div>
        <div class="acts"><button class="pill" id="asave">Save</button></div>
      </div>`, (box) => {
      let lv = cfg.level;
      $('#alevel', box).onclick = (e) => { const b = e.target.closest('button'); if (b) { lv = b.dataset.v; $$('#alevel button', box).forEach((x) => x.classList.toggle('on', x === b)); } };
      $('#asave', box).onclick = () => { cfg.key = $('#akey', box).value.trim(); cfg.model = $('#amodel', box).value.trim() || DEF.model; cfg.level = lv; saveCfg(); render(false); SC.closeSheet(); SC.toast('AI settings saved'); };
    });
  }
  $('#openSettings').onclick = () => { closeDrawer(); setTimeout(() => openAiSettings(), 300); };

  /* ---------- floating home + calculator (no back button here) ---------- */
  $('#aiHome').onclick = () => SC.toTools();
  $('#aiCalc').onclick = () => SC.toCalc();

  render();
})();
