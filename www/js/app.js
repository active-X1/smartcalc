(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  };
  function toast(m) {
    const t = $('#toast');
    t.textContent = m; t.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2400);
  }
  window.SC = { $, $$, ls, toast };

  /* ---------- navigation: calculator is home, hardware back walks back through history ---------- */
  const screens = ['calc', 'tools', 'age', 'cur', 'unit', 'ai'];
  const show = (n) => screens.forEach((s) => $('#s-' + s).classList.toggle('on', s === n));
  const go = (n) => { history.pushState({ s: n }, '', '#' + n); show(n); };
  history.replaceState({ s: 'calc' }, '', '#calc');
  window.addEventListener('popstate', (e) => {
    show((e.state && e.state.s) || 'calc');
    if (window.SCAI) window.SCAI.onPop(e.state);
  });
  $('#toTools').onclick = () => go('tools');
  $$('[data-back]').forEach((b) => (b.onclick = () => history.back()));
  $$('[data-go]').forEach((b) => (b.onclick = () => go(b.dataset.go)));

  /* ---------- theme ---------- */
  const setTheme = (light) => {
    document.body.classList.toggle('light', light);
    $('#themeBtn').textContent = light ? '☀️' : '🌙';
    $('meta[name=theme-color]').content = light ? '#f1f4fb' : '#0a0f1f';
    ls.set('sc_light', light);
  };
  $('#themeBtn').onclick = () => setTheme(!document.body.classList.contains('light'));
  setTheme(ls.get('sc_light', false));

  /* ---------- calculator ---------- */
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
  let ex = '', fresh = false, ans = 0, deg = ls.get('sc_deg', true), hist = ls.get('sc_hist', []);
  const disp = $('#disp'), exprEl = $('#expr'), resEl = $('#res');

  $('#sci').innerHTML = SCI.map(([l, v, c]) => `<button class="sk ${c || ''}" data-k="${v}">${l}</button>`).join('');
  $('#pad').innerHTML = PAD.map(([l, v, c]) => `<button class="k ${c || ''}" data-k="${v}">${l}</button>`).join('');
  const degBtn = $('.sk.tog');
  const paintDeg = () => (degBtn.textContent = deg ? 'Deg' : 'Rad');
  paintDeg();

  const tryEval = (s) => { try { return Engine.evaluate(s, { deg, ans }); } catch { return null; } };

  function render() {
    disp.classList.remove('done', 'err');
    exprEl.textContent = ex || '0';
    exprEl.className = ex.length > 22 ? 'l3' : ex.length > 11 ? 'l2' : '';
    exprEl.scrollLeft = exprEl.scrollWidth;
    let p = '';
    if (ex && !/^[\d.]+$/.test(ex)) { const v = tryEval(ex); if (v !== null) p = '= ' + Engine.format(v); }
    resEl.textContent = p;
  }
  function ins(v) {
    if (fresh) {
      if (!/^([+−×÷^!%]|mod)/.test(v)) ex = '';
      fresh = false;
    }
    if (v === '.' && /\d*\.\d*$/.test(ex)) return;
    if (/^[+−×÷]$/.test(v)) {
      if (!ex && v !== '−') return;
      if (/[+−×÷]$/.test(ex)) ex = v === '−' && /[×÷]$/.test(ex) ? ex + v : ex.slice(0, -1) + v;
      else ex += v;
    } else if (ex === '0' && /\d/.test(v)) ex = v;
    else ex += v;
    render();
  }
  function back() {
    fresh = false;
    ex = ex.replace(/(?:a?(?:sin|cos|tan)h?\(|log2\(|log\(|ln\(|abs\(|[√∛]\(|Ans|rand|mod)$|[\s\S]$/, '');
    render();
  }
  function sign() {
    const num = '(\\d+\\.?\\d*(?:E[+-]?\\d+)?|\\.\\d+)';
    if (!ex) { ex = '−'; return render(); }
    const m = ex.match(new RegExp('\\(−' + num + '\\)$'));
    if (m) ex = ex.replace(new RegExp('\\(−' + num + '\\)$'), m[1]);
    else if (new RegExp(num + '$').test(ex)) ex = ex.replace(new RegExp(num + '$'), '(−$1)');
    fresh = false;
    render();
  }
  function equals() {
    if (!ex) return;
    const v = tryEval(ex);
    if (v === null) {
      disp.classList.add('err'); resEl.textContent = 'Error';
      setTimeout(() => { if (!disp.classList.contains('done')) render(); }, 800);
      return;
    }
    const s = Engine.format(v);
    hist.unshift({ e: ex, r: s }); hist = hist.slice(0, 60); ls.set('sc_hist', hist);
    ans = v;
    exprEl.textContent = ex + ' ='; exprEl.className = ''; resEl.textContent = s;
    disp.classList.add('done');
    ex = s; fresh = true;
  }
  function key(k) {
    if (k === 'c') { ex = ''; fresh = false; render(); }
    else if (k === 'b') back();
    else if (k === '=') equals();
    else if (k === 's') sign();
    else if (k === 'deg') { deg = !deg; ls.set('sc_deg', deg); paintDeg(); render(); }
    else ins(k);
  }
  $('#s-calc').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) key(b.dataset.k); });

  const setMode = (m) => {
    $('#s-calc').classList.toggle('simple', m === 'simple');
    $$('#modeSeg button').forEach((b) => b.classList.toggle('on', b.dataset.m === m));
    ls.set('sc_mode', m);
  };
  $$('#modeSeg button').forEach((b) => (b.onclick = () => setMode(b.dataset.m)));
  setMode(ls.get('sc_mode', 'sci'));

  // history sheet
  const histOpen = (o) => $('#hist').classList.toggle('open', o);
  function histRender() {
    $('#histList').innerHTML = hist.length
      ? hist.map((h, i) => `<div class="hi" data-i="${i}"><small>${h.e.replace(/</g, '&lt;')}</small><b>${h.r}</b></div>`).join('')
      : '<p class="mut">No calculations yet.</p>';
  }
  $('#histBtn').onclick = () => { histRender(); histOpen(true); };
  $('#histClose').onclick = () => histOpen(false);
  $('#histClear').onclick = () => { hist = []; ls.set('sc_hist', hist); histRender(); };
  $('#histList').onclick = (e) => {
    const r = e.target.closest('.hi');
    if (!r) return;
    ex = hist[+r.dataset.i].r; fresh = false; render(); histOpen(false);
  };

  // physical keyboard (handy when testing in a browser)
  document.addEventListener('keydown', (e) => {
    if (!$('#s-calc').classList.contains('on') || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const map = { '*': '×', '/': '÷', '-': '−', Enter: '=', '=': '=', Backspace: 'b', Escape: 'c' };
    const k = map[e.key] || e.key;
    if (/^[\d.+×÷−()^!%=bc]$/.test(k)) { e.preventDefault(); key(k); }
  });
  render();

  /* ---------- age calculator ---------- */
  const iso = (d) => d.toISOString().slice(0, 10);
  const dob = $('#dob'), asof = $('#asof');
  asof.value = iso(new Date());
  const ls_dob = ls.get('sc_dob', ''); if (ls_dob) dob.value = ls_dob;
  function age() {
    const out = $('#ageOut');
    if (!dob.value || !asof.value) { out.innerHTML = ''; return; }
    const [ay, am, ad] = dob.value.split('-').map(Number), [by, bm, bd] = asof.value.split('-').map(Number);
    if (Date.UTC(by, bm - 1, bd) < Date.UTC(ay, am - 1, ad)) { out.innerHTML = '<div class="stat w"><small>Date of birth is after the chosen date.</small></div>'; return; }
    ls.set('sc_dob', dob.value);
    let y = by - ay, m = bm - am, d = bd - ad;
    if (d < 0) { m--; d += new Date(by, bm - 1, 0).getDate(); }
    if (m < 0) { y--; m += 12; }
    const days = Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 864e5);
    let nb = Date.UTC(by, am - 1, ad); if (nb < Date.UTC(by, bm - 1, bd)) nb = Date.UTC(by + 1, am - 1, ad);
    const toNext = Math.round((nb - Date.UTC(by, bm - 1, bd)) / 864e5);
    const wk = new Date(ay, am - 1, ad).toLocaleDateString(undefined, { weekday: 'long' });
    const n = (x) => x.toLocaleString();
    out.innerHTML = `
      <div class="stat w"><b>${y} years, ${m} months, ${d} days</b><small>Exact age</small></div>
      <div class="stat"><b>${n(days)}</b><small>Total days</small></div>
      <div class="stat"><b>${n(Math.floor(days / 7))}</b><small>Total weeks</small></div>
      <div class="stat"><b>${n(y * 12 + m)}</b><small>Total months</small></div>
      <div class="stat"><b>${n(days * 24)}</b><small>Total hours</small></div>
      <div class="stat"><b>${toNext === 0 ? '🎉 Today!' : toNext + ' days'}</b><small>Next birthday</small></div>
      <div class="stat"><b>${wk}</b><small>Day you were born</small></div>`;
  }
  dob.oninput = asof.oninput = age; age();

  /* ---------- currency ---------- */
  const FALLBACK = { USD: 1, EUR: 0.92, GBP: 0.79, NGN: 1500, GHS: 15, KES: 129, ZAR: 18, INR: 84, CNY: 7.2, JPY: 150, CAD: 1.37, AUD: 1.5, AED: 3.67, XOF: 610, EGP: 49, SAR: 3.75 };
  let cache = ls.get('sc_rates', null);
  let rates = cache ? cache.r : FALLBACK;
  const cf = $('#curFrom'), ct = $('#curTo'), ca = $('#curAmt');
  let dn = null; try { dn = new Intl.DisplayNames(undefined, { type: 'currency' }); } catch {}
  function fillCur() {
    const f = cf.value || 'USD', t = ct.value || 'NGN';
    const opts = Object.keys(rates).sort().map((c) => { let n = ''; try { n = dn ? ' — ' + dn.of(c) : ''; } catch {} return `<option value="${c}">${c}${n}</option>`; }).join('');
    cf.innerHTML = ct.innerHTML = opts; cf.value = f; ct.value = t;
  }
  function calcCur() {
    const a = parseFloat(ca.value), f = rates[cf.value], t = rates[ct.value];
    const nf = new Intl.NumberFormat(undefined, { maximumFractionDigits: 4 });
    if (!isFinite(a) || !f || !t) { $('#curOut').textContent = '—'; return; }
    $('#curOut').textContent = `${nf.format((a * t) / f)} ${ct.value}`;
    $('#curRate').textContent = `1 ${cf.value} = ${nf.format(t / f)} ${ct.value}`;
    $('#curStat').textContent = cache ? 'Live rates · updated ' + new Date(cache.t).toLocaleString() : 'Offline estimate — connect to the internet for live rates.';
  }
  async function refreshRates() {
    if (cache && Date.now() - cache.t < 6 * 36e5) return;
    try {
      const j = await (await fetch('https://open.er-api.com/v6/latest/USD')).json();
      if (j.result === 'success') { rates = j.rates; cache = { r: rates, t: Date.now() }; ls.set('sc_rates', cache); fillCur(); calcCur(); }
    } catch {}
  }
  cf.value = 'USD'; fillCur(); ct.value = 'NGN'; calcCur();
  [ca, cf, ct].forEach((el) => (el.oninput = calcCur));
  $('#curSwap').onclick = () => { [cf.value, ct.value] = [ct.value, cf.value]; calcCur(); };
  refreshRates();

  /* ---------- unit converter ---------- */
  const U = {
    Length: { m: 1, km: 1e3, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254 },
    Mass: { kg: 1, g: 0.001, mg: 1e-6, tonne: 1000, lb: 0.45359237, oz: 0.028349523 },
    Temperature: { '°C': 1, '°F': 1, K: 1 },
    Data: { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776 },
    Speed: { 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704, knot: 0.514444 },
    Volume: { L: 1, mL: 0.001, gal: 3.785411784, cup: 0.2365882365, 'fl oz': 0.0295735296 },
    Time: { sec: 1, min: 60, hr: 3600, day: 86400, week: 604800 },
  };
  let cat = 'Length';
  const uf = $('#unitFrom'), ut = $('#unitTo'), uv = $('#unitVal');
  function pickCat(c) {
    cat = c;
    $$('#unitCats button').forEach((b) => b.classList.toggle('on', b.dataset.c === c));
    const o = Object.keys(U[c]).map((u) => `<option>${u}</option>`).join('');
    uf.innerHTML = ut.innerHTML = o; ut.selectedIndex = Math.min(1, ut.options.length - 1);
    calcUnit();
  }
  function calcUnit() {
    const v = parseFloat(uv.value);
    if (!isFinite(v)) { $('#unitOut').textContent = '—'; return; }
    let r;
    if (cat === 'Temperature') {
      const toC = { '°C': (x) => x, '°F': (x) => ((x - 32) * 5) / 9, K: (x) => x - 273.15 }[uf.value](v);
      r = { '°C': (x) => x, '°F': (x) => (x * 9) / 5 + 32, K: (x) => x + 273.15 }[ut.value](toC);
    } else r = (v * U[cat][uf.value]) / U[cat][ut.value];
    $('#unitOut').textContent = `${parseFloat(r.toPrecision(10)).toLocaleString(undefined, { maximumFractionDigits: 8 })} ${ut.value}`;
  }
  $('#unitCats').innerHTML = Object.keys(U).map((c) => `<button data-c="${c}">${c}</button>`).join('');
  $$('#unitCats button').forEach((b) => (b.onclick = () => pickCat(b.dataset.c)));
  [uv, uf, ut].forEach((el) => (el.oninput = calcUnit));
  $('#unitSwap').onclick = () => { [uf.value, ut.value] = [ut.value, uf.value]; calcUnit(); };
  pickCat('Length');
})();
