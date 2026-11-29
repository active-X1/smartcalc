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

  const api = { evaluate, format };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Engine = api;
})(typeof window !== 'undefined' ? window : globalThis);
