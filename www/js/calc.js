/* Calculator: Simple, Scientific and Programmer (Hex/Dec/Oct/Bin) — with an editable cursor.
   Tap or slide on the expression to move the cursor, then type or delete right there. */
(() => {
  const { $, $$, ls, esc } = SC;
  const SCI = [
    ['Deg', 'deg', 'tog'], ['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['sin⁻¹', 'asin('], ['cos⁻¹', 'acos('],
    ['tan⁻¹', 'atan('], ['sinh', 'sinh('], ['cosh', 'cosh('], ['tanh', 'tanh('], ['log', 'log('], ['ln', 'ln('],
    ['log₂', 'log2('], ['√x', '√('], ['∛x', '∛('], ['x²', '^2'], ['x³', '^3'], ['xʸ', '^'], ['10ˣ', '10^('],
    ['eˣ', 'e^('], ['1/x', '1/('], ['x!', '!'], ['|x|', 'abs('], ['π', 'π'], ['e', 'e'], ['(', '('], [')', ')'],
    ['mod', 'mod'], ['Ans', 'Ans'], ['Rand', 'rand'],
  ];
  const PAD = [
    ['AC', 'c', 'fn'], ['⌫', 'b', 'op'], ['%', '%', 'op'], ['÷', '÷', 'op'],
    ['7', '7'], ['8', '8'], ['9', '9'], ['×', '×', 'op'],
    ['4', '4'], ['5', '5'], ['6', '6'], ['−', '−', 'op'],
    ['1', '1'], ['2', '2'], ['3', '3'], ['+', '+', 'op'],
    ['±', 's', 'op'], ['0', '0'], ['.', '.'], ['=', '=', 'eq'],
  ];
  const PPAD = [
    ['AC', 'c', 'fn'], ['⌫', 'b', 'op'], ['(', '(', 'op'], ['÷', '÷', 'op'],
    ['7', '7'], ['8', '8'], ['9', '9'], ['×', '×', 'op'],
    ['4', '4'], ['5', '5'], ['6', '6'], ['−', '−', 'op'],
    ['1', '1'], ['2', '2'], ['3', '3'], ['+', '+', 'op'],
    [')', ')', 'op'], ['0', '0'], ['mod', ' MOD ', 'op sm'], ['=', '=', 'eq'],
  ];
  const BITS = [['AND', ' AND '], ['OR', ' OR '], ['XOR', ' XOR '], ['NOT', 'NOT '], ['<<', ' << '], ['>>', ' >> ']];
  const BASE_NAME = { 10: 'DEC', 16: 'HEX', 8: 'OCT', 2: 'BIN' };
  const CARET = '<i class="caret"></i>';

  let ex = '', cur = 0, fresh = false, lastEx = '', ans = 0, mem = ls.get('sc_mem', 0), mode = 'sci', base = 10;
  let hist = ls.get('sc_hist', []);
  const disp = $('#disp'), exprEl = $('#expr'), resEl = $('#res'), basesEl = $('#bases');
  const deg = () => SC.S.deg;
  const L = () => ex.slice(0, cur), R = () => ex.slice(cur);
  const put = (s) => { ex = L() + s + R(); cur += s.length; };

  const padHTML = (arr) => arr.map(([l, v, c]) => `<button class="k ${c || ''}" data-k="${esc(v)}">${l}</button>`).join('');
  $('#sci').innerHTML = SCI.map(([l, v, c]) => `<button class="sk ${c || ''}" data-k="${v}">${l}</button>`).join('');
  $('#hexRow').innerHTML = 'ABCDEF'.split('').map((l) => `<button data-k="${l}">${l}</button>`).join('');
  $('#bitRow').innerHTML = BITS.map(([l, v]) => `<button data-k="${v}">${l}</button>`).join('');
  const paintDeg = () => { const b = $('.sk.tog'); if (b) b.textContent = deg() ? 'Deg' : 'Rad'; };

  const isProg = () => mode === 'prog';
  const tryEval = (s) => {
    try { return isProg() ? Engine.progEval(s, base) : Engine.evaluate(s, { deg: deg(), ans }); } catch { return null; }
  };
  const showNum = (v) => (isProg() ? Engine.toBase(v, base) : Engine.format(v));
  const paintMem = () => { $('#memTag').textContent = mem ? 'M ' + SC.fmt(mem, 6) : ''; };

  function paintProg() {
    $$('#baseTabs button').forEach((b) => b.classList.toggle('on', +b.dataset.b === base));
    $('#baseTag').textContent = isProg() ? BASE_NAME[base] : (deg() ? 'DEG' : 'RAD');
    $$('#pad .k').forEach((b) => { const k = b.dataset.k; if (/^\d$/.test(k)) b.disabled = isProg() && +k >= base; });
    $$('#hexRow button').forEach((b) => (b.disabled = base !== 16));
  }
  function paintBases(v) {
    if (!isProg()) return;
    const rows = [[16, 'HEX'], [10, 'DEC'], [8, 'OCT'], [2, 'BIN']];
    basesEl.innerHTML = rows.map(([b, n]) => {
      let s = '0';
      if (v !== null && v !== undefined) s = Engine.toBase(v, b); if (b === 2 && s.length > 8) s = s.replace(/(?=(\d{4})+$)/g, ' ').trim();
      return `<div data-b="${b}" class="${b === base ? 'on' : ''}"><b>${n}</b><span>${s}</span></div>`;
    }).join('');
  }

  /* ----- expression line with a real cursor ----- */
  const chars = (s) => [...s].map((c, i) => `<span data-i="${i}">${esc(c)}</span>`);
  function paintExpr() {
    if (fresh && lastEx) { exprEl.innerHTML = chars(lastEx).join('') + '<span class="eqs"> =</span>'; }
    else if (!ex) exprEl.innerHTML = CARET + '<span class="ph">0</span>';
    else { const a = chars(ex); a.splice(cur, 0, CARET); exprEl.innerHTML = a.join(''); }
    const n = (fresh && lastEx ? lastEx : ex).length;
    exprEl.className = n > 40 ? 'l3' : n > 20 ? 'l2' : '';
    const c = exprEl.querySelector('.caret');
    if (c) {
      const t = c.offsetTop, h = c.offsetHeight;
      if (t < exprEl.scrollTop) exprEl.scrollTop = t; else if (t + h > exprEl.scrollTop + exprEl.clientHeight) exprEl.scrollTop = t + h - exprEl.clientHeight;
    }
  }
  function render() {
    disp.classList.remove('done', 'err');
    paintExpr();
    let p = '', cv = null;
    const pure = isProg() ? /^[0-9A-F]+$/i.test(ex.trim()) : /^[\d.]+$/.test(ex);
    if (ex.trim()) {
      const v = tryEval(ex);
      if (v !== null) { cv = v; if (!pure) p = showNum(v); }
    }
    resEl.textContent = p;
    paintBases(cv);
    paintMem();
    if (fresh && lastEx) disp.classList.add('done');
  }
  const startEdit = () => { if (fresh) { if (lastEx) ex = lastEx; fresh = false; lastEx = ''; cur = ex.length; disp.classList.remove('done'); } };
  function idxFromPoint(x, y) {
    const spans = $$('span[data-i]', exprEl); if (!spans.length) return ex.length;
    let best = null, bd = 1e9;
    for (const s of spans) {
      const r = s.getBoundingClientRect();
      const dy = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0, dx = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
      const d = dy * 4 + dx; if (d < bd) { bd = d; best = [s, r]; }
    }
    return +best[0].dataset.i + (x > (best[1].left + best[1].right) / 2 ? 1 : 0);
  }
  let dragging = false;
  exprEl.addEventListener('pointerdown', (e) => {
    if (!(ex || lastEx)) return;
    if (fresh) { startEdit(); paintExpr(); render(); }
    dragging = true; exprEl.setPointerCapture(e.pointerId);
    cur = Math.min(ex.length, idxFromPoint(e.clientX, e.clientY)); paintExpr();
  });
  exprEl.addEventListener('pointermove', (e) => { if (!dragging) return; const i = Math.min(ex.length, idxFromPoint(e.clientX, e.clientY)); if (i !== cur) { cur = i; paintExpr(); } });
  const endDrag = () => { dragging = false; };
  exprEl.addEventListener('pointerup', endDrag); exprEl.addEventListener('pointercancel', endDrag);
  function nudge(d) { startEdit(); cur = Math.max(0, Math.min(ex.length, cur + d)); paintExpr(); }

  /* ----- editing at the cursor ----- */
  function ins(v) {
    if (fresh) {
      const opLike = isProg() ? /^\s*(AND|OR|XOR|MOD|<<|>>|[+−×÷])/.test(v) : /^([+−×÷^!%]|mod)/.test(v);
      if (!opLike) { ex = ''; cur = 0; } else cur = ex.length;
      fresh = false; lastEx = ''; disp.classList.remove('done');
    }
    const l = L(), r = R();
    if (isProg()) {
      if (/^\d$/.test(v) && +v >= base) return;
      if (/^[+−×÷]$/.test(v)) {
        if (!l.trim() && v !== '−') return;
        if (/[+−×÷]$/.test(l)) { ex = l.slice(0, -1) + v + r; cur = l.length; return render(); }
      }
      put(v); return render();
    }
    if (v === '.') { const lm = /[\d.]*$/.exec(l)[0], rm = /^[\d.]*/.exec(r)[0]; if ((lm + rm).includes('.')) return; }
    if (/^[+−×÷]$/.test(v)) {
      if (!l && v !== '−') return;
      if (/[+−×÷]$/.test(l)) { const nl = v === '−' && /[×÷]$/.test(l) ? l + v : l.slice(0, -1) + v; ex = nl + r; cur = nl.length; return render(); }
    } else if (l === '0' && /\d/.test(v) && !/^[\d.]/.test(r)) { ex = v + r; cur = v.length; return render(); }
    put(v); render();
  }
  function back() {
    if (fresh) { startEdit(); }
    if (!cur) return render();
    const l = L();
    const nl = isProg()
      ? l.replace(/\s?(?:AND|OR|XOR|NOT|MOD|<<|>>)\s?$|[\s\S]$/, '')
      : l.replace(/(?:a?(?:sin|cos|tan)h?\(|log2\(|log\(|ln\(|abs\(|[√∛]\(|Ans|rand|mod)$|[\s\S]$/, '');
    ex = nl + R(); cur = nl.length; render();
  }
  function sign() {
    startEdit();
    if (isProg()) { ex = ex.trim() ? (ex.startsWith('−') ? ex.slice(1) : '−' + ex) : '−'; cur = ex.length; return render(); }
    const num = '(\\d+\\.?\\d*(?:E[+-]?\\d+)?|\\.\\d+)', l = L();
    let nl = l;
    if (!l) nl = '−';
    else {
      const m = l.match(new RegExp('\\(−' + num + '\\)$'));
      if (m) nl = l.replace(new RegExp('\\(−' + num + '\\)$'), m[1]);
      else if (new RegExp(num + '$').test(l)) nl = l.replace(new RegExp(num + '$'), '(−$1)');
    }
    ex = nl + R(); cur = nl.length; render();
  }
  function equals() {
    if (fresh) return;
    if (!ex.trim()) return;
    const v = tryEval(ex);
    if (v === null) {
      disp.classList.add('err'); resEl.textContent = 'Error';
      setTimeout(() => { if (!disp.classList.contains('done')) render(); }, 800);
      return;
    }
    const s = showNum(v);
    hist.unshift({ e: ex.trim() + (isProg() ? ' (' + BASE_NAME[base] + ')' : ''), r: s, m: isProg() ? base : 0 }); hist = hist.slice(0, 60); ls.set('sc_hist', hist);
    ans = isProg() ? Number(v) : v;
    lastEx = ex.trim(); ex = s; cur = s.length; fresh = true;
    resEl.textContent = s; paintBases(v); paintExpr(); disp.classList.add('done');
  }
  const curValue = () => {
    if (!ex.trim()) return ans || 0;
    const v = tryEval(ex); if (v === null) return null;
    return isProg() ? Number(v) : v;
  };
  function memory(k) {
    if (k === 'MC') mem = 0;
    else if (k === 'MR') { ins(isProg() ? Engine.toBase(BigInt(Math.trunc(mem)), base) : Engine.format(mem)); }
    else { const v = curValue(); if (v === null) return SC.toast('Finish the expression first'); mem += k === 'M+' ? v : -v; }
    ls.set('sc_mem', mem); paintMem();
    if (k !== 'MR') SC.toast(k === 'MC' ? 'Memory cleared' : 'Memory = ' + SC.fmt(mem, 6));
  }
  function key(k) {
    SC.buzz();
    if (k === 'c') { ex = ''; cur = 0; fresh = false; lastEx = ''; render(); }
    else if (k === 'b') back();
    else if (k === '=') equals();
    else if (k === 's') sign();
    else if (k === 'CL') nudge(-1);
    else if (k === 'CR') nudge(1);
    else if (k === 'deg') { SC.S.deg = !SC.S.deg; ls.set('sc_set', SC.S); paintDeg(); paintProg(); render(); }
    else if (['MC', 'MR', 'M+', 'M-'].includes(k)) memory(k);
    else ins(k);
  }
  $('#s-calc').addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]'); if (b && !b.disabled) key(b.dataset.k);
    const t = e.target.closest('#baseTabs [data-b]'); if (t) setBase(+t.dataset.b);
    const r = e.target.closest('#bases [data-b]'); if (r) setBase(+r.dataset.b);
  });

  function setBase(nb) {
    if (nb === base) return;
    startEdit();
    ex = Engine.convertExpr(ex, base, nb); base = nb; cur = ex.length;
    paintProg(); render();
  }
  function setMode(m) {
    const was = mode;
    if (was === 'prog' && m !== 'prog') { ex = Engine.convertExpr(ex, base, 10).replace(/\s*(AND|OR|XOR|NOT|MOD|<<|>>)\s*/g, ''); base = 10; }
    mode = m;
    const s = $('#s-calc'); s.classList.toggle('simple', m === 'simple'); s.classList.toggle('prog', m === 'prog');
    $$('#modeSeg button').forEach((b) => b.classList.toggle('on', b.dataset.m === m));
    $('#pad').innerHTML = padHTML(m === 'prog' ? PPAD : PAD);
    if (was !== m) { ex = ''; cur = 0; fresh = false; lastEx = ''; }
    ls.set('sc_mode', m); paintDeg(); paintProg(); render();
  }
  $$('#modeSeg button').forEach((b) => (b.onclick = () => setMode(b.dataset.m)));

  const histOpen = (o) => $('#hist').classList.toggle('open', o);
  function histRender() {
    $('#histList').innerHTML = hist.length
      ? hist.map((h, i) => `<div class="hi" data-i="${i}"><small>${esc(h.e)}</small><b>${esc(h.r)}</b></div>`).join('')
      : '<p class="mut">No calculations yet.</p>';
  }
  $('#histBtn').onclick = () => { histRender(); histOpen(true); };
  $('#histClose').onclick = () => histOpen(false);
  $('#histClear').onclick = () => { hist = []; ls.set('sc_hist', hist); histRender(); };
  $('#histList').onclick = (e) => {
    const r = e.target.closest('.hi'); if (!r) return;
    const h = hist[+r.dataset.i];
    if (isProg()) { ex = h.m ? Engine.convertExpr(h.r, h.m, base) : h.r; } else if (!h.m) ex = h.r; else return SC.toast('That result is from Programmer mode');
    fresh = false; lastEx = ''; cur = ex.length; render(); histOpen(false);
  };

  document.addEventListener('keydown', (e) => {
    if (SC.cur !== 'calc' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); return nudge(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); return nudge(1); }
    const map = { '*': '×', '/': '÷', '-': '−', Enter: '=', '=': '=', Backspace: 'b', Escape: 'c' };
    const k = map[e.key] || (isProg() ? e.key.toUpperCase() : e.key);
    if (/^[\d.+×÷−()^!%=bc]$/.test(k) || (isProg() && /^[A-F]$/.test(k) && base === 16)) { e.preventDefault(); key(k); }
  });
  SC.on(() => { paintDeg(); paintProg(); render(); });

  setMode(ls.get('sc_mode', 'sci') === 'prog' ? 'sci' : ls.get('sc_mode', 'sci'));
})();
