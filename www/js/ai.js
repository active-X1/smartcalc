(() => {
  const { $, ls, toast } = window.SC;
  const API = 'https://openrouter.ai/api/v1/chat/completions';
  const I = (n) => `<svg class="ic"><use href="#i-${n}"/></svg>`;
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  let cfg = Object.assign({ key: '', model: 'openai/gpt-4o-mini', level: 'High school' }, ls.get('sc_cfg', {}));
  let saved = ls.get('sc_chats', []);       // ONLY chats the user explicitly saved live here
  let chat = blank();                        // current chat (kept in memory until saved)
  let pending = [];                          // images waiting to be sent
  let busy = false, ctl = null, modelsLoaded = false;

  function blank() { return { id: null, title: '', msgs: [], saved: false, ts: 0 }; }
  const clone = (o) => JSON.parse(JSON.stringify(o));

  const sysPrompt = () =>
    `You are SmartCalc Study Companion, a patient, encouraging tutor for Mathematics, Physics and Chemistry (and closely related science). Teach, don't just give answers. Student level: ${cfg.level}.
For every problem:
1. If an image is attached, first say what you can read in it (the problem text, numbers, diagram labels). If something is unclear, say so and ask.
2. Name the concept or formula that applies and why.
3. Solve it in numbered steps. Show each calculation, keep units, and explain the reasoning in plain words.
4. Finish with a clearly marked "Answer:" line.
5. Add a quick check or sanity test, then one short tip or a similar practice question.
Write maths in plain text and Unicode (x², √, ×, ÷, →, ½, ΔH, H₂O). Never use LaTeX or dollar signs. Use short paragraphs, **bold** for key terms, and lists for steps. If a question is off-topic, answer briefly and steer back to studying.`;

  /* ---------- tiny markdown renderer ---------- */
  const tex = (s) => s.replace(/\\\[|\\\]|\\\(|\\\)|\$\$/g, '').replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1)/($2)').replace(/\\sqrt\{([^}]*)\}/g, '√($1)')
    .replace(/\\times/g, '×').replace(/\\cdot/g, '·').replace(/\\div/g, '÷').replace(/\\approx/g, '≈')
    .replace(/\\(?:rightarrow|to)\b/g, '→').replace(/\\([a-zA-Z]+)/g, '$1');
  function md(src) {
    const inl = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=$|[\s).,;:!?])/g, '$1<i>$2</i>');
    let o = '', list = null, code = null, m;
    const close = () => { if (list) { o += `</${list}>`; list = null; } };
    for (const l of tex(src || '').split('\n')) {
      if (/^\s*```/.test(l)) { if (code) { o += '<pre>' + esc(code.join('\n')) + '</pre>'; code = null; } else { close(); code = []; } continue; }
      if (code) { code.push(l); continue; }
      if ((m = l.match(/^\s{0,3}#{1,4}\s+(.*)/))) { close(); o += `<h4>${inl(m[1])}</h4>`; }
      else if ((m = l.match(/^\s*[-*•]\s+(.*)/))) { if (list !== 'ul') { close(); o += '<ul>'; list = 'ul'; } o += `<li>${inl(m[1])}</li>`; }
      else if ((m = l.match(/^\s*(\d+)[.)]\s+(.*)/))) { if (list !== 'ol') { close(); o += `<ol start="${m[1]}">`; list = 'ol'; } o += `<li>${inl(m[2])}</li>`; }
      else if (/^\s*(-{3,}|_{3,})\s*$/.test(l)) { close(); o += '<hr>'; }
      else if (!l.trim()) close();
      else { close(); o += `<p>${inl(l)}</p>`; }
    }
    if (code) o += '<pre>' + esc(code.join('\n')) + '</pre>';
    close();
    return o;
  }

  /* ---------- rendering ---------- */
  const msgsEl = $('#msgs');
  const PROMPTS = [
    ['∑ Math', 'Teach me how to solve quadratic equations step by step, with an example.'],
    ['⚛ Physics', 'Explain Newton’s second law with a worked example using real numbers.'],
    ['🧪 Chemistry', 'How do I balance chemical equations? Show me with a few examples.'],
  ];
  function emptyHTML() {
    return `<div class="empty"><div class="logo">✦</div><h2>What shall we study today?</h2>
      <p>Math, Physics and Chemistry, explained step by step. Attach a photo of any problem and I’ll teach it to you.</p>
      <div class="chips">${PROMPTS.map(([l, p]) => `<button data-p="${esc(p)}">${l}</button>`).join('')}</div>
      <small>Chats are only kept if you tap the bookmark to save them.</small></div>`;
  }
  function msgEl(m) {
    const d = document.createElement('div');
    d.className = 'm ' + m.role;
    if (m.role === 'user') {
      d.innerHTML = (m.imgs && m.imgs.length ? `<div class="th">${m.imgs.map((u) => `<img src="${u}" alt="attached">`).join('')}</div>` : '') +
        (m.text ? `<div class="bub">${esc(m.text).replace(/\n/g, '<br>')}</div>` : '');
    } else {
      d.innerHTML = `<div class="av">✦</div><div class="ab">${md(m.text) || '<span class="dots"><i></i><i></i><i></i></span>'}</div>`;
    }
    return d;
  }
  function renderMsgs() {
    msgsEl.innerHTML = '';
    if (!chat.msgs.length) { msgsEl.innerHTML = emptyHTML(); }
    else chat.msgs.forEach((m) => msgsEl.appendChild(msgEl(m)));
    msgsEl.scrollTop = msgsEl.scrollHeight;
    paintSave();
  }
  const paintSave = () => $('#saveBtn').classList.toggle('on', chat.saved);
  msgsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-p]');
    if (b) { $('#in').value = b.dataset.p; autosize(); $('#in').focus(); }
  });

  /* ---------- saved chats + sidebar ---------- */
  const mkTitle = () => {
    const f = chat.msgs.find((m) => m.role === 'user');
    const t = ((f && f.text) || (f && f.imgs && f.imgs.length ? 'Photo problem' : 'New chat')).replace(/\s+/g, ' ');
    return t.length > 42 ? t.slice(0, 42) + '…' : t;
  };
  function saveCurrent(silent) {
    if (!chat.msgs.length) { if (!silent) toast('Send a message first, then save'); return; }
    if (!chat.id) chat.id = uid();
    chat.title = chat.title || mkTitle(); chat.saved = true; chat.ts = Date.now();
    const copy = clone(chat), i = saved.findIndex((c) => c.id === chat.id);
    if (i >= 0) saved[i] = copy; else saved.unshift(copy);
    if (!ls.set('sc_chats', saved)) {
      copy.msgs.forEach((m) => { if (m.imgs) m.imgs = []; });   // storage full → keep the text
      ls.set('sc_chats', saved);
      toast('Saved without images (device storage is full)');
    } else if (!silent) toast('Chat saved');
    paintSave(); renderList();
  }
  function renderList() {
    const items = [...saved].sort((a, b) => b.ts - a.ts);
    $('#chatList').innerHTML = items.length
      ? '<h5>Saved chats</h5>' + items.map((c) => `<div class="ci ${c.id === chat.id ? 'on' : ''}" data-id="${c.id}"><span>${esc(c.title)}</span><button data-del="${c.id}" aria-label="Delete">${I('trash')}</button></div>`).join('')
      : '<p class="mut" style="padding:12px">Nothing saved yet. Tap the bookmark inside a chat to keep it. Unsaved chats disappear when you leave them.</p>';
    $('#modelName').textContent = cfg.model;
  }
  const dirty = () => chat.msgs.length && !chat.saved;
  function discardOk() { return !dirty() || confirm('This chat isn’t saved and will be lost. Continue?'); }
  function openChat(c) {
    if (c && c.id === chat.id) return closeDrawer();
    if (busy || !discardOk()) return;
    chat = c ? clone(c) : blank();
    pending = []; renderAttach(); renderMsgs(); renderList(); closeDrawer();
  }
  $('#chatList').onclick = (e) => {
    const del = e.target.closest('[data-del]');
    if (del) {
      if (!confirm('Delete this saved chat?')) return;
      saved = saved.filter((c) => c.id !== del.dataset.del); ls.set('sc_chats', saved);
      if (chat.id === del.dataset.del) { chat.saved = false; paintSave(); }
      return renderList();
    }
    const it = e.target.closest('[data-id]');
    if (it) openChat(saved.find((c) => c.id === it.dataset.id));
  };
  $('#newChat').onclick = () => openChat(null);
  $('#saveBtn').onclick = () => (chat.saved ? toast('Already saved — new messages are added automatically') : saveCurrent());

  let drawerOpen = false;
  function openDrawer() {
    renderList(); drawerOpen = true;
    history.pushState({ s: 'ai', d: 1 }, '', '#ai');
    $('#drawer').classList.add('open'); $('#scrim').classList.add('on');
  }
  function closeDrawer(viaPop) {
    if (!drawerOpen) return;
    drawerOpen = false;
    $('#drawer').classList.remove('open'); $('#scrim').classList.remove('on');
    if (!viaPop && history.state && history.state.d) history.back();
  }
  $('#menuBtn').onclick = openDrawer;
  $('#scrim').onclick = () => closeDrawer();
  window.SCAI = { onPop: (st) => { if (!(st && st.d)) closeDrawer(true); } };

  /* ---------- settings ---------- */
  function openSettings(msg) {
    $('#keyIn').value = cfg.key; $('#modelIn').value = cfg.model; $('#levelIn').value = cfg.level;
    if (msg) $('#setMsg').textContent = msg;
    $('#settings').classList.add('open'); loadModels();
  }
  async function loadModels() {
    if (modelsLoaded) return;
    try {
      const j = await (await fetch('https://openrouter.ai/api/v1/models')).json();
      const ids = j.data.filter((m) => ((m.architecture || {}).input_modalities || []).includes('image')).map((m) => m.id).sort();
      $('#models').innerHTML = ids.map((i) => `<option value="${i}">`).join('');
      modelsLoaded = true;
    } catch {}
  }
  $('#openSettings').onclick = () => openSettings();
  $('#setCancel').onclick = () => $('#settings').classList.remove('open');
  $('#setSave').onclick = () => {
    cfg = { key: $('#keyIn').value.trim(), model: $('#modelIn').value.trim() || 'openai/gpt-4o-mini', level: $('#levelIn').value };
    ls.set('sc_cfg', cfg); $('#settings').classList.remove('open'); renderList(); toast('Settings saved');
  };

  /* ---------- attachments ---------- */
  const shrink = (file) => new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onerror = rej;
    fr.onload = () => {
      const im = new Image();
      im.onerror = rej;
      im.onload = () => {
        const s = Math.min(1, 1024 / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', 0.75));
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
  function renderAttach() {
    $('#attach').innerHTML = pending.map((u, i) => `<div class="att"><img src="${u}" alt=""><button data-rm="${i}" aria-label="Remove">${I('x')}</button></div>`).join('');
  }
  $('#attach').onclick = (e) => { const b = e.target.closest('[data-rm]'); if (b) { pending.splice(+b.dataset.rm, 1); renderAttach(); } };
  $('#clipBtn').onclick = () => $('#file').click();
  $('#file').onchange = async (e) => {
    const files = [...e.target.files].slice(0, 4 - pending.length);
    for (const f of files) { try { pending.push(await shrink(f)); } catch { toast('Couldn’t read that image'); } }
    e.target.value = ''; renderAttach();
  };

  /* ---------- sending / streaming ---------- */
  const ta = $('#in');
  function autosize() { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 140) + 'px'; }
  ta.oninput = autosize;
  ta.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) { e.preventDefault(); send(); } };
  $('#sendBtn').onclick = send;
  function setBusy(b) { busy = b; $('#sendBtn').innerHTML = I(b ? 'stop' : 'send'); }

  const toApi = (m) => (m.role === 'user' && m.imgs && m.imgs.length
    ? { role: 'user', content: [{ type: 'text', text: m.text || 'Please analyse this image and teach me step by step.' }].concat(m.imgs.map((u) => ({ type: 'image_url', image_url: { url: u } }))) }
    : { role: m.role, content: m.text || '(empty)' });

  async function send() {
    if (busy) { if (ctl) ctl.abort(); return; }
    const text = ta.value.trim();
    if (!text && !pending.length) return;
    if (!cfg.key) return openSettings('Add your OpenRouter API key to start chatting.');
    const user = { role: 'user', text, imgs: pending.slice() }, bot = { role: 'assistant', text: '' };
    chat.msgs.push(user, bot);
    const draft = { text, imgs: pending.slice() };
    pending = []; ta.value = ''; autosize(); renderAttach(); renderMsgs();
    const el = msgsEl.lastElementChild.querySelector('.ab');
    setBusy(true); ctl = new AbortController();
    try {
      const r = await fetch(API, {
        method: 'POST', signal: ctl.signal,
        headers: { Authorization: 'Bearer ' + cfg.key, 'Content-Type': 'application/json', 'X-Title': 'SmartCalc Pro', 'HTTP-Referer': 'https://smartcalc.app' },
        body: JSON.stringify({ model: cfg.model, stream: true, messages: [{ role: 'system', content: sysPrompt() }].concat(chat.msgs.slice(0, -1).map(toApi)) }),
      });
      if (!r.ok) {
        let msg = 'Request failed (' + r.status + ')';
        try { msg = (await r.json()).error.message || msg; } catch {}
        if (r.status === 401) msg = 'Invalid API key — check it in Settings.';
        throw new Error(msg);
      }
      const rd = r.body.getReader(), dec = new TextDecoder();
      let buf = '';
      for (;;) {
        const { done, value } = await rd.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl;
        while ((nl = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, nl).trim(); buf = buf.slice(nl + 1);
          if (!line.startsWith('data:')) continue;
          const d = line.slice(5).trim();
          if (d === '[DONE]') continue;
          let j; try { j = JSON.parse(d); } catch { continue; }
          if (j.error) throw new Error(j.error.message || 'Model error');
          const c = j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content;
          if (c) {
            bot.text += c; el.innerHTML = md(bot.text);
            if (msgsEl.scrollHeight - msgsEl.scrollTop - msgsEl.clientHeight < 140) msgsEl.scrollTop = msgsEl.scrollHeight;
          }
        }
      }
    } catch (e) {
      if (e.name !== 'AbortError') toast(e.message || 'Something went wrong');
      if (!bot.text) {                       // nothing came back: undo and give the message back to the user
        chat.msgs.splice(-2, 2); ta.value = draft.text; pending = draft.imgs; autosize(); renderAttach();
      }
    }
    setBusy(false); ctl = null; renderMsgs();
    if (chat.saved) saveCurrent(true);
  }

  setBusy(false); renderMsgs(); renderList();
})();
