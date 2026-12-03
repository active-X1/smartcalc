/* Tools home + every tool: converters, forms (percentage, equations, shapes, bodies…), age */
(() => {
  const { $, $$, ls, esc, I, fmt } = SC;

  /* ---------- icons (24px stroke paths) ---------- */
  const IC = {
    percent: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 01-2.8 0L3 13V3h10l7.6 7.6a2 2 0 010 2.8z"/><path d="M9 13l4-4M9 9h.01M13 13h.01"/>',
    equations: '<path d="M3 4l6 7M9 4l-6 7M4 17h6M7 14v6M14 9h7M14 16h7"/>',
    average: '<path d="M5 20v-8M12 20V5M19 20v-10M3 20h18"/>',
    proportion: '<path d="M3 9h7M3 15h7M14 9h7M14 15h7M12 4v16"/>',
    shapes: '<rect x="4" y="4" width="16" height="16" rx="1"/>',
    bodies: '<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 22V12M3 7l9 5 9-5"/>',
    length: '<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
    speed: '<path d="M5 15l1.5-4.5A2 2 0 018.4 9h7.2a2 2 0 011.9 1.5L19 15"/><rect x="3" y="15" width="18" height="4.5" rx="1.5"/><path d="M7 17.2h.01M17 17.2h.01"/>',
    temperature: '<path d="M10 14.5V5a2 2 0 014 0v9.5a4 4 0 11-4 0z"/><path d="M12 9v7"/>',
    weight: '<path d="M6.5 8h11L20 20H4z"/><circle cx="12" cy="5" r="2"/>',
    area: '<rect x="4" y="4" width="16" height="16" rx="1" stroke-dasharray="3 2"/><path d="M9 9h6v6H9z"/>',
    volume: '<path d="M8 3h8M9 3v6l-4.5 9.5A2 2 0 006.3 21h11.4a2 2 0 001.8-2.5L15 9V3"/><path d="M7 15h10"/>',
    time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    data: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
    currency: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>',
    tip: '<circle cx="12" cy="12" r="9"/><path d="M12 6.5v11M9.2 9.3c0-1 1.1-1.8 2.8-1.8s2.8.8 2.8 1.8-1.1 1.5-2.8 1.8-2.8.8-2.8 1.8 1.1 1.8 2.8 1.8 2.8-.8 2.8-1.8"/>',
    bmi: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7.5 10a4.5 4.5 0 019 0M12 10l2.2-2.4"/>',
    age: '<path d="M4 20h16M5 20v-6a2 2 0 012-2h10a2 2 0 012 2v6M12 12V9M12 6.5c-1-1-1-2 0-3 1 1 1 2 0 3zM5 16.5c2 1.5 3.5 1.5 5 0s3-1.5 4 0 3 1.5 5 0"/>',
    datediff: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15h8"/>',
    loan: '<path d="M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6"/>',
    triangle: '<path d="M12 4l9 16H3z"/>',
    rtri: '<path d="M5 4v16h14z"/>',
    rect: '<rect x="3" y="7" width="18" height="10" rx="1"/>',
    trapezoid: '<path d="M7 6h10l4 12H3z"/>',
    rhombus: '<path d="M12 3l8 9-8 9-4-4.5L4 12z"/>',
    parallelogram: '<path d="M8 6h13l-5 12H3z"/>',
    pentagon: '<path d="M12 3l9 6.5-3.5 10.5h-11L3 9.5z"/>',
    hexagon: '<path d="M7 4h10l5 8-5 8H7l-5-8z"/>',
    circle: '<circle cx="12" cy="12" r="9"/>',
    cuboid: '<path d="M3 8l4-4h14v10l-4 4H3z"/><path d="M17 18V8H3M17 8l4-4"/>',
    cylinder: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/>',
    cone: '<path d="M12 3L5 18c0 1.7 3.1 3 7 3s7-1.3 7-3z"/><path d="M5 18c0-1 3.1-2 7-2s7 1 7 2"/>',
    sphere: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="9" ry="3.5"/>',
    pyramid: '<path d="M12 3L3 18l9 3 9-3z"/><path d="M12 3v18"/>',
    linear: '<path d="M3 12h18M12 3v18M5 19L19 5"/>',
    quadratic: '<path d="M4 3c1.5 14 5 17 8 17s6.500-3 8-17"/><path d="M2 21h20"/>',
    system: '<path d="M4 8h16M4 16h16M9 4l-2 16M17 4l-2 16"/>',
    system3: '<path d="M4 6h16M4 12h16M4 18h16M10 3v18M16 3v18"/>',
    gpa: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.500v4.500c0 1.500 2.700 3 6 3s6-1.500 6-3v-4.500M22 9v6"/>',
    graph: '<path d="M3 3v18h18"/><path d="M6 17c3-11 6-11 8-5s4 5 6-5"/>',
    fraction: '<path d="M4 12h16M12 5.500v.01M12 18.500v.01"/>',
    matrix: '<path d="M8 3H5v18h3M16 3h3v18h-3"/><path d="M10 8h.01M14 8h.01M10 12h.01M14 12h.01M10 16h.01M14 16h.01"/>',
    formula: '<path d="M18 4H7l6 8-6 8h11"/>',
    maths: '<path d="M7 4v8M3 8h8M14 8h7M3 18h8M14 15l7 6M21 15l-7 6"/>',
    physics: '<circle cx="12" cy="12" r="1.500"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',
    chemistry: '<path d="M9 3h6M10 3v6L4.500 19A2 2 0 006.300 22h11.400a2 2 0 001.800-3L14 9V3"/><path d="M7.500 15h9"/>',
  };
  const ico = (k) => `<svg viewBox="0 0 24 24">${IC[k] || IC.shapes}</svg>`;
  const CAT = { alg: ['Algebra', 'var(--c-alg)'], geo: ['Geometry', 'var(--c-geo)'], study: ['Study', 'var(--c-study)'], conv: ['Converters', 'var(--c-conv)'], day: ['Everyday', 'var(--c-day)'] };

  /* ---------- unit tables: [symbol, name, factor to base] ---------- */
  const lin = (list) => list.map(([sym, name, f]) => ({ sym, name, to: (x) => x * f, from: (b) => b / f }));
  const UNITS = {
    length: { rows: ['m', 'km', 'in', 'ft', 'mi'], u: lin([['m', 'Meter', 1], ['km', 'Kilometer', 1e3], ['cm', 'Centimeter', 0.01], ['mm', 'Millimeter', 0.001], ['in', 'Inch', 0.0254], ['ft', 'Foot', 0.3048], ['yd', 'Yard', 0.9144], ['mi', 'Mile', 1609.344], ['nmi', 'Nautical Mile', 1852]]) },
    speed: { rows: ['m/s', 'km/h', 'ft/s', 'mi/h'], u: lin([['m/s', 'Meter / Second', 1], ['km/h', 'Kilometer / Hour', 1 / 3.6], ['ft/s', 'Foot / Second', 0.3048], ['mi/h', 'Mile / Hour', 0.44704], ['kn', 'Knot', 0.514444], ['Mach', 'Mach', 340.29]]) },
    weight: { rows: ['kg', 'g', 'lb', 'oz'], u: lin([['kg', 'Kilogram', 1], ['g', 'Gram', 0.001], ['mg', 'Milligram', 1e-6], ['t', 'Tonne', 1000], ['lb', 'Pound', 0.45359237], ['oz', 'Ounce', 0.028349523], ['st', 'Stone', 6.35029318]]) },
    area: { rows: ['m²', 'km²', 'ha', 'ft²'], u: lin([['m²', 'Square Meter', 1], ['km²', 'Square Kilometer', 1e6], ['cm²', 'Square Centimeter', 1e-4], ['ha', 'Hectare', 1e4], ['acre', 'Acre', 4046.8564224], ['ft²', 'Square Foot', 0.09290304], ['in²', 'Square Inch', 6.4516e-4], ['yd²', 'Square Yard', 0.83612736], ['mi²', 'Square Mile', 2589988.110336]]) },
    volume: { rows: ['L', 'mL', 'm³', 'gal'], u: lin([['L', 'Liter', 1], ['mL', 'Milliliter', 0.001], ['m³', 'Cubic Meter', 1000], ['gal', 'Gallon (US)', 3.785411784], ['qt', 'Quart', 0.946352946], ['pt', 'Pint', 0.473176473], ['cup', 'Cup', 0.2365882365], ['fl oz', 'Fluid Ounce', 0.0295735296], ['tbsp', 'Tablespoon', 0.01478676478], ['tsp', 'Teaspoon', 0.00492892159]]) },
    time: { rows: ['s', 'min', 'h', 'd'], u: lin([['s', 'Second', 1], ['ms', 'Millisecond', 0.001], ['min', 'Minute', 60], ['h', 'Hour', 3600], ['d', 'Day', 86400], ['wk', 'Week', 604800], ['mo', 'Month', 2629746], ['yr', 'Year', 31556952]]) },
    data: { rows: ['B', 'KB', 'MB', 'GB'], u: lin([['bit', 'Bit', 0.125], ['B', 'Byte', 1], ['KB', 'Kilobyte', 1024], ['MB', 'Megabyte', 1048576], ['GB', 'Gigabyte', 1073741824], ['TB', 'Terabyte', 1099511627776]]) },
    temperature: { rows: ['°C', '°F', 'K', '°R'], u: [
      { sym: '°C', name: 'Celsius', to: (x) => x, from: (b) => b },
      { sym: '°F', name: 'Fahrenheit', to: (x) => (x - 32) * 5 / 9, from: (b) => b * 9 / 5 + 32 },
      { sym: 'K', name: 'Kelvin', to: (x) => x - 273.15, from: (b) => b + 273.15 },
      { sym: '°R', name: 'Rankine', to: (x) => (x - 491.67) * 5 / 9, from: (b) => b * 9 / 5 + 491.67 }] },
  };
  /* currency: base USD */
  const FALLBACK = { USD: 1, EUR: 0.92, GBP: 0.79, NGN: 1500, GHS: 15, KES: 129, ZAR: 18, INR: 84, CNY: 7.2, JPY: 150, CAD: 1.37, AUD: 1.5, AED: 3.67, XOF: 610, EGP: 49, SAR: 3.75, DZD: 134, MAD: 10, BRL: 5.5, CHF: 0.88, TRY: 34, RUB: 95, MXN: 18 };
  let rateCache = ls.get('sc_rates', null);
  let rates = rateCache ? rateCache.r : FALLBACK;
  let dn = null; try { dn = new Intl.DisplayNames(undefined, { type: 'currency' }); } catch {}
  const flag = (c) => { const m = { EUR: 'EU', XOF: 'SN', XAF: 'CM', XCD: 'AG', ANG: 'CW' }, cc = m[c] || c.slice(0, 2); return String.fromCodePoint(...[...cc].map((ch) => 127397 + ch.charCodeAt(0))); };
  let cuFor = null, cuList = null;
  const curUnits = () => { if (cuFor !== rates) { cuFor = rates; cuList = buildCur(); } return cuList; };
  const buildCur = () => Object.keys(rates).sort().map((c) => ({ sym: c, name: (() => { try { return dn ? dn.of(c) : c; } catch { return c; } })(), flag: flag(c), to: (x) => x / rates[c], from: (b) => b * rates[c] }));
  async function refreshRates() {
    if (rateCache && Date.now() - rateCache.t < 6 * 36e5) return;
    try {
      const j = await (await fetch('https://open.er-api.com/v6/latest/USD')).json();
      if (j.result === 'success') { rates = j.rates; rateCache = { r: rates, t: Date.now() }; ls.set('sc_rates', rateCache); if (curRefresh) curRefresh(); }
    } catch {}
  }
  let curRefresh = null;

  /* ---------- form tools ---------- */
  const num = (k, l, o) => Object.assign({ k, l }, o || {});
  const T = (v) => v;
  const stepsPct = {
    disc: (v) => `**Discount**\n1. Discount = ${fmt(v.a, 6)} × ${fmt(v.b, 6)}% = ${fmt(v.a * v.b / 100, 6)}\n2. Final = ${fmt(v.a, 6)} − ${fmt(v.a * v.b / 100, 6)} = ${fmt(v.a - v.a * v.b / 100, 6)}\n\n**Answer:** ${fmt(v.a - v.a * v.b / 100, 6)}`,
    inc: (v) => `**Increase**\n1. Increase = ${fmt(v.a, 6)} × ${fmt(v.b, 6)}% = ${fmt(v.a * v.b / 100, 6)}\n2. Final = ${fmt(v.a, 6)} + ${fmt(v.a * v.b / 100, 6)} = ${fmt(v.a + v.a * v.b / 100, 6)}\n\n**Answer:** ${fmt(v.a + v.a * v.b / 100, 6)}`,
    of: (v) => `**Percentage of a number**\n1. ${fmt(v.a, 6)} × ${fmt(v.b, 6)} / 100 = ${fmt(v.a * v.b, 6)} / 100\n\n**Answer:** ${fmt(v.a * v.b / 100, 6)}`,
    chg: (v) => `**Percentage change**\n1. Change = ${fmt(v.b, 6)} − ${fmt(v.a, 6)} = ${fmt(v.b - v.a, 6)}\n2. % = change ÷ original × 100 = ${fmt(v.b - v.a, 6)} ÷ ${fmt(v.a, 6)} × 100\n\n**Answer:** ${fmt((v.b - v.a) / v.a * 100, 6)}%`,
    frm: (v) => `**What percent?**\n1. (A ÷ B) × 100 = (${fmt(v.a, 6)} ÷ ${fmt(v.b, 6)}) × 100\n\n**Answer:** ${fmt(v.a / v.b * 100, 6)}%`,
  };
  const BMI_CAT = (b) => (b < 18.5 ? 'Underweight' : b < 25 ? 'Normal' : b < 30 ? 'Overweight' : 'Obese');
  const stats = (n) => { const s = [...n].sort((a, b) => a - b), c = s.length, sum = n.reduce((x, y) => x + y, 0), mean = sum / c, mid = c % 2 ? s[(c - 1) / 2] : (s[c / 2 - 1] + s[c / 2]) / 2; return { s, c, sum, mean, mid }; };
  const daysBetween = (a, b) => Math.round((Date.UTC(...b.split('-').map((x, i) => (i === 1 ? x - 1 : +x))) - Date.UTC(...a.split('-').map((x, i) => (i === 1 ? x - 1 : +x)))) / 864e5);
  const ymd = (a, b) => { const [ay, am, ad] = a.split('-').map(Number), [by, bm, bd] = b.split('-').map(Number); let y = by - ay, m = bm - am, d = bd - ad; if (d < 0) { m--; d += new Date(by, bm - 1, 0).getDate(); } if (m < 0) { y--; m += 12; } return [y, m, d]; };
  const sq = Math.sqrt;
  const tri = (v) => { const { a, b, c } = v; return a + b > c && a + c > b && b + c > a; };
  const ang = (x, y, z) => Math.acos((x * x + y * y - z * z) / (2 * x * y)) * 180 / Math.PI;
  const lbl = (f) => { if (f.l.length <= 3) return f.l; const w = f.l.split(' ').pop(); return w.length === 1 ? w : f.l[0]; };
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  const TOOLS = [
    /* ===== Algebra ===== */
    { id: 'percentage', n: 'Percentage', cat: 'alg', ic: 'percent', type: 'form', modes: [
      { id: 'disc', n: 'Discount', f: 'a − b% = x', formula: 'a − b% = x', ico: 'percent', in: [num('a', 'Price'), num('b', 'Discount', { u: '%' })], out: [['Final price (X)', (v) => v.a - v.a * v.b / 100], ['Amount saved', (v) => v.a * v.b / 100]], steps: stepsPct.disc },
      { id: 'inc', n: 'Increase', f: 'a + b% = x', formula: 'a + b% = x', ico: 'percent', in: [num('a', 'Value'), num('b', 'Increase', { u: '%' })], out: [['Final value (X)', (v) => v.a + v.a * v.b / 100], ['Amount added', (v) => v.a * v.b / 100]], steps: stepsPct.inc },
      { id: 'of', n: 'Simple Percentage', f: 'a × b% = x', formula: 'a × b% = x', ico: 'percent', in: [num('a', 'Number'), num('b', 'Percent', { u: '%' })], out: [['Result (X)', (v) => v.a * v.b / 100]], steps: stepsPct.of },
      { id: 'chg', n: 'Increase / Decrease', f: 'a → b = x%', formula: 'a → b = x%', ico: 'percent', in: [num('a', 'From'), num('b', 'To')], out: [['Change (X)', (v) => (v.a === 0 ? null : (v.b - v.a) / v.a * 100), { u: '%' }], ['Difference', (v) => v.b - v.a]], steps: stepsPct.chg },
      { id: 'frm', n: 'Percentage of A from B', f: 'a ÷ b = x%', formula: 'a ÷ b = x%', ico: 'percent', in: [num('a', 'A'), num('b', 'B')], out: [['A is … of B (X)', (v) => (v.b === 0 ? null : v.a / v.b * 100), { u: '%' }]], steps: stepsPct.frm },
    ] },
    { id: 'equations', n: 'Equations', cat: 'alg', ic: 'equations', type: 'list', sub: ['linear', 'quadratic', 'system2', 'system3'] },
    { id: 'linear', n: 'Linear Equation', sub: 'ax + b = c', parent: 'equations', cat: 'alg', ic: 'linear', type: 'form', modes: [{ formula: 'ax + b = c', in: [num('a', 'a'), num('b', 'b'), num('c', 'c')], out: [['x', (v) => (v.a === 0 ? null : (v.c - v.b) / v.a)]], steps: (v) => Solver.linear(v.a, v.b - v.c).text }] },
    { id: 'quadratic', n: 'Quadratic Equation', sub: 'ax² + bx + c = 0', parent: 'equations', cat: 'alg', ic: 'quadratic', type: 'form', modes: [{ formula: 'ax² + bx + c = 0', in: [num('a', 'a'), num('b', 'b'), num('c', 'c')], out: [
      ['Discriminant', (v) => v.b * v.b - 4 * v.a * v.c],
      ['x₁', (v) => { if (v.a === 0) return null; const D = v.b * v.b - 4 * v.a * v.c, s = Math.sqrt(Math.abs(D)); return D >= 0 ? fmt((-v.b + s) / (2 * v.a), 6) : fmt(-v.b / (2 * v.a), 6) + ' + ' + fmt(s / (2 * v.a), 6) + 'i'; }],
      ['x₂', (v) => { if (v.a === 0) return null; const D = v.b * v.b - 4 * v.a * v.c, s = Math.sqrt(Math.abs(D)); return D >= 0 ? fmt((-v.b - s) / (2 * v.a), 6) : fmt(-v.b / (2 * v.a), 6) + ' − ' + fmt(s / (2 * v.a), 6) + 'i'; }],
      ['Vertex x', (v) => (v.a === 0 ? null : -v.b / (2 * v.a))],
      ['Vertex y', (v) => (v.a === 0 ? null : v.c - v.b * v.b / (4 * v.a))]], steps: (v) => Solver.quadratic(v.a, v.b, v.c).text }] },
    { id: 'system2', n: 'Equation System 2×2', sub: 'a₁x + b₁y = c₁', parent: 'equations', cat: 'alg', ic: 'system', type: 'form', modes: [{ formula: 'a₁x + b₁y = c₁\na₂x + b₂y = c₂', in: [num('a1', 'a₁'), num('b1', 'b₁'), num('c1', 'c₁'), num('a2', 'a₂'), num('b2', 'b₂'), num('c2', 'c₂')], out: (() => { const d = (v) => v.a1 * v.b2 - v.b1 * v.a2; return [['x', (v) => (d(v) === 0 ? null : (v.c1 * v.b2 - v.b1 * v.c2) / d(v))], ['y', (v) => (d(v) === 0 ? null : (v.a1 * v.c2 - v.c1 * v.a2) / d(v))]]; })(), steps: (v) => Solver.system([[v.a1, v.b1, v.c1], [v.a2, v.b2, v.c2]]).text }] },
    { id: 'system3', n: 'Equation System 3×3', sub: 'a₁x + b₁y + c₁z = d₁', parent: 'equations', cat: 'alg', ic: 'system3', type: 'form', modes: [{ formula: 'a₁x + b₁y + c₁z = d₁ …', in: ['1', '2', '3'].flatMap((i) => [num('a' + i, 'a' + 'ₓ'.replace('ₓ', '₁₂₃'[i - 1])), num('b' + i, 'b' + '₁₂₃'[i - 1]), num('c' + i, 'c' + '₁₂₃'[i - 1]), num('d' + i, 'd' + '₁₂₃'[i - 1])]), out: (() => {
      const M = (v) => [[v.a1, v.b1, v.c1, v.d1], [v.a2, v.b2, v.c2, v.d2], [v.a3, v.b3, v.c3, v.d3]];
      const sol = (v) => { const r = Solver.system(M(v)); return r.vals || null; };
      return [['x', (v) => { const s = sol(v); return s ? s[0] : null; }], ['y', (v) => { const s = sol(v); return s ? s[1] : null; }], ['z', (v) => { const s = sol(v); return s ? s[2] : null; }]]; })(), steps: (v) => Solver.system([[v.a1, v.b1, v.c1, v.d1], [v.a2, v.b2, v.c2, v.d2], [v.a3, v.b3, v.c3, v.d3]]).text }] },
    { id: 'average', n: 'Average', cat: 'alg', ic: 'average', type: 'form', modes: [{ formula: 'Σ ÷ n = x̄', in: [num('nums', 'Numbers', { text: 1, ph: 'e.g. 12, 15, 9.5, 20' })], out: [
      ['Mean (average)', (v) => stats(v.nums).mean], ['Median', (v) => stats(v.nums).mid], ['Sum', (v) => stats(v.nums).sum], ['Count', (v) => v.nums.length, { d: 0 }],
      ['Smallest', (v) => stats(v.nums).s[0]], ['Largest', (v) => stats(v.nums).s[v.nums.length - 1]], ['Range', (v) => { const s = stats(v.nums).s; return s[s.length - 1] - s[0]; }],
      ['Mode', (v) => { const m = {}; v.nums.forEach((x) => (m[x] = (m[x] || 0) + 1)); const mx = Math.max(...Object.values(m)); return mx === 1 ? 'none' : Object.keys(m).filter((k) => m[k] === mx).map((k) => fmt(+k)).join(', '); }],
      ['Std. deviation', (v) => { const { mean, c } = stats(v.nums); return Math.sqrt(v.nums.reduce((s, x) => s + (x - mean) ** 2, 0) / c); }]] }] },
    { id: 'proportion', n: 'Proportion', cat: 'alg', ic: 'proportion', type: 'form', modes: [{ formula: 'a : b = c : x', in: [num('a', 'A'), num('b', 'B'), num('c', 'C')], out: [['x', (v) => (v.a === 0 ? null : v.b * v.c / v.a)]], steps: (v) => `**Proportion**\n1. a : b = c : x → x = b × c ÷ a\n2. x = ${fmt(v.b, 6)} × ${fmt(v.c, 6)} ÷ ${fmt(v.a, 6)}\n\n**Answer:** ${fmt(v.b * v.c / v.a, 6)}` }] },

    /* ===== Geometry ===== */
    { id: 'shapes', n: 'Shapes', cat: 'geo', ic: 'shapes', type: 'list', sub: ['triangle', 'rtri', 'square', 'rectangle', 'trapezoid', 'rhombus', 'parallelogram', 'pentagon', 'hexagon', 'circle'] },
    { id: 'triangle', n: 'Triangle', parent: 'shapes', cat: 'geo', ic: 'triangle', type: 'form', modes: [{ in: [num('a', 'Side A'), num('b', 'Side B'), num('c', 'Side C')], out: [
      ['Area', (v) => { if (!tri(v)) return null; const p = (v.a + v.b + v.c) / 2; return sq(p * (p - v.a) * (p - v.b) * (p - v.c)); }], ['Perimeter', (v) => (tri(v) ? v.a + v.b + v.c : null)],
      ['Angle AB', (v) => (tri(v) ? ang(v.a, v.b, v.c) : null), { u: '°' }], ['Angle BC', (v) => (tri(v) ? ang(v.b, v.c, v.a) : null), { u: '°' }], ['Angle AC', (v) => (tri(v) ? ang(v.a, v.c, v.b) : null), { u: '°' }],
      ['Height (on B)', (v) => { if (!tri(v)) return null; const p = (v.a + v.b + v.c) / 2; return 2 * sq(p * (p - v.a) * (p - v.b) * (p - v.c)) / v.b; }]] }] },
    { id: 'rtri', n: 'Right Triangle', parent: 'shapes', cat: 'geo', ic: 'rtri', type: 'form', modes: [
      { n: 'Legs a and b', f: 'c = √(a² + b²)', formula: 'c² = a² + b²', ico: 'rtri', in: [num('a', 'Leg A'), num('b', 'Leg B')], out: [['Hypotenuse C', (v) => Math.hypot(v.a, v.b)], ['Area', (v) => v.a * v.b / 2], ['Perimeter', (v) => v.a + v.b + Math.hypot(v.a, v.b)], ['Angle at A', (v) => Math.atan2(v.a, v.b) * 180 / Math.PI, { u: '°' }], ['Angle at B', (v) => Math.atan2(v.b, v.a) * 180 / Math.PI, { u: '°' }]] },
      { n: 'Leg a and hypotenuse c', f: 'b = √(c² − a²)', formula: 'b² = c² − a²', ico: 'rtri', in: [num('a', 'Leg A'), num('c', 'Hypotenuse C')], out: [['Leg B', (v) => (v.c > v.a ? sq(v.c * v.c - v.a * v.a) : null)], ['Area', (v) => (v.c > v.a ? v.a * sq(v.c * v.c - v.a * v.a) / 2 : null)], ['Perimeter', (v) => (v.c > v.a ? v.a + v.c + sq(v.c * v.c - v.a * v.a) : null)]] }] },
    { id: 'square', n: 'Square', parent: 'shapes', cat: 'geo', ic: 'shapes', type: 'form', modes: [{ in: [num('a', 'Side')], out: [['Area', (v) => v.a ** 2], ['Perimeter', (v) => 4 * v.a], ['Diagonal', (v) => v.a * Math.SQRT2]] }] },
    { id: 'rectangle', n: 'Rectangle', parent: 'shapes', cat: 'geo', ic: 'rect', type: 'form', modes: [{ in: [num('l', 'Length'), num('w', 'Width')], out: [['Area', (v) => v.l * v.w], ['Perimeter', (v) => 2 * (v.l + v.w)], ['Diagonal', (v) => Math.hypot(v.l, v.w)]] }] },
    { id: 'trapezoid', n: 'Trapezoid', parent: 'shapes', cat: 'geo', ic: 'trapezoid', type: 'form', modes: [{ in: [num('a', 'Top A'), num('b', 'Bottom B'), num('h', 'Height'), num('c', 'Leg C', { opt: 1 }), num('d', 'Leg D', { opt: 1 })], out: [['Area', (v) => (v.a + v.b) * v.h / 2], ['Mid-line', (v) => (v.a + v.b) / 2], ['Perimeter', (v) => (v.c !== undefined && v.d !== undefined ? v.a + v.b + v.c + v.d : null)]] }] },
    { id: 'rhombus', n: 'Rhombus', parent: 'shapes', cat: 'geo', ic: 'rhombus', type: 'form', modes: [{ in: [num('p', 'Diagonal P'), num('q', 'Diagonal Q')], out: [['Area', (v) => v.p * v.q / 2], ['Side', (v) => Math.hypot(v.p / 2, v.q / 2)], ['Perimeter', (v) => 4 * Math.hypot(v.p / 2, v.q / 2)]] }] },
    { id: 'parallelogram', n: 'Parallelogram', parent: 'shapes', cat: 'geo', ic: 'parallelogram', type: 'form', modes: [{ in: [num('b', 'Base'), num('h', 'Height'), num('s', 'Side', { opt: 1 })], out: [['Area', (v) => v.b * v.h], ['Perimeter', (v) => (v.s !== undefined ? 2 * (v.b + v.s) : null)]] }] },
    { id: 'pentagon', n: 'Pentagon', sub: 'Regular', parent: 'shapes', cat: 'geo', ic: 'pentagon', type: 'form', modes: [{ in: [num('a', 'Side')], out: [['Area', (v) => 0.25 * sq(5 * (5 + 2 * sq(5))) * v.a ** 2], ['Perimeter', (v) => 5 * v.a], ['Diagonal', (v) => v.a * (1 + sq(5)) / 2]] }] },
    { id: 'hexagon', n: 'Hexagon', sub: 'Regular', parent: 'shapes', cat: 'geo', ic: 'hexagon', type: 'form', modes: [{ in: [num('a', 'Side')], out: [['Area', (v) => 3 * sq(3) / 2 * v.a ** 2], ['Perimeter', (v) => 6 * v.a], ['Long diagonal', (v) => 2 * v.a]] }] },
    { id: 'circle', n: 'Circle', parent: 'shapes', cat: 'geo', ic: 'circle', type: 'form', modes: [
      { n: 'Radius', f: 'r', formula: 'A = πr²', ico: 'circle', in: [num('r', 'Radius')], out: [['Area', (v) => Math.PI * v.r ** 2], ['Circumference', (v) => 2 * Math.PI * v.r], ['Diameter', (v) => 2 * v.r]] },
      { n: 'Diameter', f: 'd', formula: 'A = πd²/4', ico: 'circle', in: [num('d', 'Diameter')], out: [['Area', (v) => Math.PI * v.d ** 2 / 4], ['Circumference', (v) => Math.PI * v.d], ['Radius', (v) => v.d / 2]] },
      { n: 'Circumference', f: 'C', formula: 'r = C / 2π', ico: 'circle', in: [num('c', 'Circumference')], out: [['Radius', (v) => v.c / (2 * Math.PI)], ['Area', (v) => v.c ** 2 / (4 * Math.PI)], ['Diameter', (v) => v.c / Math.PI]] }] },

    { id: 'bodies', n: 'Bodies', cat: 'geo', ic: 'bodies', type: 'list', sub: ['cube', 'cuboid', 'cylinder', 'cone', 'sphere', 'pyramid'] },
    { id: 'cube', n: 'Cube', parent: 'bodies', cat: 'geo', ic: 'bodies', type: 'form', modes: [{ in: [num('a', 'Edge')], out: [['Volume', (v) => v.a ** 3], ['Surface area', (v) => 6 * v.a ** 2], ['Face diagonal', (v) => v.a * Math.SQRT2], ['Space diagonal', (v) => v.a * sq(3)]] }] },
    { id: 'cuboid', n: 'Cuboid', parent: 'bodies', cat: 'geo', ic: 'cuboid', type: 'form', modes: [{ in: [num('l', 'Length'), num('w', 'Width'), num('h', 'Height')], out: [['Volume', (v) => v.l * v.w * v.h], ['Surface area', (v) => 2 * (v.l * v.w + v.l * v.h + v.w * v.h)], ['Space diagonal', (v) => sq(v.l ** 2 + v.w ** 2 + v.h ** 2)]] }] },
    { id: 'cylinder', n: 'Cylinder', parent: 'bodies', cat: 'geo', ic: 'cylinder', type: 'form', modes: [{ in: [num('r', 'Radius'), num('h', 'Height')], out: [['Volume', (v) => Math.PI * v.r ** 2 * v.h], ['Lateral area', (v) => 2 * Math.PI * v.r * v.h], ['Surface area', (v) => 2 * Math.PI * v.r * (v.r + v.h)]] }] },
    { id: 'cone', n: 'Cone', parent: 'bodies', cat: 'geo', ic: 'cone', type: 'form', modes: [{ in: [num('r', 'Radius'), num('h', 'Height')], out: [['Volume', (v) => Math.PI * v.r ** 2 * v.h / 3], ['Slant height', (v) => Math.hypot(v.r, v.h)], ['Surface area', (v) => Math.PI * v.r * (v.r + Math.hypot(v.r, v.h))]] }] },
    { id: 'sphere', n: 'Sphere', parent: 'bodies', cat: 'geo', ic: 'sphere', type: 'form', modes: [{ in: [num('r', 'Radius')], out: [['Volume', (v) => 4 / 3 * Math.PI * v.r ** 3], ['Surface area', (v) => 4 * Math.PI * v.r ** 2], ['Diameter', (v) => 2 * v.r]] }] },
    { id: 'pyramid', n: 'Pyramid', sub: 'Square base', parent: 'bodies', cat: 'geo', ic: 'pyramid', type: 'form', modes: [{ in: [num('a', 'Base side'), num('h', 'Height')], out: [['Volume', (v) => v.a ** 2 * v.h / 3], ['Slant height', (v) => sq(v.h ** 2 + (v.a / 2) ** 2)], ['Surface area', (v) => v.a ** 2 + 2 * v.a * sq(v.h ** 2 + (v.a / 2) ** 2)]] }] },

    /* ===== Converters ===== */
    { id: 'length', n: 'Length', cat: 'conv', ic: 'length', type: 'units' },
    { id: 'speed', n: 'Speed', cat: 'conv', ic: 'speed', type: 'units' },
    { id: 'temperature', n: 'Temperature', cat: 'conv', ic: 'temperature', type: 'units' },
    { id: 'weight', n: 'Weight', cat: 'conv', ic: 'weight', type: 'units' },
    { id: 'area', n: 'Area', cat: 'conv', ic: 'area', type: 'units' },
    { id: 'volume', n: 'Volume', cat: 'conv', ic: 'volume', type: 'units' },
    { id: 'time', n: 'Time', cat: 'conv', ic: 'time', type: 'units' },
    { id: 'data', n: 'Data', cat: 'conv', ic: 'data', type: 'units' },
    { id: 'currency', n: 'Currency Converter', cat: 'conv', ic: 'currency', type: 'units' },

    /* ===== Everyday ===== */
    { id: 'tip', n: 'Tip', cat: 'day', ic: 'tip', type: 'form', modes: [{ formula: 'bill + tip%', in: [num('bill', 'Bill'), num('pct', 'Tip', { u: '%', d: 10 }), num('ppl', 'People', { d: 1 })], out: [['Tip', (v) => v.bill * v.pct / 100], ['Total', (v) => v.bill * (1 + v.pct / 100)], ['Per person', (v) => v.bill * (1 + v.pct / 100) / (v.ppl || 1)], ['Tip per person', (v) => v.bill * v.pct / 100 / (v.ppl || 1)]] }] },
    { id: 'bmi', n: 'Body Mass Index', cat: 'day', ic: 'bmi', type: 'form', modes: [
      { n: 'Metric', f: 'kg and cm', formula: 'BMI = kg ÷ m²', ico: 'bmi', in: [num('w', 'Weight', { u: 'kg' }), num('h', 'Height', { u: 'cm' })], out: [['BMI', (v) => v.w / (v.h / 100) ** 2, { d: 1 }], ['Category', (v) => BMI_CAT(v.w / (v.h / 100) ** 2)], ['Healthy weight', (v) => fmt(18.5 * (v.h / 100) ** 2, 1) + ' – ' + fmt(24.9 * (v.h / 100) ** 2, 1) + ' kg']] },
      { n: 'Imperial', f: 'lb and inches', formula: 'BMI = 703 × lb ÷ in²', ico: 'bmi', in: [num('w', 'Weight', { u: 'lb' }), num('h', 'Height', { u: 'in' })], out: [['BMI', (v) => 703 * v.w / v.h ** 2, { d: 1 }], ['Category', (v) => BMI_CAT(703 * v.w / v.h ** 2)], ['Healthy weight', (v) => fmt(18.5 * v.h ** 2 / 703, 1) + ' – ' + fmt(24.9 * v.h ** 2 / 703, 1) + ' lb']] }] },
    { id: 'age', n: 'Age', cat: 'day', ic: 'age', type: 'age' },
    { id: 'datediff', n: 'Date Difference', cat: 'day', ic: 'datediff', type: 'form', modes: [{ in: [num('from', 'From', { t: 'date' }), num('to', 'To', { t: 'date', d: 'today' })], out: [
      ['Difference', (v) => { const f = v.from <= v.to ? [v.from, v.to] : [v.to, v.from], [y, m, d] = ymd(f[0], f[1]); return `${y} y, ${m} m, ${d} d`; }],
      ['Total days', (v) => Math.abs(daysBetween(v.from, v.to)), { d: 0 }], ['Total weeks', (v) => Math.abs(daysBetween(v.from, v.to)) / 7, { d: 1 }], ['Total hours', (v) => Math.abs(daysBetween(v.from, v.to)) * 24, { d: 0 }]] }] },
    { id: 'loan', n: 'Loan Payment', cat: 'day', ic: 'loan', type: 'form', modes: [{ formula: 'monthly payment (EMI)', in: [num('p', 'Amount'), num('r', 'Yearly rate', { u: '%' }), num('n', 'Months', { d: 12 })], out: (() => {
      const emi = (v) => { const i = v.r / 1200; return i === 0 ? v.p / v.n : v.p * i * (1 + i) ** v.n / ((1 + i) ** v.n - 1); };
      return [['Monthly payment', emi], ['Total payment', (v) => emi(v) * v.n], ['Total interest', (v) => emi(v) * v.n - v.p]]; })() }] },
  ];
  const BY = Object.fromEntries(TOOLS.map((t) => [t.id, t]));
  const DEFAULT_FAV = ['percentage', 'equations', 'shapes', 'bodies', 'length', 'speed', 'temperature', 'weight', 'currency', 'tip', 'bmi', 'age'];
  let favs = ls.get('sc_favs', DEFAULT_FAV).filter((id) => BY[id]);
  const saveFavs = () => ls.set('sc_favs', favs);
  const catOf = (t) => t.cat;
  const color = (t) => CAT[t.cat][1];
  const subtitle = (t, inList) => (inList ? (Array.isArray(t.sub) ? '' : t.sub || '') : t.sub && !Array.isArray(t.sub) && !t.parent ? t.sub : t.parent ? BY[t.parent].n : CAT[t.cat][0]);

  /* ---------- AI hero lines (shuffled) ---------- */
  SC.AI_LINES = [
    'Let’s help you out with this quadratic equation 🤖', 'Stuck on area or perimeter? Let’s solve it together.', 'Snap a photo of your homework — I’ll walk you through it.',
    'Need a system of equations solved step by step?', 'Let’s balance that chemical equation.', 'Working on Newton’s laws? Ask away.', 'Percentages giving you a headache? I’ve got you.',
    'Quadratic, linear, geometry — solved right on your phone.', 'Send me a PDF of your assignment and let’s tackle it.', 'Ready when you are — what are we studying?',
  ];
  let aiOrder = SC.shuffle(SC.AI_LINES), aiIdx = 0, aiTimer = null;
  SC.nextAiLine = () => { if (aiIdx >= aiOrder.length) { aiOrder = SC.shuffle(SC.AI_LINES); aiIdx = 0; } return aiOrder[aiIdx++]; };
  function rotateAi() {
    const el = $('#aiLine'); if (!el) return;
    el.classList.add('out');
    setTimeout(() => { el.textContent = SC.nextAiLine(); el.classList.remove('out'); }, 350);
  }
  function startAi() { stopAi(); $('#aiLine').textContent = SC.nextAiLine(); aiTimer = setInterval(rotateAi, 6500); }
  function stopAi() { clearInterval(aiTimer); aiTimer = null; }
  $('#aiHero').onclick = () => SC.go('ai');

  /* ---------- home ---------- */
  let grid = ls.get('sc_grid', false);
  const tileBtn = (t) => `<button class="fi" data-t="${t.id}"><span class="tile" style="color:${color(t)}">${ico(t.ic)}</span><span>${esc(t.n.replace('Currency Converter', 'Currency Converter').replace('Body Mass Index', 'Body Mass Index'))}</span></button>`;
  const rowBtn = (t, inList) => `<button class="trow" data-t="${t.id}"><span class="tile" style="color:${color(t)}">${ico(t.ic)}</span><span><b>${esc(t.n)}</b><small>${esc(subtitle(t, inList))}</small></span></button>`;
  function renderHome() {
    const q = $('#q').value.trim().toLowerCase();
    let h = '';
    if (q) {
      const hits = TOOLS.filter((t) => (t.n + ' ' + (t.sub || '') + ' ' + CAT[t.cat][0]).toLowerCase().includes(q));
      h = hits.length ? hits.map((t) => rowBtn(t)).join('') : '<p class="mut" style="text-align:center;margin-top:30px">No tool matches “' + esc(q) + '”.</p>';
    } else {
      const f = favs.map((id) => BY[id]).filter(Boolean);
      if (f.length) h += `<div class="sec">Favorites</div><div class="fgrid">${f.map(tileBtn).join('')}</div>`;
      for (const [k, [name]] of Object.entries(CAT)) {
        const list = TOOLS.filter((t) => t.cat === k && !t.parent);
        h += `<div class="sec">${name}</div>` + (grid ? `<div class="fgrid">${list.map(tileBtn).join('')}</div>` : list.map((t) => rowBtn(t)).join(''));
      }
    }
    $('#tlist').innerHTML = h;
  }
  $('#q').oninput = renderHome;
  $('#viewBtn').onclick = () => { grid = !grid; ls.set('sc_grid', grid); renderHome(); SC.toast(grid ? 'Grid view' : 'List view'); };
  $('#tlist').onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) openTool(b.dataset.t); };

  /* ---------- tool page ---------- */
  let cur = null, shareText = () => '';
  function openTool(id, replace) { SC.go('tool', id); renderTool(id); }
  function renderTool(id) {
    const t = BY[id]; if (!t) return;
    cur = t;
    const fav = $('#favBtn'); fav.classList.toggle('on', favs.includes(id)); fav.style.color = favs.includes(id) ? 'var(--warn)' : '';
    fav.querySelector('svg').style.fill = favs.includes(id) ? 'currentColor' : 'none';
    $('#shareBtn').style.visibility = t.type === 'list' ? 'hidden' : '';
    const head = `<div class="thead"><div class="tile" style="color:${color(t)}">${ico(t.ic)}</div><h1>${esc(t.n)}</h1></div>`;
    const body = $('#tbody'); body.scrollTop = 0; shareText = () => t.n;
    if (t.type === 'list') {
      body.innerHTML = head + t.sub.map((s) => rowBtn(BY[s], true)).join('');
      body.onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) openTool(b.dataset.t); };
    } else if (t.type === 'units') { body.innerHTML = head + '<div id="uwrap"></div>'; body.onclick = null; unitsTool(t); }
    else if (t.type === 'age') { body.innerHTML = head + '<div id="agewrap"></div>'; body.onclick = null; ageTool(); }
    else if (SC.types[t.type]) { body.innerHTML = head + '<div id="xwrap"></div>'; body.onclick = null; SC.types[t.type](t, $('#xwrap')); }
    else { body.innerHTML = head + '<div id="fwrap"></div>'; body.onclick = null; formTool(t); }
  }
  SC.onNav = (st) => { if (st.s === 'tool' && st.t) renderTool(st.t); };
  SC.onShow = (n) => { if (n === 'tools') { renderHome(); startAi(); } else stopAi(); if (n === 'ai' && window.SCAI) window.SCAI.onShow(); };
  $('#favBtn').onclick = () => {
    if (!cur) return;
    favs = favs.includes(cur.id) ? favs.filter((x) => x !== cur.id) : [...favs, cur.id]; saveFavs();
    renderTool.keep = true; const f = favs.includes(cur.id);
    $('#favBtn').style.color = f ? 'var(--warn)' : ''; $('#favBtn svg').style.fill = f ? 'currentColor' : 'none';
    SC.toast(f ? 'Added to Favorites' : 'Removed from Favorites');
  };
  $('#shareBtn').onclick = () => SC.share(cur ? cur.n : 'SmartCalc', shareText());

  /* ===== form tools ===== */
  function formTool(t) {
    const wrap = $('#fwrap');
    let mi = ls.get('sc_mode_' + t.id, 0); if (!t.modes[mi]) mi = 0;
    const vals = {};
    const modeOf = () => t.modes[mi];
    function build() {
      const m = modeOf();
      let h = '';
      if (t.modes.length > 1) h += `<button class="picker" id="mpick"><span class="tile">${ico(m.ico || t.ic)}</span><div><b>${esc(m.n)}</b><small>${esc(m.f || '')}</small></div>${I('chev')}</button>`;
      if (m.formula) h += `<div class="formula">${esc(m.formula).replace(/\n/g, '<br>')}</div>`;
      h += `<span class="lab">Values</span>`;
      h += m.in.map((f) => {
        if (f.text) return `<div class="fld ta"><span class="nm">${esc(f.l)}</span><textarea data-k="${f.k}" placeholder="${esc(f.ph || '')}" rows="3"></textarea></div>`;
        const def = f.d === 'today' ? today() : f.d;
        if (f.t === 'date') return `<span class="lab">${esc(f.l)}</span><input type="date" class="dtin" data-k="${f.k}" value="${def || ''}">`;
        return `<label class="fld"><span class="lb">${esc(lbl(f))}</span><span class="nm">${f.l.length > 3 ? esc(f.l) : ''}${f.opt ? ' <small>(optional)</small>' : ''}</span><input data-k="${f.k}" inputmode="decimal" placeholder="${def !== undefined ? def : '0'}" value="">${f.u ? `<span class="u">${f.u}</span>` : ''}</label>`;
      }).join('');
      h += `<span class="lab">Result</span>` + m.out.map((o, i) => `<div class="fld o" data-r="${i}"><span class="lb">=</span><span class="nm">${esc(o[0])}</span><span class="val">—</span></div>`).join('');
      h += `<div class="acts">${m.steps ? `<button class="chipb" id="solBtn"><b>Σ</b> Solution</button>` : ''}<button class="chipb" id="clrBtn">Clear</button></div><p class="mut">Tap a result to copy it.</p>`;
      wrap.innerHTML = h;
      m.in.forEach((f) => { const el = $(`[data-k="${f.k}"]`, wrap); if (f.t === 'date' && f.d === 'today') el.value = today(); });
      recalc();
    }
    function read() {
      const m = modeOf(), v = {};
      for (const f of m.in) {
        const el = $(`[data-k="${f.k}"]`, wrap);
        if (f.text) { const a = el.value.split(/[\s,;]+/).filter(Boolean).map((x) => SC.parseNum(x)); v[f.k] = a.length && a.every(isFinite) ? a : undefined; }
        else if (f.t === 'date') v[f.k] = el.value || undefined;
        else { const s = el.value.trim(); const n = s === '' ? (f.d !== undefined && f.d !== 'today' ? f.d : NaN) : SC.parseNum(s); v[f.k] = isFinite(n) ? n : undefined; }
      }
      return v;
    }
    let last = null;
    function recalc() {
      const m = modeOf(), v = read();
      const ok = m.in.every((f) => f.opt || v[f.k] !== undefined);
      last = ok ? v : null;
      $$('.fld.o', wrap).forEach((row, i) => {
        const o = m.out[i]; let r = null;
        if (ok) { try { r = o[1](v); } catch { r = null; } }
        const opt = o[2] || {};
        let s = '—';
        if (typeof r === 'number' && isFinite(r)) s = fmt(r, opt.d) + (opt.u ? ' ' + opt.u : '');
        else if (typeof r === 'string') s = r;
        row.querySelector('.val').textContent = s; row.dataset.v = s;
      });
    }
    function textOut() {
      const m = modeOf(); const lines = [t.n + (t.modes.length > 1 ? ' — ' + m.n : '')];
      m.in.forEach((f) => { const el = $(`[data-k="${f.k}"]`, wrap); if (el && el.value) lines.push(`${f.l}: ${el.value}`); });
      $$('.fld.o', wrap).forEach((r) => { if (r.dataset.v && r.dataset.v !== '—') lines.push(`${r.querySelector('.nm').textContent}: ${r.dataset.v}`); });
      return lines.join('\n');
    }
    shareText = textOut;
    wrap.oninput = recalc; wrap.onchange = recalc;
    wrap.onclick = (e) => {
      if (e.target.closest('#mpick')) {
        SC.sheet('Calculate', t.modes.map((m, i) => `<button class="pk ${i === mi ? 'on' : ''}" data-i="${i}"><i style="width:auto">${ico(m.ico || t.ic).replace('<svg', '<svg width="22" height="22" style="stroke:currentColor;fill:none;stroke-width:2"')}</i><div><b style="font-weight:500">${esc(m.n)}</b><br><small class="mut">${esc(m.f || '')}</small></div></button>`).join(''), (box) => {
          box.onclick = (ev) => { const b = ev.target.closest('[data-i]'); if (!b) return; mi = +b.dataset.i; ls.set('sc_mode_' + t.id, mi); SC.closeSheet(); setTimeout(build, 40); };
        });
      } else if (e.target.closest('#solBtn')) {
        if (!last) return SC.toast('Fill in all the values first');
        let md; try { md = modeOf().steps(last); } catch { md = 'Could not work out the steps for these values.'; }
        SC.sheet('Solution', `<div class="steps ab">${SC.md(md)}</div><div class="acts" style="padding:0 24px"><button class="pill" id="cpSol">Copy solution</button><button class="pill ghost" id="aiSol">Ask AI</button></div>`, (box) => { $('#cpSol', box).onclick = () => SC.copy(SC.plain(md), 'Solution copied'); $('#aiSol', box).onclick = () => { const txt = SC.plain(md); SC.closeSheet(); setTimeout(() => window.SCAI && window.SCAI.ask('Explain this solution step by step, and why each step works:\n' + txt, md), 300); }; });
      } else if (e.target.closest('#clrBtn')) { $$('[data-k]', wrap).forEach((el) => { if (el.type !== 'date') el.value = ''; }); recalc(); }
      else { const r = e.target.closest('.fld.o'); if (r && r.dataset.v && r.dataset.v !== '—') SC.copy(r.dataset.v.replace(/ ?°$/, '°'), 'Copied ' + r.dataset.v); }
    };
    build();
  }

  /* ===== converters ===== */
  function unitsTool(t) {
    const isCur = t.id === 'currency';
    const all = () => (isCur ? curUnits() : UNITS[t.id].u);
    const defRows = isCur ? ['USD', 'EUR', 'NGN', 'GBP'] : UNITS[t.id].rows;
    const saved = ls.get('sc_u_' + t.id, null);
    let rows = (saved && saved.rows || defRows).slice(), act = saved ? Math.min(saved.act || 0, rows.length - 1) : 0, val = saved && isFinite(saved.val) ? saved.val : 1;
    const U = (s) => all().find((u) => u.sym === s) || all()[0];
    const wrap = $('#uwrap');
    const persist = () => ls.set('sc_u_' + t.id, { rows, act, val });
    const conv = (x, a, b) => U(b).from(U(a).to(x));
    const raw = (n) => String(parseFloat(n.toPrecision(12)));
    function draw() {
      rows = rows.filter((s) => all().some((u) => u.sym === s)); if (!rows.length) rows = defRows.slice(); act = Math.min(act, rows.length - 1);
      wrap.innerHTML = rows.map((s, i) => { const u = U(s); return `<div class="urow ${i === act ? 'act' : ''}" data-i="${i}"><button class="badge" data-pick="${i}">${isCur ? `<span style="font-size:24px">${u.flag}</span>` : esc(u.sym)}</button><button class="uname" data-pick="${i}"><b>${esc(u.name)}${i === act ? ' ▾' : ''}</b><small class="sub"></small></button><input inputmode="decimal" data-i="${i}" value=""></div>`; }).join('') +
        `<button class="addb" id="addU">${I('plus')} Add</button>` + (isCur ? `<span class="stamp">${rateCache ? new Date(rateCache.t).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'offline rates'}<br><small>open.er-api.com</small></span>` : '');
      update(null);
    }
    function update(skip) {
      const a = rows[act];
      $$('.urow', wrap).forEach((row, i) => {
        const inp = $('input', row), s = rows[i];
        $$('.urow', wrap).forEach((r, j) => r.classList.toggle('act', j === act));
        const sub = $('.sub', row);
        sub.textContent = i === act ? fmt(val === undefined ? 1 : 1, 6) + ' ' + s : fmt(conv(1, s, a), 6) + ' ' + a;
        if (i === skip) return;
        inp.value = val === undefined ? '' : i === act ? raw(val) : fmt(conv(val, a, s));
      });
      persist();
    }
    wrap.oninput = (e) => {
      const inp = e.target.closest('input'); if (!inp) return;
      const i = +inp.dataset.i, n = SC.parseNum(inp.value);
      act = i; val = isFinite(n) ? n : undefined;
      update(i);
    };
    wrap.addEventListener('focusin', (e) => { const inp = e.target.closest('input'); if (!inp) return; const i = +inp.dataset.i; if (i !== act && val !== undefined) { act = i; val = SC.parseNum(inp.value); update(null); inp.value = raw(val); } setTimeout(() => inp.select(), 0); });
    wrap.onclick = (e) => {
      const p = e.target.closest('[data-pick]');
      if (p) {
        const i = +p.dataset.pick;
        SC.sheet('Choose unit', `<div class="pick" style="overflow:auto">${all().map((u) => `<button class="pk ${u.sym === rows[i] ? 'on' : ''}" data-s="${esc(u.sym)}"><i>${isCur ? u.flag : esc(u.sym)}</i><span>${esc(u.name)}${isCur ? ' · ' + u.sym : ''}</span></button>`).join('')}${rows.length > 2 ? `<button class="pk" data-rm="1"><i>✕</i><span style="color:var(--warn)">Remove this row</span></button>` : ''}</div>`, (box) => {
          box.onclick = (ev) => {
            const b = ev.target.closest('.pk'); if (!b) return;
            if (b.dataset.rm) { rows.splice(i, 1); if (act >= rows.length) act = 0; else if (i < act) act--; }
            else { const old = rows[i]; if (i === act && val !== undefined) val = conv(val, old, b.dataset.s); rows[i] = b.dataset.s; }
            SC.closeSheet(); setTimeout(draw, 40);
          };
        });
      } else if (e.target.closest('#addU')) {
        const rest = all().filter((u) => !rows.includes(u.sym));
        if (!rest.length) return SC.toast('All units are already added');
        SC.sheet('Add unit', `<div class="pick" style="overflow:auto">${rest.map((u) => `<button class="pk" data-s="${esc(u.sym)}"><i>${isCur ? u.flag : esc(u.sym)}</i><span>${esc(u.name)}${isCur ? ' · ' + u.sym : ''}</span></button>`).join('')}</div>`, (box) => {
          box.onclick = (ev) => { const b = ev.target.closest('.pk'); if (!b) return; rows.push(b.dataset.s); SC.closeSheet(); setTimeout(draw, 40); };
        });
      }
    };
    shareText = () => rows.map((s, i) => `${fmt(i === act ? val : conv(val, rows[act], s), 6)} ${s} (${U(s).name})`).join('\n');
    curRefresh = isCur ? () => { if (cur && cur.id === 'currency') draw(); } : null;
    if (isCur) refreshRates();
    draw();
  }

  /* ===== age ===== */
  const ZODIAC = [['Capricorn', 1, 19], ['Aquarius', 2, 18], ['Pisces', 3, 20], ['Aries', 4, 19], ['Taurus', 5, 20], ['Gemini', 6, 20], ['Cancer', 7, 22], ['Leo', 8, 22], ['Virgo', 9, 22], ['Libra', 10, 22], ['Scorpio', 11, 21], ['Sagittarius', 12, 21], ['Capricorn', 12, 31]];
  const zodiac = (m, d) => (ZODIAC.find(([, mm, dd]) => m < mm || (m === mm && d <= dd)) || ZODIAC[0])[0];
  const CHINESE = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
  function ageTool() {
    const wrap = $('#agewrap');
    wrap.innerHTML = `<span class="lab">Date of birth</span><input type="date" class="dtin" id="dob" max="${today()}"><span class="lab">Age at date</span><input type="date" class="dtin" id="asof"><div id="ageOut"></div>`;
    const dob = $('#dob'), asof = $('#asof'); asof.value = today(); dob.value = ls.get('sc_dob', '');
    const n = (x) => Math.round(x).toLocaleString();
    function calc() {
      const out = $('#ageOut');
      if (!dob.value || !asof.value) { out.innerHTML = '<p class="mut" style="text-align:center;margin-top:24px">Pick a date of birth to see your exact age, countdown to your next birthday and more.</p>'; shareText = () => 'Age'; return; }
      if (asof.value < dob.value) { out.innerHTML = '<div class="note">The date of birth is after the chosen date.</div>'; return; }
      ls.set('sc_dob', dob.value);
      const [y, m, d] = ymd(dob.value, asof.value), days = daysBetween(dob.value, asof.value);
      const [by, bm, bd] = dob.value.split('-').map(Number), [cy, cm, cd] = asof.value.split('-').map(Number);
      let nb = `${cy}-${String(bm).padStart(2, '0')}-${String(bd).padStart(2, '0')}`; if (nb < asof.value) nb = `${cy + 1}-${String(bm).padStart(2, '0')}-${String(bd).padStart(2, '0')}`;
      const toNext = daysBetween(asof.value, nb), prev = new Date(Date.UTC(+nb.slice(0, 4) - 1, bm - 1, bd)).toISOString().slice(0, 10), span = Math.max(1, daysBetween(prev, nb));
      const prog = Math.min(100, Math.max(0, (span - toNext) / span * 100));
      const wd = (s) => new Date(s + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long' });
      const nextAge = y + 1;
      out.innerHTML = `
        <div class="stat w big"><b>${y} <small style="font-size:16px">years</small> ${m} <small style="font-size:16px">months</small> ${d} <small style="font-size:16px">days</small></b><small>Your exact age</small></div>
        <div class="stat w"><b>${toNext === 0 ? '🎉 Happy birthday!' : toNext + (toNext === 1 ? ' day' : ' days') + ' to go'}</b><small>Next birthday (turning ${nextAge}) · ${wd(nb)}, ${new Date(nb + 'T12:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</small><div class="bar2"><i style="width:${prog.toFixed(1)}%"></i></div></div>
        <div class="cards">
          <div class="stat"><b>${n(y * 12 + m)}</b><small>Months</small></div><div class="stat"><b>${n(days / 7)}</b><small>Weeks</small></div>
          <div class="stat"><b>${n(days)}</b><small>Days</small></div><div class="stat"><b>${n(days * 24)}</b><small>Hours</small></div>
          <div class="stat"><b>${n(days * 1440)}</b><small>Minutes</small></div><div class="stat"><b>${(days / 365.2425).toFixed(2)}</b><small>Years (decimal)</small></div>
          <div class="stat"><b>${wd(dob.value)}</b><small>Day you were born</small></div><div class="stat"><b>${zodiac(bm, bd)}</b><small>Zodiac sign</small></div>
          <div class="stat"><b>${CHINESE[(((by - 4) % 12) + 12) % 12]}</b><small>Chinese zodiac</small></div><div class="stat"><b>${cy - by} yrs</b><small>Year difference</small></div>
        </div>`;
      shareText = () => `Age on ${asof.value}: ${y} years, ${m} months, ${d} days\nTotal days: ${n(days)}\nNext birthday in ${toNext} days (${nb})`;
    }
    dob.oninput = asof.oninput = calc; calc();
  }

  SC.types = {}; SC.ico = ico; SC.CAT = CAT; SC.setShare = (fn) => { shareText = fn; };
  SC.addTools = (arr) => { arr.forEach((t) => { TOOLS.push(t); BY[t.id] = t; }); renderHome(); };
  SC.on(() => { if (SC.cur === 'tools') renderHome(); if (cur && SC.cur === 'tool' && cur.type !== 'form' && cur.type !== 'age' && !SC.types[cur.type]) renderTool(cur.id); });
  renderHome();
})();
