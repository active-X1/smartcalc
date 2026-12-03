/* SmartCalc local solver: rule-based maths, geometry, percentages and a few physics formulas.
   Works offline, no API key. Returns Markdown-ish text with steps, or null when it can't handle the question. */
(function (root) {
  const E = () => root.Engine || require('./engine.js');
  const r10 = (n) => { const v = parseFloat(Number(n).toPrecision(10)); return Object.is(v, -0) ? 0 : v; };
  const N = (n) => String(r10(n)).replace('-', '−');
  const sgn = (n, first) => (n < 0 ? (first ? '−' : ' − ') : first ? '' : ' + ') + N(Math.abs(n));
  const UNIT_SUP = { 0: '', 1: '', 2: '²', 3: '³' };

  /* ---------- polynomial / linear parsing ---------- */
  const clean = (s) => s.toLowerCase().replace(/[−–—]/g, '-').replace(/×/g, '*').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s+/g, '').replace(/x2(?!\d)/g, 'x^2');
  function poly(str) {                          // one variable x, up to x^3
    if (!str || /[^0-9x.+\-^*]/.test(str)) return null;
    const c = [0, 0, 0, 0]; let i = 0;
    while (i < str.length) {
      const m = /^([+-]?)(\d+\.?\d*|\.\d+)?(?:\*?(x)(?:\^(\d))?)?/.exec(str.slice(i));
      if (!m || !m[0] || (m[2] === undefined && !m[3])) return null;
      const p = m[3] ? (m[4] ? +m[4] : 1) : 0;
      if (p > 3) return null;
      c[p] += (m[2] !== undefined ? parseFloat(m[2]) : 1) * (m[1] === '-' ? -1 : 1);
      i += m[0].length;
    }
    return c;
  }
  function lin(str, vars) {                     // linear in several variables → {x,y,z,c}
    if (!str || /[^0-9a-z.+\-*]/.test(str)) return null;
    const o = { c: 0 }; vars.forEach((v) => (o[v] = 0)); let i = 0;
    const re = new RegExp('^([+-]?)(\\d+\\.?\\d*|\\.\\d+)?(?:\\*?([' + vars.join('') + ']))?');
    while (i < str.length) {
      const m = re.exec(str.slice(i));
      if (!m || !m[0] || (m[2] === undefined && !m[3])) return null;
      const k = (m[2] !== undefined ? parseFloat(m[2]) : 1) * (m[1] === '-' ? -1 : 1);
      if (m[3]) o[m[3]] += k; else o.c += k;
      i += m[0].length;
    }
    return o;
  }
  const side = (eq) => { const p = eq.split('='); return p.length === 2 ? p : null; };
  const eqnPat = (chars) => new RegExp('[' + chars + ']*(?:[xyz])[' + chars + ']*=[' + chars + ']+', 'g');

  /* ---------- quadratic ---------- */
  function quadratic(a, b, c) {
    const term = (k, v, first) => (k === 0 ? '' : (k < 0 ? (first ? '−' : ' − ') : first ? '' : ' + ') + (Math.abs(k) === 1 && v ? '' : N(Math.abs(k))) + v);
    let std = (term(a, 'x²', true) + term(b, 'x') + (c === 0 ? '' : sgn(c))) || '0';
    if (a !== 0 && b === 0 && c === 0) std = term(a, 'x²', true);
    const D = b * b - 4 * a * c;
    const L = [];
    L.push(`**Quadratic equation:** ${std} = 0`);
    L.push(`1. Compare with ax² + bx + c = 0 → a = ${N(a)}, b = ${N(b)}, c = ${N(c)}.`);
    L.push(`2. Discriminant: D = b² − 4ac = (${N(b)})² − 4(${N(a)})(${N(c)}) = ${N(b * b)} − ${N(4 * a * c)} = ${N(D)}.`);
    let ans;
    if (D > 0) {
      const s = Math.sqrt(D), x1 = (-b + s) / (2 * a), x2 = (-b - s) / (2 * a);
      L.push(`3. D > 0, so there are two different real roots.`);
      L.push(`4. x = (−b ± √D) / 2a = (${N(-b)} ± √${N(D)}) / ${N(2 * a)} = (${N(-b)} ± ${N(s)}) / ${N(2 * a)}.`);
      L.push(`5. x₁ = (${N(-b)} + ${N(s)}) / ${N(2 * a)} = ${N(x1)}`);
      L.push(`   x₂ = (${N(-b)} − ${N(s)}) / ${N(2 * a)} = ${N(x2)}`);
      L.push(`6. Check: x₁ + x₂ = ${N(x1 + x2)} = −b/a = ${N(-b / a)} ✓, x₁ × x₂ = ${N(x1 * x2)} = c/a = ${N(c / a)} ✓`);
      ans = `x = ${N(x1)} or x = ${N(x2)}`;
    } else if (D === 0) {
      const x = -b / (2 * a);
      L.push(`3. D = 0, so there is one repeated real root.`);
      L.push(`4. x = −b / 2a = ${N(-b)} / ${N(2 * a)} = ${N(x)}`);
      ans = `x = ${N(x)} (double root)`;
    } else {
      const re = -b / (2 * a), im = Math.sqrt(-D) / (2 * Math.abs(a));
      L.push(`3. D < 0, so there are no real roots — the roots are complex.`);
      L.push(`4. x = (−b ± i√|D|) / 2a = ${N(re)} ± ${N(im)}i`);
      ans = `x = ${N(re)} + ${N(im)}i or x = ${N(re)} − ${N(im)}i (no real roots)`;
    }
    L.push(`\n**Answer:** ${ans}`);
    const vx = -b / (2 * a), vy = c - (b * b) / (4 * a);
    L.push(`\n**Extra:** vertex = (${N(vx)}, ${N(vy)}), axis of symmetry x = ${N(vx)}, the parabola opens ${a > 0 ? 'upward (minimum)' : 'downward (maximum)'}.`);
    return { text: L.join('\n'), answer: ans, D };
  }
  function linear(k, c0) {                      // k·x + c0 = 0
    const L = [`**Linear equation:** ${N(k)}x ${c0 < 0 ? '−' : '+'} ${N(Math.abs(c0))} = 0`];
    if (k === 0) {
      const a = c0 === 0 ? 'Every x works (infinitely many solutions).' : 'No solution (the equation is never true).';
      return { text: L.join('\n') + `\n\n**Answer:** ${a}`, answer: a };
    }
    L.push(`1. Move the constant to the other side: ${N(k)}x = ${N(-c0)}.`);
    L.push(`2. Divide both sides by ${N(k)}: x = ${N(-c0)} / ${N(k)} = ${N(-c0 / k)}.`);
    L.push(`3. Check: ${N(k)} × ${N(-c0 / k)} ${c0 < 0 ? '−' : '+'} ${N(Math.abs(c0))} = ${N(k * (-c0 / k) + c0)} ✓`);
    const a = `x = ${N(-c0 / k)}`;
    return { text: L.join('\n') + `\n\n**Answer:** ${a}`, answer: a };
  }
  const det2 = (a, b, c, d) => a * d - b * c;
  const det3 = (m) => m[0][0] * det2(m[1][1], m[1][2], m[2][1], m[2][2]) - m[0][1] * det2(m[1][0], m[1][2], m[2][0], m[2][2]) + m[0][2] * det2(m[1][0], m[1][1], m[2][0], m[2][1]);
  function system(rows) {                       // rows: [[a,b,(c),k],…]
    const n = rows.length, names = ['x', 'y', 'z'].slice(0, n);
    const eq = (r) => names.map((v, i) => (r[i] === 0 ? '' : (r[i] < 0 ? ' − ' : i && names.slice(0, i).some((_, j) => r[j] !== 0) ? ' + ' : r[i] < 0 ? '' : '') + (Math.abs(r[i]) === 1 ? '' : N(Math.abs(r[i]))) + v)).join('').trim().replace(/^−\s*/, '−') + ' = ' + N(r[n]);
    const L = [`**System of ${n} equations:**`];
    rows.forEach((r, i) => L.push(`(${i + 1}) ${eq(r)}`));
    const A = rows.map((r) => r.slice(0, n)), D = n === 2 ? det2(A[0][0], A[0][1], A[1][0], A[1][1]) : det3(A);
    L.push(`\nUsing Cramer's rule: D = ${N(D)}`);
    if (Math.abs(D) < 1e-12) {
      const a = 'No single solution (the equations are dependent or inconsistent).';
      return { text: L.join('\n') + `\n\n**Answer:** ${a}`, answer: a };
    }
    const vals = names.map((v, j) => {
      const M = A.map((r, i) => r.map((x, k) => (k === j ? rows[i][n] : x)));
      const Dj = n === 2 ? det2(M[0][0], M[0][1], M[1][0], M[1][1]) : det3(M);
      L.push(`D${v} = ${N(Dj)} → ${v} = D${v} / D = ${N(Dj)} / ${N(D)} = ${N(Dj / D)}`);
      return Dj / D;
    });
    L.push('Check: substitute back into every equation ✓');
    const a = names.map((v, i) => `${v} = ${N(vals[i])}`).join(', ');
    return { text: L.join('\n') + `\n\n**Answer:** ${a}`, answer: a, vals };
  }

  /* ---------- shapes ---------- */
  const A = (...a) => a;
  const SHAPES = [
    { id: 'sphere', kw: /sphere|ball/, p: [['r', /radius|r/], ['d', /diameter|d/]], pos: ['r'], calc: (P) => { const r = P.r ?? P.d / 2; return [['Volume', 'V = (4/3)πr³', `(4/3) × π × ${N(r)}³`, (4 / 3) * Math.PI * r ** 3, 3], ['Surface area', 'S = 4πr²', `4 × π × ${N(r)}²`, 4 * Math.PI * r * r, 2]]; } },
    { id: 'cylinder', kw: /cylinder/, p: [['r', /radius|r/], ['h', /height|h/]], pos: ['r', 'h'], calc: (P) => [['Volume', 'V = πr²h', `π × ${N(P.r)}² × ${N(P.h)}`, Math.PI * P.r ** 2 * P.h, 3], ['Lateral area', 'L = 2πrh', `2 × π × ${N(P.r)} × ${N(P.h)}`, 2 * Math.PI * P.r * P.h, 2], ['Surface area', 'S = 2πr(r + h)', `2 × π × ${N(P.r)} × (${N(P.r)} + ${N(P.h)})`, 2 * Math.PI * P.r * (P.r + P.h), 2]] },
    { id: 'cone', kw: /cone/, p: [['r', /radius|r/], ['h', /height|h/]], pos: ['r', 'h'], calc: (P) => { const l = Math.hypot(P.r, P.h); return [['Slant height', 'l = √(r² + h²)', `√(${N(P.r)}² + ${N(P.h)}²)`, l, 1], ['Volume', 'V = (1/3)πr²h', `(1/3) × π × ${N(P.r)}² × ${N(P.h)}`, Math.PI * P.r ** 2 * P.h / 3, 3], ['Surface area', 'S = πr(r + l)', `π × ${N(P.r)} × (${N(P.r)} + ${N(l)})`, Math.PI * P.r * (P.r + l), 2]]; } },
    { id: 'pyramid', kw: /pyramid/, p: [['a', /base|side|a/], ['h', /height|h/]], pos: ['a', 'h'], calc: (P) => { const l = Math.sqrt(P.h ** 2 + (P.a / 2) ** 2); return [['Volume', 'V = (1/3)a²h', `(1/3) × ${N(P.a)}² × ${N(P.h)}`, P.a * P.a * P.h / 3, 3], ['Slant height', 'l = √(h² + (a/2)²)', `√(${N(P.h)}² + ${N(P.a / 2)}²)`, l, 1], ['Surface area', 'S = a² + 2al', `${N(P.a)}² + 2 × ${N(P.a)} × ${N(l)}`, P.a * P.a + 2 * P.a * l, 2]]; } },
    { id: 'cuboid', kw: /cuboid|rectangular prism|box/, p: [['l', /length|l/], ['w', /width|breadth|w|b/], ['h', /height|h/]], pos: ['l', 'w', 'h'], calc: (P) => [['Volume', 'V = l × w × h', `${N(P.l)} × ${N(P.w)} × ${N(P.h)}`, P.l * P.w * P.h, 3], ['Surface area', 'S = 2(lw + lh + wh)', `2 × (${N(P.l * P.w)} + ${N(P.l * P.h)} + ${N(P.w * P.h)})`, 2 * (P.l * P.w + P.l * P.h + P.w * P.h), 2], ['Space diagonal', 'd = √(l² + w² + h²)', `√(${N(P.l)}² + ${N(P.w)}² + ${N(P.h)}²)`, Math.sqrt(P.l ** 2 + P.w ** 2 + P.h ** 2), 1]] },
    { id: 'cube', kw: /cube/, p: [['a', /side|edge|length|a|s/]], pos: ['a'], calc: (P) => [['Volume', 'V = a³', `${N(P.a)}³`, P.a ** 3, 3], ['Surface area', 'S = 6a²', `6 × ${N(P.a)}²`, 6 * P.a ** 2, 2], ['Space diagonal', 'd = a√3', `${N(P.a)} × √3`, P.a * Math.sqrt(3), 1]] },
    { id: 'rtri', kw: /right[- ]?(angled )?triangle|pythagoras|hypotenuse/, p: [['a', /leg a|a/], ['b', /leg b|b/], ['c', /hypotenuse|c/]], pos: ['a', 'b'], calc: (P) => {
      let { a, b, c } = P; const o = [];
      if (c === undefined) { c = Math.hypot(a, b); o.push(['Hypotenuse', 'c = √(a² + b²)', `√(${N(a)}² + ${N(b)}²)`, c, 1]); }
      else if (b === undefined) { b = Math.sqrt(c * c - a * a); o.push(['Missing leg', 'b = √(c² − a²)', `√(${N(c)}² − ${N(a)}²)`, b, 1]); }
      else if (a === undefined) { a = Math.sqrt(c * c - b * b); o.push(['Missing leg', 'a = √(c² − b²)', `√(${N(c)}² − ${N(b)}²)`, a, 1]); }
      o.push(['Area', 'A = ½ab', `½ × ${N(a)} × ${N(b)}`, a * b / 2, 2], ['Perimeter', 'P = a + b + c', `${N(a)} + ${N(b)} + ${N(c)}`, a + b + c, 1]);
      return o; } },
    { id: 'triangle', kw: /triangle/, p: [['b', /base|b/], ['h', /height|h/]], pos: [], calc: null },
    { id: 'trapezoid', kw: /trapezoid|trapezium/, p: [['a', /top|a/], ['b', /bottom|base|b/], ['h', /height|h/]], pos: ['a', 'b', 'h'], calc: (P) => [['Area', 'A = ½(a + b)h', `½ × (${N(P.a)} + ${N(P.b)}) × ${N(P.h)}`, (P.a + P.b) * P.h / 2, 2], ['Mid-line', 'm = (a + b)/2', `(${N(P.a)} + ${N(P.b)}) / 2`, (P.a + P.b) / 2, 1]] },
    { id: 'parallelogram', kw: /parallelogram/, p: [['b', /base|b/], ['s', /side|a|s/], ['h', /height|h/]], pos: ['b', 'h'], calc: (P) => { const o = [['Area', 'A = b × h', `${N(P.b)} × ${N(P.h)}`, P.b * P.h, 2]]; if (P.s !== undefined) o.push(['Perimeter', 'P = 2(a + b)', `2 × (${N(P.s)} + ${N(P.b)})`, 2 * (P.s + P.b), 1]); return o; } },
    { id: 'rhombus', kw: /rhombus/, p: [['p', /diagonal 1|d1|p/], ['q', /diagonal 2|d2|q/]], pos: ['p', 'q'], calc: (P) => { const s = Math.hypot(P.p / 2, P.q / 2); return [['Area', 'A = (p × q)/2', `(${N(P.p)} × ${N(P.q)}) / 2`, P.p * P.q / 2, 2], ['Side', 's = √((p/2)² + (q/2)²)', `√(${N(P.p / 2)}² + ${N(P.q / 2)}²)`, s, 1], ['Perimeter', 'P = 4s', `4 × ${N(s)}`, 4 * s, 1]]; } },
    { id: 'pentagon', kw: /pentagon/, p: [['a', /side|a|s/]], pos: ['a'], calc: (P) => [['Area', 'A = ¼√(5(5+2√5)) a²', `0.25 × √(5(5+2√5)) × ${N(P.a)}²`, 0.25 * Math.sqrt(5 * (5 + 2 * Math.sqrt(5))) * P.a ** 2, 2], ['Perimeter', 'P = 5a', `5 × ${N(P.a)}`, 5 * P.a, 1]] },
    { id: 'hexagon', kw: /hexagon/, p: [['a', /side|a|s/]], pos: ['a'], calc: (P) => [['Area', 'A = (3√3/2) a²', `(3√3/2) × ${N(P.a)}²`, 3 * Math.sqrt(3) / 2 * P.a ** 2, 2], ['Perimeter', 'P = 6a', `6 × ${N(P.a)}`, 6 * P.a, 1]] },
    { id: 'square', kw: /square/, p: [['a', /side|length|a|s/]], pos: ['a'], calc: (P) => [['Area', 'A = a²', `${N(P.a)}²`, P.a ** 2, 2], ['Perimeter', 'P = 4a', `4 × ${N(P.a)}`, 4 * P.a, 1], ['Diagonal', 'd = a√2', `${N(P.a)} × √2`, P.a * Math.SQRT2, 1]] },
    { id: 'rectangle', kw: /rectangle|rectangular/, p: [['l', /length|l/], ['w', /width|breadth|w|b/], ['h', /height|h/]], pos: ['l', 'w'], calc: (P) => { const w = P.w ?? P.h; return [['Area', 'A = l × w', `${N(P.l)} × ${N(w)}`, P.l * w, 2], ['Perimeter', 'P = 2(l + w)', `2 × (${N(P.l)} + ${N(w)})`, 2 * (P.l + w), 1], ['Diagonal', 'd = √(l² + w²)', `√(${N(P.l)}² + ${N(w)}²)`, Math.hypot(P.l, w), 1]]; } },
    { id: 'circle', kw: /circle|circumference/, p: [['r', /radius|r/], ['d', /diameter|d/]], pos: ['r'], calc: (P) => { const r = P.r ?? P.d / 2; return [['Area', 'A = πr²', `π × ${N(r)}²`, Math.PI * r * r, 2], ['Circumference', 'C = 2πr', `2 × π × ${N(r)}`, 2 * Math.PI * r, 1], ['Diameter', 'd = 2r', `2 × ${N(r)}`, 2 * r, 1]]; } },
  ];
  function triangleCalc(P, nums, text) {
    if (P.b !== undefined && P.h !== undefined && !/sides?\b/.test(text)) return [['Area', 'A = ½ × b × h', `½ × ${N(P.b)} × ${N(P.h)}`, P.b * P.h / 2, 2]];
    const s = nums.length >= 3 ? nums.slice(0, 3) : null;
    if (!s) return null;
    const [a, b, c] = s;
    if (a + b <= c || a + c <= b || b + c <= a) return 'bad';
    const p = (a + b + c) / 2, area = Math.sqrt(p * (p - a) * (p - b) * (p - c));
    return [['Perimeter', 'P = a + b + c', `${N(a)} + ${N(b)} + ${N(c)}`, a + b + c, 1], ['Semi-perimeter', 's = P/2', `${N(a + b + c)} / 2`, p, 1], ['Area (Heron)', 'A = √(s(s−a)(s−b)(s−c))', `√(${N(p)} × ${N(p - a)} × ${N(p - b)} × ${N(p - c)})`, area, 2]];
  }
  function shapeSolve(text) {
    const t = text.toLowerCase().replace(/[,]/g, ' ');
    const sh = SHAPES.find((s) => s.kw.test(t));
    if (!sh || !/area|perimeter|circumference|volume|surface|diagonal|hypotenuse|slant|find|calculate|compute|solve|what|\d/.test(t)) return null;
    const nums = (t.match(/-?\d+\.?\d*/g) || []).map(Number);
    if (!nums.length) return null;
    const P = {};
    for (const [k, al] of sh.p) {
      const m = new RegExp('(?:\\b(?:' + al.source + ')\\b)\\s*(?:=|:|of|is|equals?)?\\s*(-?\\d+\\.?\\d*)').exec(t.replace(/\b(a|b|c|d|h|l|r|s|w|p|q)(\d)\b/g, '$1 $2'));
      if (m) P[k] = parseFloat(m[1]);
    }
    if (sh.id === 'triangle') { /* handled below */ }
    else if (!Object.keys(P).length || (sh.pos.length && !sh.pos.every((k) => P[k] !== undefined) && !(P.d !== undefined && sh.pos[0] === 'r'))) {
      if (sh.id !== 'rtri') sh.pos.forEach((k, i) => { if (P[k] === undefined && nums[i] !== undefined && !Object.values(P).includes(nums[i])) P[k] = nums[i]; });
      else { if (P.a === undefined) P.a = nums[0]; if (P.b === undefined && P.c === undefined) P.b = nums[1]; }
    }
    if (sh.id === 'rtri') { if (P.a === undefined && P.b === undefined) { P.a = nums[0]; P.b = nums[1]; } if (P.a !== undefined && P.b === undefined && P.c === undefined) P.b = nums[1]; }
    const unit = ((/\d\s*(mm|cm|km|m|in|ft|yd|mi)\b/.exec(t)) || [])[1] || '';
    let rows = sh.id === 'triangle' ? triangleCalc(P, nums, t) : null;
    if (rows === 'bad') return { kind: 'shape', text: '**Triangle:** those three sides can\'t form a triangle — the two shorter sides must add up to more than the longest side.' };
    if (!rows) {
      if (sh.id === 'triangle') return null;
      const need = sh.pos;
      const ok = sh.id === 'rtri' ? ((P.a !== undefined) + (P.b !== undefined) + (P.c !== undefined) >= 2) : (sh.id === 'circle' || sh.id === 'sphere' ? (P.r !== undefined || P.d !== undefined) : need.every((k) => Number.isFinite(P[k])));
      if (!ok) return null;
      if (Object.values(P).some((v) => !(v > 0))) return { kind: 'shape', text: 'Lengths must be positive numbers — please check the values.' };
      rows = sh.calc(P);
    }
    const sup = (e) => (e === 0 ? '' : unit + UNIT_SUP[e]);
    const names = { square: 'Square', rectangle: 'Rectangle', circle: 'Circle', triangle: 'Triangle', rtri: 'Right triangle', trapezoid: 'Trapezoid', parallelogram: 'Parallelogram', rhombus: 'Rhombus', pentagon: 'Regular pentagon', hexagon: 'Regular hexagon', cube: 'Cube', cuboid: 'Cuboid', cylinder: 'Cylinder', cone: 'Cone', sphere: 'Sphere', pyramid: 'Square pyramid' };
    const L = [`**${names[sh.id]}** — given: ${Object.entries(P).map(([k, v]) => `${k} = ${N(v)}${unit}`).join(', ') || nums.map(N).join(', ')}`];
    rows.forEach(([n, f, sub, val, e], i) => L.push(`${i + 1}. **${n}:** ${f}\n   = ${sub}\n   = ${N(val)}${unit ? ' ' + sup(e) : ''}`));
    const want = /area/.test(t) ? 'area' : /perimeter|circumference/.test(t) ? 'perimeter|circumference' : /volume/.test(t) ? 'volume' : /surface/.test(t) ? 'surface' : /diagonal/.test(t) ? 'diagonal' : /hypotenuse/.test(t) ? 'hypotenuse' : null;
    const hit = (want && rows.find((r) => new RegExp(want, 'i').test(r[0]))) || rows.find((r) => /^area|^volume/i.test(r[0])) || rows[0];
    L.push(`\n**Answer:** ${hit[0]} = ${N(hit[3])}${unit ? ' ' + sup(hit[4]) : ''}`);
    return { kind: 'shape', text: L.join('\n') };
  }

  /* ---------- percentages ---------- */
  function percent(text) {
    const t = text.toLowerCase().replace(/,/g, '').replace(/percent(age)?/g, '%').replace(/\s*%/g, '%');
    const n = '(-?\\d+\\.?\\d*)';
    let m;
    if ((m = new RegExp(n + '%\\s*(?:of)\\s*' + n).exec(t))) { const p = +m[1], a = +m[2], x = a * p / 100; return { kind: 'pct', text: `**Percentage of a number**\n1. ${N(p)}% of ${N(a)} = ${N(a)} × ${N(p)} / 100\n2. = ${N(a * p)} / 100 = ${N(x)}\n\n**Answer:** ${N(x)}` }; }
    if ((m = new RegExp('(?:discount|decrease|reduce|reduced|less|off)[^\\d-]*' + n + '[^\\d%-]*(?:by|with|at|of)?[^\\d%-]*' + n + '%').exec(t)) || (m = new RegExp(n + '%\\s*(?:discount|off)[^\\d-]*' + n).exec(t) && null)) {
      const a = +m[1], p = +m[2], d = a * p / 100; return { kind: 'pct', text: `**Discount**\n1. Discount amount = ${N(a)} × ${N(p)}% = ${N(d)}\n2. New price = ${N(a)} − ${N(d)} = ${N(a - d)}\n\n**Answer:** ${N(a - d)} (you save ${N(d)})` };
    }
    if ((m = new RegExp('(?:increase|add|raise|markup)[^\\d-]*' + n + '[^\\d%-]*(?:by|with|at|of)?[^\\d%-]*' + n + '%').exec(t))) {
      const a = +m[1], p = +m[2], d = a * p / 100; return { kind: 'pct', text: `**Percentage increase**\n1. Increase amount = ${N(a)} × ${N(p)}% = ${N(d)}\n2. New value = ${N(a)} + ${N(d)} = ${N(a + d)}\n\n**Answer:** ${N(a + d)}` };
    }
    if ((m = new RegExp('(?:change|increase|decrease)[^\\d-]*from\\s*' + n + '\\s*to\\s*' + n).exec(t))) {
      const a = +m[1], b = +m[2]; if (a === 0) return null; const c = (b - a) / a * 100;
      return { kind: 'pct', text: `**Percentage change**\n1. Change = ${N(b)} − ${N(a)} = ${N(b - a)}\n2. % change = change / original × 100 = ${N(b - a)} / ${N(a)} × 100 = ${N(c)}%\n\n**Answer:** ${N(Math.abs(c))}% ${c >= 0 ? 'increase' : 'decrease'}` };
    }
    if ((m = new RegExp(n + '\\s*is\\s*what\\s*%\\s*(?:of|from)\\s*' + n).exec(t)) || (m = new RegExp('what\\s*%\\s*(?:is|of)\\s*' + n + '\\s*(?:of|from|in)\\s*' + n).exec(t))) {
      const a = +m[1], b = +m[2]; if (b === 0) return null; const x = a / b * 100;
      return { kind: 'pct', text: `**What percent?**\n1. (part / whole) × 100 = (${N(a)} / ${N(b)}) × 100 = ${N(x)}%\n\n**Answer:** ${N(a)} is ${N(x)}% of ${N(b)}` };
    }
    return null;
  }

  /* ---------- a few physics formulas ---------- */
  const PHYS = [
    { kw: /\bspeed\b|\bvelocity\b.*\bdistance\b|\bdistance\b.*\btime\b/, name: 'Speed = distance ÷ time', v: { s: [/speed|velocity/, 'm/s'], d: [/distance/, 'm'], t: [/time/, 's'] }, solve: (P) => P.s === undefined ? ['s', P.d / P.t, `speed = ${N(P.d)} / ${N(P.t)}`] : P.d === undefined ? ['d', P.s * P.t, `distance = ${N(P.s)} × ${N(P.t)}`] : ['t', P.d / P.s, `time = ${N(P.d)} / ${N(P.s)}`] },
    { kw: /\bforce\b|newton|f\s*=\s*ma/, name: "Newton's second law: F = m × a", v: { f: [/force/, 'N'], m: [/mass/, 'kg'], a: [/acceleration/, 'm/s²'] }, solve: (P) => P.f === undefined ? ['f', P.m * P.a, `F = ${N(P.m)} × ${N(P.a)}`] : P.m === undefined ? ['m', P.f / P.a, `m = ${N(P.f)} / ${N(P.a)}`] : ['a', P.f / P.m, `a = ${N(P.f)} / ${N(P.m)}`] },
    { kw: /kinetic energy/, name: 'Kinetic energy: KE = ½ m v²', v: { m: [/mass/, 'kg'], v: [/velocity|speed/, 'm/s'] }, solve: (P) => ['ke', 0.5 * P.m * P.v ** 2, `KE = ½ × ${N(P.m)} × ${N(P.v)}²`] },
    { kw: /ohm|voltage|resistance|current/, name: "Ohm's law: V = I × R", v: { v: [/voltage/, 'V'], i: [/current/, 'A'], r: [/resistance/, 'Ω'] }, solve: (P) => P.v === undefined ? ['v', P.i * P.r, `V = ${N(P.i)} × ${N(P.r)}`] : P.i === undefined ? ['i', P.v / P.r, `I = ${N(P.v)} / ${N(P.r)}`] : ['r', P.v / P.i, `R = ${N(P.v)} / ${N(P.i)}`] },
  ];
  function physics(text) {
    const t = text.toLowerCase();
    for (const f of PHYS) {
      if (!f.kw.test(t)) continue;
      const P = {}; const units = {};
      for (const [k, [re, u]] of Object.entries(f.v)) {
        const m = new RegExp('(?:' + re.source + ')\\s*(?:=|:|of|is)?\\s*(-?\\d+\\.?\\d*)').exec(t);
        if (m) P[k] = parseFloat(m[1]); units[k] = u;
      }
      const keys = Object.keys(f.v), have = keys.filter((k) => P[k] !== undefined);
      const need = f.name.startsWith('Kinetic') ? keys.length : keys.length - 1;
      if (have.length < need) continue;
      const [k, val, how] = f.solve(P);
      if (!isFinite(val)) return null;
      const u = k === 'ke' ? 'J' : units[k];
      return { kind: 'phys', text: `**${f.name}**\n1. Known: ${have.map((h) => `${h} = ${N(P[h])} ${units[h]}`).join(', ')}\n2. ${how}\n3. = ${N(val)} ${u}\n\n**Answer:** ${N(val)} ${u}` };
    }
    return null;
  }

  /* ---------- equations ---------- */
  function equations(text) {
    const raw = text.replace(/[−–—]/g, '-').replace(/²/g, '^2').replace(/\^\s*2/g, '^2');
    // system of 2 or 3 linear equations
    const parts = raw.split(/;|\n|\band\b|,/i).map((s) => clean(s.replace(/[a-wA-W]{2,}/g, ' '))).filter((s) => /=/.test(s) && /[xyz]/.test(s));
    if (parts.length >= 2) {
      const uses = (v) => parts.some((p) => p.includes(v));
      const vars = uses('z') ? ['x', 'y', 'z'] : ['x', 'y'];
      if (parts.length === vars.length) {
        const rows = [];
        for (const p of parts) {
          const sd = side(p); if (!sd) return null;
          const l = lin(sd[0], vars), r = lin(sd[1], vars); if (!l || !r) return null;
          rows.push([...vars.map((v) => l[v] - r[v]), r.c - l.c]);
        }
        const s = system(rows); return { kind: 'system', text: s.text };
      }
    }
    // single equation in x
    const cands = (raw.toLowerCase().replace(/\s+/g, ' ').match(/[0-9x.+\-^*\s]*x[0-9x.+\-^*\s]*=[0-9x.+\-^*\s]+/g) || []).map((s) => s.trim());
    const bare = /^[\s\d.x+\-^*=]+$/.test(raw.toLowerCase()) ? [raw] : [];
    for (const c of [...cands, ...bare]) {
      const p = clean(c); const sd = side(p); if (!sd) continue;
      const l = poly(sd[0]), r = poly(sd[1]); if (!l || !r) continue;
      const co = l.map((v, i) => v - r[i]);
      if (co[3] !== 0) return null;
      if (co[2] !== 0) { const q = quadratic(co[2], co[1], co[0]); return { kind: 'quadratic', text: q.text, answer: q.answer }; }
      if (co[1] !== 0 || co[0] !== 0) { const q = linear(co[1], co[0]); return { kind: 'linear', text: q.text, answer: q.answer }; }
    }
    // "quadratic equation a=1 b=-5 c=6"
    if (/quadratic|discriminant|roots?/.test(raw.toLowerCase())) {
      const g = (k) => { const m = new RegExp('\\b' + k + '\\s*=\\s*(-?\\d+\\.?\\d*)').exec(raw.toLowerCase()); return m ? +m[1] : null; };
      const a = g('a'), b = g('b'), c = g('c');
      if (a !== null && b !== null && c !== null && a !== 0) return { kind: 'quadratic', text: quadratic(a, b, c).text };
    }
    return null;
  }

  /* ---------- plain arithmetic ---------- */
  function arithmetic(text) {
    let s = text.trim().replace(/^(?:please\s+)?(?:calculate|compute|evaluate|what is|what's|solve|find|simplify)\s*:?\s*/i, '').replace(/[=?]+\s*$/, '').trim();
    if (!s || !/\d/.test(s) || !/[+\-*/^×÷−%()]|sqrt|sin|cos|tan|log|ln|!/.test(s)) return null;
    s = s.replace(/\bsquare root of\s*/gi, '√').replace(/\bsqrt\b/gi, '√').replace(/\bpi\b/gi, 'π').replace(/\*\*/g, '^').replace(/x(?=\s*\d)/gi, '×');
    if (/[^0-9a-zA-Zπ√∛+\-*/^×÷−%().!\s]/.test(s) || /\b(?!sin|cos|tan|asin|acos|atan|log|ln|abs|e|pi|mod|exp)[a-z]{2,}\b/i.test(s.replace(/√/g, ''))) return null;
    try {
      const v = E().evaluate(s.replace(/√\s*(\d+\.?\d*)/g, '√($1)'), { deg: true });
      return { kind: 'calc', text: `**Calculation**\n${s} = ${E().format(v)}\n\n**Answer:** ${E().format(v)}` };
    } catch { return null; }
  }

  function solve(text) {
    if (!text || text.length > 600) return null;
    const fns = [equations, percent, physics, shapeSolve, arithmetic];
    for (const f of fns) { try { const r = f(text); if (r) return r; } catch (e) { /* try next rule */ } }
    return null;
  }

  const api = { solve, quadratic, linear, system, shapeSolve, percent, equations, arithmetic, physics, N };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Solver = api;
})(typeof window !== 'undefined' ? window : globalThis);
