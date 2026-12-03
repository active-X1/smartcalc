/* SmartCalc engine: a safe recursive-descent parser (no eval). Works in browser and Node. */
(function (root) {
  const tokenize = (s) => {
    const re = /\s*(?:(\d+\.?\d*(?:E[+-]?\d+)?|\.\d+)|(log2|[a-zA-Z]+)|(\S))/y;
    const t = [];
    let m;
    while (re.lastIndex < s.length && (m = re.exec(s))) {
      if (m[1] !== undefined) t.push({ n: parseFloat(m[1]) });
      else if (m[2]) t.push({ id: m[2] });
      else t.push({ op: m[3] });
    }
    return t;
  };

  const fact = (n) => {
    if (n < 0 || n > 170 || Math.abs(n - Math.round(n)) > 1e-9) return NaN;
    let r = 1;
    for (let i = 2; i <= Math.round(n); i++) r *= i;
    return r;
  };

  function evaluate(src, o) {
    o = o || {};
    const deg = o.deg !== false, ans = o.ans || 0;
    const rad = (x) => (deg ? (x * Math.PI) / 180 : x);
    const back = (x) => (deg ? (x * 180) / Math.PI : x);
    const clean = (v) => (Math.abs(v) < 1e-14 ? 0 : v);
    const fn = {
      sin: (x) => clean(Math.sin(rad(x))),
      cos: (x) => clean(Math.cos(rad(x))),
      tan: (x) => (deg && Math.abs((((x % 180) + 180) % 180) - 90) < 1e-12 ? NaN : clean(Math.tan(rad(x)))),
      asin: (x) => back(Math.asin(x)),
      acos: (x) => back(Math.acos(x)),
      atan: (x) => back(Math.atan(x)),
      sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
      log: Math.log10, log2: Math.log2, ln: Math.log,
      sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, exp: Math.exp,
    };
    const t = tokenize(String(src));
    let i = 0;
    const peek = () => t[i];
    const bad = () => { throw new Error('syntax'); };
    const isStart = (k) => k && (k.n !== undefined || (k.id && k.id !== 'mod') || ['(', 'π', '√', '∛'].includes(k.op));

    function expr() {
      let v = term();
      for (;;) {
        const k = peek();
        if (k && (k.op === '+' || k.op === '-' || k.op === '−')) {
          i++;
          const j = i;
          let r = term();
          // "200 + 10%" means 200 + 10% of 200
          if (i - j === 2 && t[j].n !== undefined && t[i - 1].op === '%') r = v * r;
          v = k.op === '+' ? v + r : v - r;
        } else return v;
      }
    }
    function term() {
      let v = unary();
      for (;;) {
        const k = peek();
        if (!k) return v;
        if (k.op === '×' || k.op === '*') { i++; v *= unary(); }
        else if (k.op === '÷' || k.op === '/') { i++; v /= unary(); }
        else if (k.id === 'mod') { i++; const r = unary(); v = ((v % r) + r) % r; }
        else if (isStart(k)) v *= unary(); // implicit multiplication: 2π, 3(4+1), 2sin(30)
        else return v;
      }
    }
    function unary() {
      const k = peek();
      if (k && (k.op === '-' || k.op === '−')) { i++; return -unary(); }
      if (k && k.op === '+') { i++; return unary(); }
      return power();
    }
    function power() {
      const b = postfix();
      const k = peek();
      if (k && k.op === '^') { i++; return Math.pow(b, unary()); }
      return b;
    }
    function postfix() {
      let v = primary();
      for (;;) {
        const k = peek();
        if (k && k.op === '!') { i++; v = fact(v); }
        else if (k && k.op === '%') { i++; v /= 100; }
        else return v;
      }
    }
    function primary() {
      const k = t[i++];
      if (!k) bad();
      if (k.n !== undefined) return k.n;
      if (k.op === '(') {
        const v = expr();
        if (t[i] && t[i].op === ')') i++;
        else if (t[i]) bad();
        return v; // missing ")" at the end is auto-closed
      }
      if (k.op === 'π') return Math.PI;
      if (k.op === '√') return Math.sqrt(primary());
      if (k.op === '∛') return Math.cbrt(primary());
      if (k.id) {
        if (k.id === 'e') return Math.E;
        if (k.id === 'pi') return Math.PI;
        if (k.id === 'Ans') return ans;
        if (k.id === 'rand') return Math.random();
        const f = fn[k.id];
        if (!f) bad();
        return f(primary());
      }
      return bad();
    }

    const v = expr();
    if (i < t.length) bad();
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('math');
    return v;
  }

  function format(n) {
    if (Object.is(n, -0)) n = 0;
    const a = Math.abs(n);
    if (a !== 0 && (a >= 1e15 || a < 1e-6)) {
      const [m, e] = n.toExponential(10).split('e');
      return m.replace(/\.?0+$/, '') + 'E' + e;
    }
    return parseFloat(n.toPrecision(12)).toString();
  }

  /* ---------- programmer mode: integer maths in base 2/8/10/16 (BigInt, 64-bit display) ---------- */
  const DIG = '0123456789ABCDEF';
  function parseInt2(s, base) {
    let v = 0n; const B = BigInt(base);
    for (const ch of s.toUpperCase()) {
      const d = DIG.indexOf(ch);
      if (d < 0 || d >= base) throw new Error('digit');
      v = v * B + BigInt(d);
    }
    return v;
  }
  function progEval(src, base) {
    const re = /\s*(AND|OR|XOR|NOT|MOD|<<|>>|[0-9A-F]+|[+\-−×÷*\/()])/gy;
    const t = []; let m, last = 0;
    src = String(src).toUpperCase();
    while (last < src.length && (m = re.exec(src))) { t.push(m[1]); last = re.lastIndex; }
    if (src.slice(last).trim()) throw new Error('syntax');
    let i = 0;
    const bad = () => { throw new Error('syntax'); };
    const pk = () => t[i];
    function or() { let v = xor(); while (pk() === 'OR') { i++; v |= xor(); } return v; }
    function xor() { let v = and(); while (pk() === 'XOR') { i++; v ^= and(); } return v; }
    function and() { let v = shift(); while (pk() === 'AND') { i++; v &= shift(); } return v; }
    function shift() {
      let v = add();
      while (pk() === '<<' || pk() === '>>') { const o = t[i++], n = add(); if (n < 0n || n > 64n) throw new Error('math'); v = o === '<<' ? v << n : v >> n; }
      return v;
    }
    function add() { let v = mul(); while (pk() === '+' || pk() === '-' || pk() === '−') { const o = t[i++], r = mul(); v = o === '+' ? v + r : v - r; } return v; }
    function mul() {
      let v = un();
      for (;;) {
        const o = pk();
        if (o === '×' || o === '*') { i++; v *= un(); }
        else if (o === '÷' || o === '/') { i++; const r = un(); if (r === 0n) throw new Error('math'); v /= r; }
        else if (o === 'MOD') { i++; const r = un(); if (r === 0n) throw new Error('math'); v = ((v % r) + r) % r; }
        else return v;
      }
    }
    function un() {
      const o = pk();
      if (o === '-' || o === '−') { i++; return -un(); }
      if (o === '+') { i++; return un(); }
      if (o === 'NOT') { i++; return ~un(); }
      return prim();
    }
    function prim() {
      const k = t[i++];
      if (k === undefined) bad();
      if (k === '(') { const v = or(); if (t[i] === ')') i++; else if (t[i] !== undefined) bad(); return v; }
      if (/^[0-9A-F]+$/.test(k) && !['AND', 'OR', 'XOR', 'NOT', 'MOD'].includes(k)) return parseInt2(k, base);
      return bad();
    }
    const v = or();
    if (i < t.length) bad();
    return BigInt.asIntN(64, v);
  }
  function toBase(n, base) {
    n = BigInt(n);
    if (base === 10) return n.toString();
    return BigInt.asUintN(64, n).toString(base).toUpperCase();
  }
  function convertExpr(ex, from, to) {
    if (from === to) return ex;
    return ex.replace(/\b[0-9A-F]+\b/gi, (w) => { try { return toBase(parseInt2(w, from), to); } catch { return w; } });
  }

  const api = { evaluate, format, progEval, toBase, convertExpr, parseInt2 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Engine = api;
})(typeof window !== 'undefined' ? window : globalThis);
