/* SmartCalc core: helpers, settings, theme, navigation, sheets/dialogs, docs, support */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const I = (n, c) => `<svg class="ic ${c || ''}"><use href="#i-${n}"/></svg>`;
  const SC = { $, $$, ls, esc, I, S: null, listeners: [] };
  const FLAGS = Object.assign({ support: true }, window.SC_FLAGS || {});
  window.SC = SC;

  function toast(m) {
    const t = $('#toast');
    t.textContent = m; t.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200);
  }
  SC.toast = toast;
  SC.shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  SC.buzz = () => { if (SC.S.vib && navigator.vibrate) try { navigator.vibrate(8); } catch {} };
  SC.copy = async (text, msg) => {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch {} t.remove();
    }
    toast(msg || 'Copied');
  };
  SC.share = async (title, text) => {
    if (navigator.share) { try { await navigator.share({ title, text }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    SC.copy(text, 'Copied — paste it anywhere');
  };

  /* ---------- settings ---------- */
  const S = SC.S = Object.assign({ theme: 'system', dec: 2, nf: 'us', vib: true, deg: true }, ls.get('sc_set', {}));
  const saveS = () => ls.set('sc_set', S);
  const NF = { us: ['en-US', '1,234.5'], eu: ['de-DE', '1.234,5'], sp: ['fr-FR', '1 234,5'], none: [null, '1234.5'] };
  SC.fmt = (n, dec) => {
    if (n === null || n === undefined || !isFinite(n)) return '—';
    if (Object.is(n, -0)) n = 0;
    const d = dec === undefined ? S.dec : dec;
    let digits = d;
    const a = Math.abs(n);
    if (a !== 0 && a < 1) digits = Math.max(d, Math.min(10, Math.ceil(-Math.log10(a)) + 2));
    if (a >= 1e15) return n.toExponential(6).replace(/\.?0+e/, 'e');
    const loc = NF[S.nf][0];
    const s = loc ? n.toLocaleString(loc, { maximumFractionDigits: digits }) : String(parseFloat(n.toFixed(digits)));
    return s === '-0' ? '0' : s;
  };
  SC.parseNum = (s) => {
    s = String(s).trim().replace(/\s/g, '');
    if (S.nf === 'eu') s = s.replace(/\./g, '').replace(',', '.'); else if (S.nf === 'sp') s = s.replace(',', '.'); else s = s.replace(/,/g, '');
    return s === '' ? NaN : Number(s);
  };
  SC.on = (fn) => SC.listeners.push(fn);
  const emit = () => SC.listeners.forEach((f) => { try { f(); } catch {} });

  const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function applyTheme() {
    const dark = S.theme === 'dark' || (S.theme === 'system' && mq && mq.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const m = $('meta[name=theme-color]'); if (m) m.content = dark ? '#14130e' : '#f7f3ec';
  }
  if (mq) (mq.addEventListener ? mq.addEventListener('change', applyTheme) : mq.addListener(applyTheme));
  applyTheme();

  /* ---------- overlays: bottom sheets and dialogs ---------- */
  let sheetEl = null, skipPop = false;
  function closeSheet(viaPop) {
    if (!sheetEl) return;
    const { scr, box } = sheetEl; sheetEl = null;
    scr.classList.remove('on'); box.classList.remove('on');
    setTimeout(() => { scr.remove(); box.remove(); }, 260);
    if (!viaPop && history.state && history.state.sh) { skipPop = true; history.back(); }
  }
  function sheet(title, html, mount) {
    if (sheetEl) closeSheet(true);
    const scr = document.createElement('div'); scr.className = 'scr';
    const box = document.createElement('div'); box.className = 'bs';
    box.innerHTML = `<div class="grab"></div>${title ? `<h3>${esc(title)}</h3>` : ''}<div class="bsb">${html}</div>`;
    $('#ov').append(scr, box);
    requestAnimationFrame(() => { scr.classList.add('on'); box.classList.add('on'); });
    scr.onclick = () => closeSheet();
    sheetEl = { scr, box };
    history.pushState({ s: SC.cur, d: (history.state && history.state.d) || 0, sh: 1 }, '');
    if (mount) mount(box);
    return box;
  }
  SC.sheet = sheet; SC.closeSheet = () => closeSheet();

  function ask(o) {                                       // dialog → Promise<string|true|null>
    return new Promise((res) => {
      const scr = document.createElement('div'); scr.className = 'scr';
      const d = document.createElement('div'); d.className = 'dlg';
      d.innerHTML = `<h3>${esc(o.title || '')}</h3>${o.text ? `<p>${esc(o.text)}</p>` : ''}${o.value !== undefined ? `<input id="dlgIn" value="${esc(o.value)}" maxlength="80" autocomplete="off">` : ''}<div class="mact"><button class="lnk" data-r="0">Cancel</button><button class="lnk ${o.danger ? 'danger' : ''}" data-r="1">${esc(o.ok || 'OK')}</button></div>`;
      $('#ov').append(scr, d);
      requestAnimationFrame(() => { scr.classList.add('on'); d.classList.add('on'); });
      const inp = $('#dlgIn', d); if (inp) { inp.focus(); inp.select(); }
      const done = (v) => { SC.dlgCancel = null; scr.classList.remove('on'); d.classList.remove('on'); setTimeout(() => { scr.remove(); d.remove(); }, 220); res(v); };
      SC.dlgCancel = () => done(null);
      scr.onclick = () => done(null);
      d.onclick = (e) => { const b = e.target.closest('[data-r]'); if (b) done(b.dataset.r === '1' ? (inp ? inp.value.trim() : true) : null); };
      if (inp) inp.onkeydown = (e) => { if (e.key === 'Enter') done(inp.value.trim()); };
    });
  }
  SC.ask = ask;

  /* ---------- tiny markdown renderer (no LaTeX) ---------- */
  const tex = (s) => s.replace(/\\\[|\\\]|\\\(|\\\)|\$\$/g, '').replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1)/($2)').replace(/\\sqrt\{([^}]*)\}/g, '√($1)')
    .replace(/\\times/g, '×').replace(/\\cdot/g, '·').replace(/\\div/g, '÷').replace(/\\approx/g, '≈')
    .replace(/\\(?:rightarrow|to)\b/g, '→').replace(/\\([a-zA-Z]+)/g, '$1');
  SC.md = (src) => {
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
      else { close(); o += `<p>${inl(l).replace(/^ {2,}/, '&emsp;')}</p>`; }
    }
    if (code) o += '<pre>' + esc(code.join('\n')) + '</pre>';
    close();
    return o;
  };
  SC.plain = (md) => tex(md || '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/`/g, '').replace(/^#{1,4}\s+/gm, '');

  /* ---------- navigation ---------- */
  const screens = ['calc', 'tools', 'tool', 'ai', 'docs'];
  let trail = ['calc']; SC.cur = 'calc';
  const show = (n) => { SC.cur = n; screens.forEach((s) => $('#s-' + s).classList.toggle('on', s === n)); if (SC.onShow) SC.onShow(n); };
  function go(n, x) {
    if (history.state && history.state.s === 'root') { clearTimeout(rootTimer); rootTimer = null; history.pushState({ s: 'calc', d: 0 }, '', '#calc'); trail = ['calc']; }
    trail.push(n); history.pushState({ s: n, d: trail.length - 1, t: x }, '', '#' + n); show(n); }
  // History layout:  [root sentinel] → [calculator] → [tools] → …   Back from the calculator lands on the sentinel,
  // where we ask for a second press before the app is allowed to close.
  let rootTimer = null;
  history.replaceState({ s: 'root', d: -1 }, '', location.pathname + location.search);
  history.pushState({ s: 'calc', d: 0 }, '', '#calc');
  function rootBack() {
    toast('Press back again to exit');
    show('calc'); trail = ['calc'];
    clearTimeout(rootTimer);
    rootTimer = setTimeout(() => { rootTimer = null; if (history.state && history.state.s === 'root') { history.pushState({ s: 'calc', d: 0 }, '', '#calc'); show('calc'); } }, 2200);
  }
  window.addEventListener('popstate', (e) => {
    if (skipPop) { skipPop = false; return; }
    if (e.state && e.state.s === 'root') { rootBack(); return; }
    if (sheetEl) { closeSheet(true); return; }
    if (e.state && e.state.sh) return;
    const st = e.state || { s: 'calc', d: 0 };
    trail = trail.slice(0, st.d + 1); trail[st.d] = st.s;
    show(st.s);
    if (SC.onNav) SC.onNav(st);
    if (window.SCAI) window.SCAI.onPop(st);
  });
  const jump = (name) => {                                // go to an earlier screen in the trail, or push a new one
    const i = trail.lastIndexOf(name);
    if (i === trail.length - 1) return;
    if (i >= 0) history.go(i - (trail.length - 1)); else go(name);
  };
  SC.go = go; SC.show = show;
  SC.toCalc = () => { if (trail.length > 1) history.go(-(trail.length - 1)); else show('calc'); };
  SC.toTools = () => jump('tools');
  SC.back = () => history.back();
  $('#toTools').onclick = () => go('tools');
  $('#fabCalc').onclick = $('#fabCalc2').onclick = SC.toCalc;
  $$('[data-back]').forEach((b) => (b.onclick = () => history.back()));

  /* ---------- back button / swipe-back: go back one screen; on the calculator press twice to exit ---------- */
  let lastBack = 0;
  function handleBack() {
    if (SC.dlgCancel) return SC.dlgCancel();
    if (sheetEl) return closeSheet();
    if (window.SCAI && window.SCAI.closeIfOpen && window.SCAI.closeIfOpen()) return;
    if ($('#hist').classList.contains('open')) return $('#histClose').click();
    if (SC.cur !== 'calc' || trail.length > 1) return history.back();
    const now = Date.now();
    if (now - lastBack < 2200) { const A = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App; if (A && A.exitApp) A.exitApp(); else history.back(); return; }
    lastBack = now; toast('Press back again to exit');
  }
  SC.handleBack = handleBack;
  try {
    const A = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (A && typeof A.addListener === 'function') Promise.resolve(A.addListener('backButton', handleBack)).catch(() => {});
  } catch (e) { /* plugin not installed: the history-based fallback above still works */ }

  /* ---------- settings sheet ---------- */
  const chips = (key, opts, cur) => `<div class="chrow" data-key="${key}">${opts.map(([v, l]) => `<button data-v="${v}" class="${String(v) === String(cur) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  function openSettings() {
    const row = (ico, name, body) => `<div class="srow" style="cursor:default"><span class="ico">${I(ico)}</span><div style="flex:1"><b>${name}</b>${body}</div></div>`;
    const html =
      row('gear', 'Theme', chips('theme', [['system', 'System default'], ['dark', 'Dark'], ['light', 'Light']], S.theme)) +
      row('calc', 'Decimal places', chips('dec', [0, 1, 2, 3, 4, 6, 8].map((n) => [n, n]), S.dec)) +
      row('doc', 'Number format', chips('nf', Object.entries(NF).map(([k, v]) => [k, v[1]]), S.nf)) +
      row('calc', 'Angle unit', chips('deg', [[1, 'Degrees'], [0, 'Radians']], S.deg ? 1 : 0)) +
      `<button class="srow" data-tg="vib"><span class="ico">${I('clock')}</span><div><b>Key vibration</b><small>Tiny buzz on every key press</small></div><span class="tg sw ${S.vib ? 'on' : ''}"></span></button>`;
    sheet('Settings', html, (box) => {
      box.onclick = (e) => {
        const c = e.target.closest('.chrow button');
        if (c) {
          const k = c.parentNode.dataset.key; let v = c.dataset.v;
          if (k === 'dec') v = +v; if (k === 'deg') v = v === '1';
          S[k] = v; saveS(); $$('button', c.parentNode).forEach((b) => b.classList.toggle('on', b === c));
          if (k === 'theme') applyTheme(); emit(); return;
        }
        const t = e.target.closest('[data-tg]');
        if (t) { S.vib = !S.vib; saveS(); $('.tg', t).classList.toggle('on', S.vib); if (S.vib) SC.buzz(); }
      };
    });
  }
  SC.openSettings = openSettings;
  $('#setBtn').onclick = openSettings;

  /* ---------- menu, support, docs ---------- */
  const ACCT = { bank: 'OPay', no: '8066761823', name: 'Cyrus Akacha Cyprian' };
  function openSupport() {
    sheet('Support the developer', `
      <p class="mut" style="margin:0 24px 8px">SmartCalc Pro is built and maintained by one person. If it helps you, a small gift keeps it free and improving. Thank you! 💚</p>
      <div class="acct"><small>${ACCT.bank} account number</small><div class="n" id="acctNo">${ACCT.no}</div><div class="nm">${ACCT.name}</div></div>
      <div class="acts" style="padding:0 24px"><button class="pill" id="cpNo">Copy account number</button><button class="pill ghost" id="cpAll">Copy all details</button></div>`, (box) => {
      $('#cpNo', box).onclick = () => SC.copy(ACCT.no, 'Account number copied');
      $('#cpAll', box).onclick = () => SC.copy(`${ACCT.bank}\n${ACCT.no}\n${ACCT.name}`, 'Account details copied');
    });
  }
  function openMenu() {
    const r = (id, ico, name, sub) => `<button class="srow" data-id="${id}"><span class="ico">${I(ico)}</span><div><b>${name}</b><small>${sub}</small></div></button>`;
    sheet('SmartCalc Pro', r('docs', 'book', 'Docs', 'How to use the calculator, tools and AI') + (FLAGS.support ? r('support', 'heart', 'Support the developer', 'Send a gift via OPay') : '') + r('settings', 'gear', 'Settings', 'Theme, decimals, number format') + r('about', 'info', 'About', 'Version 3.0.0'), (box) => {
      box.onclick = (e) => {
        const b = e.target.closest('[data-id]'); if (!b) return;
        const id = b.dataset.id;
        closeSheet();
        setTimeout(() => { if (id === 'docs') go('docs'); else if (id === 'support') openSupport(); else if (id === 'settings') openSettings(); else sheet('About', `<p class="mut" style="margin:0 24px 12px">SmartCalc Pro 3.0.0 — scientific &amp; programmer calculator, 30+ tools and an AI study companion. Made by Cyrus Akacha Cyprian.</p>`); }, 280);
      };
    });
  }
  $('#menuBtn').onclick = openMenu;
  SC.openSupport = openSupport;

  const DOCS = [
    ['Calculator', `<p>The app opens on the calculator. Use the segmented control at the top to switch between <b>Simple</b>, <b>Scientific</b> and <b>Programmer</b>.</p><ul><li>The expression shows on two lines with a live preview of the answer under it.</li><li><b>Fix a mistake without clearing:</b> tap or slide your finger along the expression to put the cursor exactly where the mistake is (or use the ‹ › buttons), then type or press ⌫ right there. After pressing <kbd>=</kbd>, tap the expression to edit it again.</li><li><kbd>MC</kbd> <kbd>MR</kbd> <kbd>M+</kbd> <kbd>M−</kbd> work with the memory; the current memory shows at the top-right of the display.</li><li>Tap the clock icon for history; tap a past result to reuse it.</li><li>Scientific keys: swipe the two rows sideways for trig, inverse trig, hyperbolic, logs, roots, powers, factorial, π, e, mod and Ans. Tap <kbd>Deg</kbd>/<kbd>Rad</kbd> to switch angle units.</li></ul>`],
    ['Programmer mode (Hex · Dec · Oct · Bin)', `<p>Choose a base with the Dec / Hex / Oct / Bin tabs. Digits that don't exist in that base are greyed out, and <kbd>A</kbd>–<kbd>F</kbd> light up in Hex.</p><ul><li>Switching base converts what you typed.</li><li>Bitwise keys: <kbd>AND</kbd> <kbd>OR</kbd> <kbd>XOR</kbd> <kbd>NOT</kbd> <kbd>&lt;&lt;</kbd> <kbd>&gt;&gt;</kbd> and <kbd>mod</kbd>.</li><li>The four lines under the result show the same number in every base — tap one to switch to it.</li><li>Maths is done on whole numbers (64-bit); division drops the remainder.</li></ul>`],
    ['Tools', `<p>Tap the grid icon on the calculator to open Tools. There is no back button here — use the <b>Calculator</b> button to return.</p><ul><li>Search, or browse by category. Tap the heart inside any tool to add it to Favorites.</li><li><b>Formula Sheets</b> (Study): pick Maths, Physics or Chemistry, search or filter by topic, and read each formula with what it means, its units and a worked example. Tap a formula to copy it, <b>Copy</b> for the full explanation, or <b>Ask AI</b> to send it straight to the Study Companion.</li><li><b>GPA / CGPA</b> (5.0 or 4.0 scale), <b>Graph Plotter</b> (drag, pinch, tap to trace; finds roots, intercept and turning points), <b>Fractions</b> (with steps, mixed numbers and decimal conversion) and <b>Matrix</b> (add, subtract, multiply, determinant, inverse, transpose).</li><li><b>Converters</b> (length, speed, temperature, weight, area, volume, time, data, currency): type in any row and all the others update. Tap a unit's name to change it, tap <b>Add</b> for more units.</li><li><b>Shapes, Bodies, Equations, Percentage, Tip, BMI, Loan, Dates, Average</b>: fill the fields and results appear instantly. Tap a result to copy it; tap <b>Solution</b> to see the steps.</li><li>Currency rates update online and are remembered for offline use.</li></ul>`],
    ['Study Companion (AI)', `<p>Tap the robot card at the top of Tools. Quadratic, linear and simultaneous equations, areas, perimeters, volumes, percentages and some physics formulas are solved <b>instantly on your phone</b> with step-by-step working — no internet or key needed.</p><ul><li>Everything else goes to the online AI. Add your free OpenRouter key under <b>AI settings</b> in the chat drawer.</li><li>Tap <kbd>+</kbd> to attach a photo (camera or gallery) or a document (PDF, TXT, MD, CSV).</li><li>Every AI answer has <b>Copy</b> and <b>Share</b> buttons.</li><li>Tap the bookmark to save a chat; unsaved chats are not kept. Rename a saved chat with the pencil in the drawer, or tap its title.</li><li>The faint home and calculator buttons float over the chat and take you back.</li></ul>`],
    ['Settings', `<p>Open Settings from the gear on the Tools screen or from the menu. Choose Theme (System default, Dark or Light), decimal places, number format (1,234.5 · 1.234,5 · 1 234,5), angle unit and key vibration.</p>`],
    ['Tips', `<ul><li>Typing <kbd>200 + 10%</kbd> gives 220 — percent after a plus or minus means "of the first number".</li><li>Implicit multiplication works: <kbd>2π</kbd>, <kbd>3(4+1)</kbd>, <kbd>2sin(30)</kbd>.</li><li>Your data stays on your device. The AI key is sent only to OpenRouter.</li></ul>`],
  ];
  $('#docsBody').innerHTML = '<div class="docs">' + DOCS.map(([t, h], i) => `<details ${i === 0 ? 'open' : ''}><summary>${t}</summary><div>${h}</div></details>`).join('') + `${FLAGS.support ? '<div class="acts"><button class="pill" id="docSupport">Support the developer</button></div>' : ''}</div>`;
  if ($('#docSupport')) $('#docSupport').onclick = openSupport;
})();
