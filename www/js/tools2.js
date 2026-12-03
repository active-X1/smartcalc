/* Study tools: Formula Sheets, GPA / CGPA, Graph plotter, Fractions, Matrix */
(() => {
  const { $, $$, ls, esc, I, fmt } = SC;
  const askAI = (prompt, local) => (window.SCAI ? window.SCAI.ask(prompt, local) : SC.toast('AI is not ready yet'));
  const clean = (n) => (Object.is(n, -0) ? 0 : n);
  const num4 = (n) => (isFinite(n) ? String(clean(parseFloat(n.toFixed(4)))).replace('-', '−') : '—');
  const FM = window.SCFormulas, SUBJ = FM.SUBJECTS;

  const subCount = (k) => FM.FORMULAS.filter((f) => f[0] === k).length;
  SC.addTools([
    { id: 'formulas', n: 'Formula Sheets', cat: 'study', ic: 'formula', type: 'list', sub: ['fs-m', 'fs-p', 'fs-c'] },
    { id: 'fs-m', n: 'Maths Formulas', sub: subCount('m') + ' formulas', parent: 'formulas', cat: 'study', ic: 'maths', type: 'fsheet', subj: 'm' },
    { id: 'fs-p', n: 'Physics Formulas', sub: subCount('p') + ' formulas', parent: 'formulas', cat: 'study', ic: 'physics', type: 'fsheet', subj: 'p' },
    { id: 'fs-c', n: 'Chemistry Formulas', sub: subCount('c') + ' formulas', parent: 'formulas', cat: 'study', ic: 'chemistry', type: 'fsheet', subj: 'c' },
    { id: 'gpa', n: 'GPA / CGPA', cat: 'study', ic: 'gpa', type: 'gpa' },
    { id: 'graph', n: 'Graph Plotter', cat: 'alg', ic: 'graph', type: 'graph' },
    { id: 'fractions', n: 'Fractions', cat: 'alg', ic: 'fraction', type: 'fractions' },
    { id: 'matrix', n: 'Matrix', cat: 'alg', ic: 'matrix', type: 'matrix' },
  ]);

  /* =====================================================  FORMULA SHEETS  ===================================================== */
  const fText = (f) => `${f[2]} (${SUBJ[f[0]]})\n${f[3]}\n${f[4]}\nWhere: ${f[5].map(([s, m, u]) => `${s} = ${m}${u ? ' (' + u + ')' : ''}`).join('; ')}\nExample: ${f[6]}`;
  const fLocal = (f) => `**${f[2]}** · ${SUBJ[f[0]]}\n\n**Formula:** ${f[3]}\n\n${f[4]}\n\n**What the symbols mean**\n${f[5].map(([s, m, u]) => `- **${s}** — ${m}${u ? ' (' + u + ')' : ''}`).join('\n')}\n\n**Example:** ${f[6]}`;
  const fPrompt = (f) => `Explain this ${SUBJ[f[0]]} formula: ${f[2]} — ${f[3]}. Say what each symbol means and its unit, when to use it, give one fully worked example with numbers, and mention one common mistake students make.`;

  SC.types.fsheet = (t, wrap) => {
    const list = FM.FORMULAS.filter((f) => f[0] === t.subj);
    const groups = [...new Set(list.map((f) => f[1]))];
    let grp = 'All', q = '';
    wrap.innerHTML = `<div class="search" style="margin:0 0 10px"><svg class="ic"><use href="#i-search"/></svg><input id="fq" type="search" placeholder="Search ${SUBJ[t.subj].toLowerCase()} formulas" autocomplete="off"></div>
      <div class="chrow scrollx" id="fgr">${['All', ...groups].map((g) => `<button data-g="${esc(g)}" class="${g === 'All' ? 'on' : ''}">${esc(g)}</button>`).join('')}</div><div id="fl"></div>`;
    const draw = () => {
      const s = q.toLowerCase();
      const rows = list.map((f, i) => [f, i]).filter(([f]) => (grp === 'All' || f[1] === grp) && (!s || (f[2] + ' ' + f[3] + ' ' + f[4] + ' ' + f[1]).toLowerCase().includes(s)));
      let h = '', last = '';
      for (const [f, i] of rows) {
        if (f[1] !== last) { h += `<div class="sec">${esc(f[1])}</div>`; last = f[1]; }
        h += `<div class="fcard" data-i="${i}"><div class="fct"><b>${esc(f[2])}</b></div>
          <button class="fmath" data-act="cf" aria-label="Copy formula">${esc(f[3])}</button>
          <p>${esc(f[4])}</p>
          <div class="vars">${f[5].map(([s2, m, u]) => `<span><b>${esc(s2)}</b> ${esc(m)}${u ? ` <em>${esc(u)}</em>` : ''}</span>`).join('')}</div>
          <div class="fex"><b>Example</b> ${esc(f[6])}</div>
          <div class="fact"><button data-act="copy">${I('copy')}Copy</button><button class="ai" data-act="ai">${I('bot')}Ask AI</button></div></div>`;
      }
      $('#fl', wrap).innerHTML = h || '<p class="mut" style="text-align:center;margin-top:24px">No formula matches that search.</p>';
    };
    wrap.oninput = (e) => { if (e.target.id === 'fq') { q = e.target.value.trim(); draw(); } };
    wrap.onclick = (e) => {
      const g = e.target.closest('[data-g]');
      if (g) { grp = g.dataset.g; $$('#fgr button', wrap).forEach((b) => b.classList.toggle('on', b === g)); draw(); return; }
      const a = e.target.closest('[data-act]'); if (!a) return;
      const f = list[+a.closest('.fcard').dataset.i];
      if (a.dataset.act === 'cf') SC.copy(f[3], 'Formula copied');
      else if (a.dataset.act === 'copy') SC.copy(fText(f), 'Formula and explanation copied');
      else askAI(fPrompt(f), fLocal(f));
    };
    SC.setShare(() => list.map((f) => f[2] + ': ' + f[3]).join('\n'));
    draw();
  };

  /* =====================================================  GPA / CGPA  ===================================================== */
  SC.types.gpa = (t, wrap) => {
    const SCALES = { 5: { A: 5, B: 4, C: 3, D: 2, E: 1, F: 0 }, 4: { A: 4, B: 3, C: 2, D: 1, F: 0 } };
    let st = Object.assign({ scale: '5', prevC: '', prevU: '', rows: [{ n: '', u: '3', g: 'A' }, { n: '', u: '3', g: 'B' }, { n: '', u: '2', g: 'A' }] }, ls.get('sc_gpa', {}));
    const klass = (g) => (st.scale === '5'
      ? g >= 4.5 ? 'First Class' : g >= 3.5 ? 'Second Class Upper' : g >= 2.4 ? 'Second Class Lower' : g >= 1.5 ? 'Third Class' : g >= 1 ? 'Pass' : 'Fail'
      : g >= 3.5 ? 'Excellent' : g >= 3 ? 'Very good' : g >= 2 ? 'Good' : g >= 1 ? 'Pass' : 'Poor');
    const opts = (cur) => Object.keys(SCALES[st.scale]).map((g) => `<option ${g === cur ? 'selected' : ''}>${g}</option>`).join('');
    const rowHtml = (r, i) => `<div class="gc" data-i="${i}"><input class="cn" placeholder="Course ${i + 1}" value="${esc(r.n)}" maxlength="24"><input class="cu" inputmode="decimal" placeholder="Units" value="${esc(r.u)}"><select class="cg">${opts(r.g)}</select><button class="gx" aria-label="Remove">${I('x')}</button></div>`;
    wrap.innerHTML = `<span class="lab">Grading scale</span>
      <div class="chrow" id="gsc"><button data-v="5">5.0 scale · A = 5</button><button data-v="4">4.0 scale · A = 4</button></div>
      <span class="lab">Previous record (optional — for CGPA)</span>
      <div class="two"><label class="fld"><span class="nm">CGPA</span><input id="gpc" inputmode="decimal" placeholder="0.00" value="${esc(st.prevC)}"></label><label class="fld"><span class="nm">Units</span><input id="gpu" inputmode="decimal" placeholder="0" value="${esc(st.prevU)}"></label></div>
      <span class="lab">This semester</span><div id="grows"></div>
      <button class="addb" id="gadd">${I('plus')} Add course</button><div id="gres"></div>
      <div class="acts"><button class="chipb" id="gcopy">${I('copy')} Copy</button><button class="chipb" id="gai">${I('bot')} Ask AI for advice</button></div>`;
    const rows = () => { $('#grows', wrap).innerHTML = st.rows.map(rowHtml).join(''); };
    const scaleUI = () => $$('#gsc button', wrap).forEach((b) => b.classList.toggle('on', b.dataset.v === st.scale));
    let summary = '';
    function calc() {
      const sc = SCALES[st.scale]; let U = 0, P = 0;
      st.rows.forEach((r) => { const u = SC.parseNum(r.u); if (u > 0) { U += u; P += u * (sc[r.g] ?? 0); } });
      const g = U ? P / U : null, pc = SC.parseNum(st.prevC), pu = SC.parseNum(st.prevU);
      const cg = g !== null && pc >= 0 && pu > 0 ? (pc * pu + P) / (pu + U) : null;
      const f2 = (n) => n.toFixed(2);
      $('#gres', wrap).innerHTML = g === null ? '<p class="mut" style="text-align:center;margin-top:14px">Enter the units and grade for each course.</p>' : `<div class="cards">
        <div class="stat w big"><b>${f2(g)}</b><small>Semester GPA · ${klass(g)}</small></div>
        ${cg !== null ? `<div class="stat w big"><b>${f2(cg)}</b><small>Cumulative CGPA · ${klass(cg)}</small></div>` : ''}
        <div class="stat"><b>${fmt(U, 1)}</b><small>Units this semester</small></div><div class="stat"><b>${fmt(P, 1)}</b><small>Grade points</small></div></div>`;
      summary = g === null ? '' : `GPA (${st.scale}.0 scale): ${f2(g)} — ${klass(g)}\nUnits: ${fmt(U, 1)}, grade points: ${fmt(P, 1)}` + (cg !== null ? `\nCGPA: ${f2(cg)} — ${klass(cg)} (after ${fmt(pu + U, 1)} units)` : '') + '\nCourses: ' + st.rows.filter((r) => SC.parseNum(r.u) > 0).map((r) => `${r.n || 'Course'} (${r.u} units, ${r.g})`).join(', ');
      ls.set('sc_gpa', st);
    }
    wrap.oninput = (e) => {
      const el = e.target;
      if (el.id === 'gpc') st.prevC = el.value; else if (el.id === 'gpu') st.prevU = el.value;
      else { const row = el.closest('.gc'); if (!row) return; const r = st.rows[+row.dataset.i]; if (el.classList.contains('cn')) r.n = el.value; else if (el.classList.contains('cu')) r.u = el.value; }
      calc();
    };
    wrap.onchange = (e) => { if (e.target.classList.contains('cg')) { st.rows[+e.target.closest('.gc').dataset.i].g = e.target.value; calc(); } };
    wrap.onclick = (e) => {
      const sc = e.target.closest('#gsc [data-v]');
      if (sc) { st.scale = sc.dataset.v; st.rows.forEach((r) => { if (!(r.g in SCALES[st.scale])) r.g = 'F'; }); scaleUI(); rows(); calc(); return; }
      if (e.target.closest('#gadd')) { st.rows.push({ n: '', u: '3', g: 'A' }); rows(); calc(); return; }
      const x = e.target.closest('.gx');
      if (x) { if (st.rows.length > 1) { st.rows.splice(+x.closest('.gc').dataset.i, 1); rows(); calc(); } return; }
      if (e.target.closest('#gcopy')) { if (summary) SC.copy(summary, 'GPA summary copied'); else SC.toast('Enter your courses first'); }
      else if (e.target.closest('#gai')) {
        if (!summary) return SC.toast('Enter your courses first');
        askAI(`Here are my results:\n${summary}\n\nGive me practical, realistic advice to raise my GPA, and tell me roughly what GPA I need next semester to improve my class of degree.`,
          `**Your GPA summary**\n\n${summary.split('\n').join('\n\n')}\n\n**Quick tips**\n- Units weigh the GPA: a bad grade in a 4-unit course hurts more than in a 1-unit course.\n- Raise your weakest high-unit course first.\n- Retake or improve courses graded D, E or F if your school allows it.`);
      }
    };
    SC.setShare(() => summary || 'GPA calculator');
    scaleUI(); rows(); calc();
  };

  /* =====================================================  GRAPH PLOTTER  ===================================================== */
  const mkFn = (src) => {
    let s = String(src || '').toLowerCase().replace(/^\s*(y|f\(x\))\s*=/, '').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\*/g, '×').replace(/-/g, '−').trim();
    if (!s || /[^0-9a-z+−×÷/^().π√∛!%\s,|]/.test(s)) return null;
    const f = (x) => { try { const v = Engine.evaluate(s.replace(/x/g, '(' + (x < 0 ? '−' : '') + Math.abs(x).toFixed(9) + ')'), { deg: false }); return typeof v === 'number' && isFinite(v) ? v : NaN; } catch { return NaN; } };
    return isFinite(f(1.2345)) || isFinite(f(0.5)) || isFinite(f(2.5)) ? f : null;
  };
  SC.mkFn = mkFn;
  SC.types.graph = (t, wrap) => {
    const sv = Object.assign({ f: ['x^2 - 5x + 6', '', ''], cx: 0, cy: 0, ppu: 40 }, ls.get('sc_graph', {}));
    const PRE = ['x^2 - 5x + 6', 'sin(x)', 'x^3 - 3x', '1/x', 'sqrt(x)', 'abs(x)', '2^x', 'x^2 - 4'];
    const cols = () => { const cs = getComputedStyle(document.documentElement); return ['--c-alg', '--c-conv', '--c-day'].map((v) => cs.getPropertyValue(v).trim() || '#c00'); };
    wrap.innerHTML = `<div class="gwrap"><canvas id="gcv"></canvas><div class="gctl"><button data-z="in" aria-label="Zoom in">+</button><button data-z="out" aria-label="Zoom out">−</button><button data-z="reset" aria-label="Reset view">⟲</button></div><div class="gtip" id="gtip">Drag to move · pinch to zoom · tap to trace</div></div>
      <span class="lab">Functions of x</span>${[0, 1, 2].map((i) => `<label class="fld"><span class="lb" style="background:var(${['--c-alg', '--c-conv', '--c-day'][i]})">y${'₁₂₃'[i]}</span><input data-i="${i}" placeholder="${i ? 'optional' : 'e.g. x^2 - 5x + 6'}" value="${esc(sv.f[i])}" autocapitalize="off" autocomplete="off" spellcheck="false"></label>`).join('')}
      <div class="chrow scrollx" id="gpre">${PRE.map((p) => `<button data-p="${esc(p)}">${esc(p)}</button>`).join('')}</div>
      <span class="lab">Analysis of the first function (in view)</span><div class="note" id="gan">—</div>
      <div class="acts"><button class="chipb" id="gcp">${I('copy')} Copy</button><button class="chipb" id="gai">${I('bot')} Ask AI</button></div>
      <p class="mut">Angles in sin, cos and tan are in radians here. Use * or implicit multiplication (2x), ^ for powers.</p>`;
    const cv = $('#gcv', wrap), ctx = cv.getContext('2d'), tip = $('#gtip', wrap);
    let W = 0, H = 0, fns = [], an = null, trace = null, dragging = false, anText = '';
    const view = sv;
    const size = () => { const d = window.devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0); };
    const px = (x) => W / 2 + (x - view.cx) * view.ppu, py = (y) => H / 2 - (y - view.cy) * view.ppu;
    const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
    const nice = (raw) => { const m = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 5, 10].map((k) => k * m).find((v) => v >= raw); };
    const lbl = (v) => String(clean(parseFloat(v.toPrecision(6)))).replace('-', '−');
    function draw() {
      if (!W) return;
      ctx.clearRect(0, 0, W, H);
      const step = nice(64 / view.ppu), x0 = view.cx - W / 2 / view.ppu, x1 = view.cx + W / 2 / view.ppu, y0 = view.cy - H / 2 / view.ppu, y1 = view.cy + H / 2 / view.ppu;
      const line = css('--line'), txt = css('--txt'), mut = css('--mut');
      ctx.lineWidth = 1; ctx.strokeStyle = line; ctx.beginPath();
      for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) { ctx.moveTo(Math.round(px(x)) + .5, 0); ctx.lineTo(Math.round(px(x)) + .5, H); }
      for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) { ctx.moveTo(0, Math.round(py(y)) + .5); ctx.lineTo(W, Math.round(py(y)) + .5); }
      ctx.stroke();
      ctx.strokeStyle = txt; ctx.globalAlpha = .55; ctx.lineWidth = 1.5; ctx.beginPath();
      if (x0 < 0 && x1 > 0) { ctx.moveTo(px(0), 0); ctx.lineTo(px(0), H); }
      if (y0 < 0 && y1 > 0) { ctx.moveTo(0, py(0)); ctx.lineTo(W, py(0)); }
      ctx.stroke(); ctx.globalAlpha = 1;
      ctx.fillStyle = mut; ctx.font = '11px system-ui,sans-serif';
      const ax = Math.min(Math.max(py(0), 12), H - 4), ay = Math.min(Math.max(px(0), 4), W - 28);
      ctx.textAlign = 'center';
      for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) if (Math.abs(x) > step / 2) ctx.fillText(lbl(x), px(x), Math.min(ax + 13, H - 3));
      ctx.textAlign = 'left';
      for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) if (Math.abs(y) > step / 2) ctx.fillText(lbl(y), ay + 4, py(y) - 3);
      const cs = cols(), st = dragging ? 3 : 1.5;
      fns.forEach((f, i) => {
        if (!f) return;
        ctx.strokeStyle = cs[i]; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.beginPath();
        let pen = false, prev = 0;
        for (let p = 0; p <= W; p += st) {
          const y = f(view.cx + (p - W / 2) / view.ppu), q = py(y);
          if (!isFinite(y) || Math.abs(q) > 1e5) { pen = false; continue; }
          if (pen && Math.abs(q - prev) > H * 1.2) pen = false;
          if (pen) ctx.lineTo(p, q); else ctx.moveTo(p, q);
          pen = true; prev = q;
        }
        ctx.stroke();
      });
      if (an && !dragging) {
        ctx.fillStyle = txt;
        const dot = (x, y, c) => { ctx.beginPath(); ctx.arc(px(x), py(y), 4.5, 0, 7); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = css('--surf'); ctx.lineWidth = 2; ctx.stroke(); };
        an.roots.forEach((x) => dot(x, 0, cs[an.i])); if (isFinite(an.y0)) dot(0, an.y0, cs[an.i]); an.ext.forEach((e) => dot(e.x, e.y, txt));
      }
      if (trace !== null) {
        ctx.setLineDash([4, 4]); ctx.strokeStyle = mut; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px(trace), 0); ctx.lineTo(px(trace), H); ctx.stroke(); ctx.setLineDash([]);
        const parts = [];
        fns.forEach((f, i) => { if (!f) return; const y = f(trace); if (isFinite(y)) { ctx.beginPath(); ctx.arc(px(trace), py(y), 5, 0, 7); ctx.fillStyle = cs[i]; ctx.fill(); parts.push(`y${'₁₂₃'[i]} = ${num4(y)}`); } else parts.push(`y${'₁₂₃'[i]} undefined`); });
        tip.textContent = `x = ${num4(trace)}   ${parts.join('   ')}`;
      }
    }
    let raf = 0; const redraw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
    function analyse() {
      const i = fns.findIndex(Boolean); an = null; anText = '';
      if (i < 0) { $('#gan', wrap).textContent = 'Type a function to see its roots, intercept and turning points.'; draw(); return; }
      const f = fns[i], x0 = view.cx - W / 2 / view.ppu, x1 = view.cx + W / 2 / view.ppu, N = 500, xs = [], ys = [];
      for (let k = 0; k <= N; k++) { const x = x0 + (x1 - x0) * k / N; xs.push(x); ys.push(f(x)); }
      const roots = [], ext = [];
      for (let k = 0; k < N; k++) {
        const a = ys[k], b = ys[k + 1];
        if (a === 0) roots.push(xs[k]);
        else if (isFinite(a) && isFinite(b) && a * b < 0) {
          let lo = xs[k], hi = xs[k + 1], flo = a;
          for (let it = 0; it < 45; it++) { const m = (lo + hi) / 2, fm = f(m); if (!isFinite(fm)) break; if (flo * fm <= 0) hi = m; else { lo = m; flo = fm; } }
          const r = (lo + hi) / 2; if (Math.abs(f(r)) < 1e-3) roots.push(r);
        }
      }
      for (let k = 1; k < N; k++) {
        const a = ys[k - 1], b = ys[k], c = ys[k + 1];
        if (![a, b, c].every(isFinite)) continue;
        const isMin = b < a && b <= c, isMax = b > a && b >= c;
        if (isMin || isMax) {
          let lo = xs[k - 1], hi = xs[k + 1];
          for (let it = 0; it < 50; it++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if ((f(m1) < f(m2)) === isMin) hi = m2; else lo = m1; }
          const x = (lo + hi) / 2; ext.push({ x, y: f(x), type: isMin ? 'Minimum' : 'Maximum' });
        }
      }
      const uniq = (arr, key) => arr.filter((v, k) => arr.findIndex((w) => Math.abs(key(w) - key(v)) < 1e-4 * Math.max(1, view.ppu ? 1 / view.ppu : 1)) === k).slice(0, 6);
      const R = uniq(roots, (v) => v), E = uniq(ext, (v) => v.x), y0 = f(0);
      an = { i, roots: R, ext: E, y0 };
      const L = [];
      L.push(isFinite(y0) ? `y-intercept: (0, ${num4(y0)})` : 'y-intercept: none (undefined at x = 0)');
      L.push(R.length ? 'x-intercepts: ' + R.map((x) => `x = ${num4(x)}`).join(', ') : 'x-intercepts: none in view');
      E.forEach((e) => L.push(`${e.type}: (${num4(e.x)}, ${num4(e.y)})`));
      anText = `y${'₁₂₃'[i]} = ${$$('input[data-i]', wrap)[i].value.trim()}\n` + L.join('\n');
      $('#gan', wrap).innerHTML = L.map(esc).join('<br>');
      draw();
    }
    let at = 0; const later = () => { clearTimeout(at); at = setTimeout(analyse, 220); };
    const save = () => { sv.f = $$('input[data-i]', wrap).map((e) => e.value); ls.set('sc_graph', sv); };
    function parse() { fns = $$('input[data-i]', wrap).map((e) => mkFn(e.value)); trace = null; tip.textContent = 'Drag to move · pinch to zoom · tap to trace'; save(); draw(); later(); }
    wrap.oninput = (e) => { if (e.target.dataset.i !== undefined) parse(); };
    wrap.onclick = (e) => {
      const p = e.target.closest('[data-p]');
      if (p) { const ins = $$('input[data-i]', wrap); const slot = ins.find((x) => !x.value.trim()) || ins[0]; slot.value = p.dataset.p; parse(); return; }
      const z = e.target.closest('[data-z]');
      if (z) { if (z.dataset.z === 'reset') { view.cx = 0; view.cy = 0; view.ppu = 40; } else view.ppu = Math.min(4000, Math.max(0.5, view.ppu * (z.dataset.z === 'in' ? 1.4 : 1 / 1.4))); trace = null; save(); draw(); later(); return; }
      if (e.target.closest('#gcp')) SC.copy(anText || 'Graph plotter', 'Analysis copied');
      else if (e.target.closest('#gai')) {
        if (!anText) return SC.toast('Type a function first');
        askAI(`Here is a graph analysis:\n${anText}\n\nExplain what this function looks like, how the roots, intercept and turning points relate to its equation, and how I could find them by hand.`, `**Graph analysis**\n\n${anText.split('\n').join('\n\n')}\n\n_Add your OpenRouter key in AI settings for a full explanation._`);
      }
    };
    /* gestures */
    const ptrs = new Map(); let moved = 0, lastD = 0;
    cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; dragging = true; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; lastD = Math.hypot(a.x - b.x, a.y - b.y); } });
    cv.addEventListener('pointermove', (e) => {
      const p = ptrs.get(e.pointerId); if (!p) return;
      if (ptrs.size === 1) { const dx = e.clientX - p.x, dy = e.clientY - p.y; moved += Math.abs(dx) + Math.abs(dy); view.cx -= dx / view.ppu; view.cy += dy / view.ppu; if (moved > 6) trace = null; }
      else if (ptrs.size === 2) { ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (lastD) view.ppu = Math.min(4000, Math.max(0.5, view.ppu * d / lastD)); lastD = d; moved = 99; trace = null; }
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); redraw();
    });
    const up = (e) => {
      if (!ptrs.has(e.pointerId)) return;
      const single = ptrs.size === 1; ptrs.delete(e.pointerId); lastD = 0;
      if (!ptrs.size) {
        dragging = false;
        if (single && moved < 6) { const r = cv.getBoundingClientRect(); trace = view.cx + (e.clientX - r.left - W / 2) / view.ppu; }
        save(); draw(); later();
      }
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => { e.preventDefault(); const r = cv.getBoundingClientRect(), mx = view.cx + (e.clientX - r.left - W / 2) / view.ppu, my = view.cy - (e.clientY - r.top - H / 2) / view.ppu; view.ppu = Math.min(4000, Math.max(0.5, view.ppu * (e.deltaY < 0 ? 1.15 : 1 / 1.15))); view.cx = mx - (e.clientX - r.left - W / 2) / view.ppu; view.cy = my + (e.clientY - r.top - H / 2) / view.ppu; redraw(); later(); }, { passive: false });
    SC.on(() => { if (SC.cur === 'tool') { size(); draw(); } });
    SC.setShare(() => anText || 'Graph plotter');
    requestAnimationFrame(() => { size(); parse(); });
  };

  /* =====================================================  FRACTIONS  ===================================================== */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; };
  const lcm = (a, b) => a / gcd(a, b) * b;
  const red = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return [n / g, d / g]; };
  const FS = (n, d) => (d === 1 ? String(n) : `${n}/${d}`).replace('-', '−');
  const mixed = (n, d) => { const s = n < 0 ? '−' : '', a = Math.abs(n), w = Math.trunc(a / d), r = a % d; return r === 0 ? s + w : w === 0 ? `${s}${r}/${d}` : `${s}${w} ${r}/${d}`; };
  const fracHtml = (n, d) => (d === 1 ? `<span class="whole">${String(n).replace('-', '−')}</span>` : `<span class="frac"><b>${String(n).replace('-', '−')}</b><b>${d}</b></span>`);
  function parseFrac(w, n, d) {
    w = w.trim(); n = n.trim(); d = d.trim();
    if (!w && !n && !d) return null;
    const W = w === '' ? 0 : Number(w), N = n === '' ? 0 : Number(n), D = d === '' ? 1 : Number(d);
    if (![W, N, D].every(Number.isInteger)) return { err: 'Use whole numbers only (for decimals try the Decimal tab)' };
    if (D === 0) return { err: 'A denominator can’t be 0' };
    const neg = (W < 0) !== (N < 0) !== (D < 0) ? true : false;
    const s = ((W < 0) + (N < 0) + (D < 0)) % 2 ? -1 : 1;
    return { n: s * (Math.abs(W) * Math.abs(D) + Math.abs(N)), d: Math.abs(D), neg };
  }
  SC.types.fractions = (t, wrap) => {
    let mode = 'op', op = '+';
    const grp = (id, label) => `<div class="frg"><span class="lab" style="margin-top:0">${label}</span><div class="frin"><input inputmode="numeric" placeholder="whole" data-f="${id}w" class="fw"><div class="stk"><input inputmode="numeric" placeholder="num" data-f="${id}n"><i></i><input inputmode="numeric" placeholder="den" data-f="${id}d"></div></div></div>`;
    wrap.innerHTML = `<div class="chrow" id="fmode"><button data-m="op" class="on">Calculate</button><button data-m="simp">Simplify</button><button data-m="dec">Decimal → fraction</button></div>
      <div id="fin"></div><div id="fres"></div>
      <div class="acts" id="fact" style="display:none"><button class="chipb" id="fcp">${I('copy')} Copy</button><button class="chipb" id="fai">${I('bot')} Ask AI</button></div>`;
    let out = '', ask = '';
    const inputs = () => {
      $('#fin', wrap).innerHTML = mode === 'op'
        ? `<div class="fpair">${grp('a', 'First')}<div class="ops" id="fops">${['+', '−', '×', '÷'].map((o) => `<button data-o="${o}" class="${o === op ? 'on' : ''}">${o}</button>`).join('')}</div>${grp('b', 'Second')}</div>`
        : mode === 'simp' ? grp('a', 'Fraction') : `<label class="fld"><span class="nm">Decimal number</span><input id="fdec" inputmode="decimal" placeholder="e.g. 0.375"></label>`;
      calc();
    };
    const val = (id) => $$(`[data-f^="${id}"]`, wrap).map((e) => e.value);
    const steps = {
      '+': (a, b) => { const L = lcm(a.d, b.d), x = a.n * (L / a.d), y = b.n * (L / b.d), n = x + y, [rn, rd] = red(n, L); return [`**Add fractions**`, `1. Common denominator: lcm(${a.d}, ${b.d}) = ${L}`, `2. Rewrite: ${FS(a.n, a.d)} = ${FS(x, L)} and ${FS(b.n, b.d)} = ${FS(y, L)}`, `3. Add the numerators: ${FS(x, L).split('/')[0]} + ${y < 0 ? '(' + String(y).replace('-', '−') + ')' : y} = ${String(n).replace('-', '−')} → ${FS(n, L)}`, simpStep(n, L)]; },
      '−': (a, b) => { const L = lcm(a.d, b.d), x = a.n * (L / a.d), y = b.n * (L / b.d), n = x - y, [rn, rd] = red(n, L); return [`**Subtract fractions**`, `1. Common denominator: lcm(${a.d}, ${b.d}) = ${L}`, `2. Rewrite: ${FS(a.n, a.d)} = ${FS(x, L)} and ${FS(b.n, b.d)} = ${FS(y, L)}`, `3. Subtract the numerators: ${String(x).replace('-', '−')} − ${y < 0 ? '(' + String(y).replace('-', '−') + ')' : y} = ${String(n).replace('-', '−')} → ${FS(n, L)}`, simpStep(n, L)]; },
      '×': (a, b) => { const n = a.n * b.n, d = a.d * b.d; return [`**Multiply fractions**`, `1. Multiply the numerators: ${String(a.n).replace('-', '−')} × ${String(b.n).replace('-', '−')} = ${String(n).replace('-', '−')}`, `2. Multiply the denominators: ${a.d} × ${b.d} = ${d}`, `3. Result: ${FS(n, d)}`, simpStep(n, d)]; },
      '÷': (a, b) => { const n = a.n * b.d, d = a.d * b.n; return [`**Divide fractions**`, `1. Keep the first fraction, flip the second (reciprocal): ${FS(a.n, a.d)} × ${FS(b.d * Math.sign(b.n || 1), Math.abs(b.n))}`, `2. Multiply across: ${String(n).replace('-', '−')} ÷ ${d < 0 ? String(d).replace('-', '−') : d}`, `3. Result: ${FS(...red(n, d))}`, simpStep(n, d)]; },
    };
    function simpStep(n, d) { const g = gcd(n, d); return g === 1 ? `4. ${FS(...red(n, d))} is already in its simplest form.` : `4. Simplify: divide top and bottom by their greatest common divisor ${g} → ${FS(...red(n, d))}`; }
    function show(n, d, lines, q) {
      [n, d] = red(n, d);
      const dec = n / d, ok = Number.isFinite(dec);
      $('#fres', wrap).innerHTML = `<div class="stat w fans">${fracHtml(n, d)}<div class="fsub">${d !== 1 && Math.abs(n) > d ? `<span>Mixed number <b>${mixed(n, d)}</b></span>` : ''}<span>Decimal <b>${ok ? String(clean(parseFloat(dec.toFixed(8)))).replace('-', '−') : '—'}</b></span><span>Percent <b>${String(clean(parseFloat((dec * 100).toFixed(6)))).replace('-', '−')} %</b></span></div></div><div class="ab steps0">${SC.md(lines.join('\n'))}</div>`;
      out = `${q} = ${FS(n, d)}` + (d !== 1 ? ` (= ${String(clean(parseFloat(dec.toFixed(8)))).replace('-', '−')})` : '') + '\n' + lines.join('\n').replace(/\*\*/g, '');
      ask = { p: `Explain step by step how to work out ${q}. Show every step clearly, as for a student, and explain why each step is needed.`, l: lines.join('\n') + `\n\n**Answer:** ${FS(n, d)}` };
      $('#fact', wrap).style.display = '';
      SC.setShare(() => out);
    }
    function calc() {
      const R = $('#fres', wrap); $('#fact', wrap).style.display = 'none'; out = ''; ask = null;
      if (mode === 'dec') {
        const s = ($('#fdec', wrap).value || '').trim().replace(/,/g, '.');
        if (!s) return (R.innerHTML = '');
        if (!/^[-−+]?\d*\.?\d+$|^[-−+]?\d+\.$/.test(s)) return (R.innerHTML = '<div class="note">Type a decimal such as 0.375 or 2.5</div>');
        const neg = /^[-−]/.test(s), t = s.replace(/^[-−+]/, ''), [ip, fp = ''] = t.split('.'), k = Math.min(fp.length, 9);
        const n = Number(ip + fp.slice(0, k)), d = 10 ** k;
        const [rn, rd] = red(n, d), g = gcd(n, d), sg = neg ? -1 : 1;
        return show(sg * rn, rd, [`**Decimal to fraction**`, `1. ${s} has ${k} decimal place${k === 1 ? '' : 's'}, so write it over 10${k > 1 ? ['', '', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'][k] : ''} = ${d}: ${FS(sg * n, d)}`, g === 1 ? `2. Already in its simplest form.` : `2. Simplify by dividing top and bottom by ${g}: ${FS(sg * rn, rd)}`], s);
      }
      const a = parseFrac(...val('a')), b = mode === 'op' ? parseFrac(...val('b')) : null;
      if (!a || (mode === 'op' && !b)) return (R.innerHTML = '');
      if (a.err || (b && b.err)) return (R.innerHTML = `<div class="note">${esc(a.err || b.err)}</div>`);
      if (mode === 'simp') { const g = gcd(a.n, a.d); return show(a.n, a.d, [`**Simplify**`, `1. Find the greatest common divisor of ${Math.abs(a.n)} and ${a.d}: ${g}`, g === 1 ? `2. It is 1, so ${FS(a.n, a.d)} is already in its simplest form.` : `2. Divide top and bottom by ${g}: ${FS(a.n, a.d)} → ${FS(...red(a.n, a.d))}`], FS(a.n, a.d)); }
      if (op === '÷' && b.n === 0) return (R.innerHTML = '<div class="note">You can’t divide by zero.</div>');
      const n = { '+': () => 0, '−': () => 0 }; let rn, rd;
      if (op === '+') { const L = lcm(a.d, b.d); rn = a.n * (L / a.d) + b.n * (L / b.d); rd = L; }
      else if (op === '−') { const L = lcm(a.d, b.d); rn = a.n * (L / a.d) - b.n * (L / b.d); rd = L; }
      else if (op === '×') { rn = a.n * b.n; rd = a.d * b.d; } else { rn = a.n * b.d; rd = a.d * b.n; }
      show(rn, rd, steps[op](a, b), `${FS(a.n, a.d)} ${op} ${b.n < 0 ? '(' + FS(b.n, b.d) + ')' : FS(b.n, b.d)}`);
    }
    wrap.oninput = calc;
    wrap.onclick = (e) => {
      const m = e.target.closest('#fmode [data-m]');
      if (m) { mode = m.dataset.m; $$('#fmode button', wrap).forEach((b) => b.classList.toggle('on', b === m)); inputs(); return; }
      const o = e.target.closest('#fops [data-o]');
      if (o) { op = o.dataset.o; $$('#fops button', wrap).forEach((b) => b.classList.toggle('on', b === o)); calc(); return; }
      if (e.target.closest('#fcp')) SC.copy(out, 'Copied');
      else if (e.target.closest('#fai') && ask) askAI(ask.p, ask.l);
    };
    SC.setShare(() => out || 'Fractions');
    inputs();
  };

  /* =====================================================  MATRIX  ===================================================== */
  const mdet = (M) => (M.length === 1 ? M[0][0] : M.length === 2 ? M[0][0] * M[1][1] - M[0][1] * M[1][0] : M[0].reduce((s, v, j) => s + (j % 2 ? -1 : 1) * v * mdet(M.slice(1).map((r) => r.filter((_, c) => c !== j))), 0));
  const minor = (M, i, j) => M.filter((_, r) => r !== i).map((r) => r.filter((_, c) => c !== j));
  const mT = (M) => M[0].map((_, j) => M.map((r) => r[j]));
  const cof = (M) => M.map((r, i) => r.map((_, j) => (M.length === 2 ? [[M[1][1], -M[1][0]], [-M[0][1], M[0][0]]][i][j] : ((i + j) % 2 ? -1 : 1) * mdet(minor(M, i, j)))));
  const mMul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
  const mTxt = (M) => '```\n' + M.map((r) => r.map((v) => num4(v).padStart(8)).join(' ')).join('\n') + '\n```';
  SC.types.matrix = (t, wrap) => {
    let n = ls.get('sc_mx_n', 2), op = ls.get('sc_mx_op', 'mul');
    const data = { A: [], B: [] };
    const OPS = [['add', 'A + B', 2], ['sub', 'A − B', 2], ['mul', 'A × B', 2], ['det', 'det(A)', 1], ['inv', 'A⁻¹', 1], ['tr', 'Aᵀ', 1]];
    wrap.innerHTML = `<div class="chrow" id="msz"><button data-n="2">2 × 2</button><button data-n="3">3 × 3</button></div>
      <div class="chrow scrollx" id="mop">${OPS.map(([k, l]) => `<button data-o="${k}">${l}</button>`).join('')}</div>
      <span class="lab">Matrix A</span><div class="mgrid" id="mA"></div>
      <div id="mBwrap"><span class="lab">Matrix B</span><div class="mgrid" id="mB"></div></div>
      <span class="lab">Result</span><div id="mres"></div>
      <div class="acts" id="mact" style="display:none"><button class="chipb" id="msol"><b>Σ</b> Solution</button><button class="chipb" id="mcp">${I('copy')} Copy</button><button class="chipb" id="mai">${I('bot')} Ask AI</button></div>`;
    const grid = (k) => {
      const D = data[k]; while (D.length < n) D.push([]); D.length = n; D.forEach((r) => { while (r.length < n) r.push(''); r.length = n; });
      const g = $('#m' + k, wrap); g.style.gridTemplateColumns = `repeat(${n},1fr)`;
      g.innerHTML = D.map((r, i) => r.map((v, j) => `<input inputmode="decimal" data-m="${k}" data-r="${i}" data-c="${j}" placeholder="0" value="${esc(v)}">`).join('')).join('');
    };
    const ui = () => {
      $$('#msz button', wrap).forEach((b) => b.classList.toggle('on', +b.dataset.n === n));
      $$('#mop button', wrap).forEach((b) => b.classList.toggle('on', b.dataset.o === op));
      grid('A'); grid('B'); $('#mBwrap', wrap).style.display = OPS.find((o) => o[0] === op)[2] === 2 ? '' : 'none'; calc();
    };
    const read = (k) => { const M = data[k].map((r) => r.map((v) => (v.trim() === '' ? 0 : SC.parseNum(v)))); return M.every((r) => r.every(isFinite)) ? M : null; };
    let text = '', sol = '', q = '';
    const resGrid = (M) => `<div class="mgrid res" style="grid-template-columns:repeat(${M[0].length},1fr)">${M.map((r) => r.map((v) => `<div>${num4(v)}</div>`).join('')).join('')}</div>`;
    function calc() {
      const R = $('#mres', wrap), A = read('A'), B = read('B'); text = sol = ''; $('#mact', wrap).style.display = 'none';
      if (!A || ((op === 'add' || op === 'sub' || op === 'mul') && !B)) return (R.innerHTML = '<div class="note">Numbers only, please.</div>');
      const nm = (M) => '[' + M.map((r) => r.map(num4).join(', ')).join(' ; ') + ']';
      let res = null, scal = null, L = [];
      if (op === 'add' || op === 'sub') { res = A.map((r, i) => r.map((v, j) => (op === 'add' ? v + B[i][j] : v - B[i][j]))); L = [`**Matrix ${op === 'add' ? 'addition' : 'subtraction'}**`, `Work position by position: each entry of the answer is A ${op === 'add' ? '+' : '−'} B in the same place.`, mTxt(res)]; q = `A ${op === 'add' ? '+' : '−'} B`; }
      else if (op === 'mul') { res = mMul(A, B); L = [`**Matrix multiplication**`, `Entry (row i, column j) = row i of A · column j of B.`, `Example, top-left entry: ${A[0].map((v, k) => `(${num4(v)} × ${num4(B[k][0])})`).join(' + ')} = ${num4(res[0][0])}`, mTxt(res)]; q = 'A × B'; }
      else if (op === 'tr') { res = mT(A); L = [`**Transpose**`, `Rows become columns: entry (i, j) moves to (j, i).`, mTxt(res)]; q = 'Aᵀ'; }
      else if (op === 'det') {
        scal = mdet(A); q = 'det(A)';
        L = n === 2 ? [`**Determinant (2 × 2)**`, `det = ad − bc = (${num4(A[0][0])})(${num4(A[1][1])}) − (${num4(A[0][1])})(${num4(A[1][0])}) = ${num4(scal)}`]
          : [`**Determinant (3 × 3)** — expand along the first row`, `det = a(ei − fh) − b(di − fg) + c(dh − eg)`, `= ${num4(A[0][0])}·(${num4(A[1][1] * A[2][2] - A[1][2] * A[2][1])}) − ${num4(A[0][1])}·(${num4(A[1][0] * A[2][2] - A[1][2] * A[2][0])}) + ${num4(A[0][2])}·(${num4(A[1][0] * A[2][1] - A[1][1] * A[2][0])})`, `= ${num4(scal)}`];
        L.push(scal === 0 ? '\nThe determinant is 0, so the matrix has no inverse (it is singular).' : '');
      } else {
        const d = mdet(A); q = 'A⁻¹';
        if (Math.abs(d) < 1e-12) { R.innerHTML = '<div class="note">No inverse: the determinant is 0.</div>'; text = 'det(A) = 0, so A has no inverse.'; return; }
        const adj = mT(cof(A)); res = adj.map((r) => r.map((v) => v / d));
        L = [`**Inverse**`, `1. det(A) = ${num4(d)}`, `2. Cofactor matrix, then transpose (the adjugate):`, mTxt(adj), `3. Divide every entry by det(A) = ${num4(d)}:`, mTxt(res)];
      }
      R.innerHTML = scal !== null ? `<div class="stat w big"><b>${num4(scal)}</b><small>${q}</small></div>` : resGrid(res);
      text = `${q} =\n` + (scal !== null ? num4(scal) : res.map((r) => r.map(num4).join('  ')).join('\n'));
      sol = L.join('\n'); $('#mact', wrap).style.display = '';
      SC.setShare(() => 'A = ' + nm(A) + (OPS.find((o) => o[0] === op)[2] === 2 ? '\nB = ' + nm(B) : '') + '\n' + text);
    }
    wrap.oninput = (e) => { const el = e.target; if (el.dataset.m) { data[el.dataset.m][+el.dataset.r][+el.dataset.c] = el.value; calc(); } };
    wrap.onclick = (e) => {
      const s = e.target.closest('#msz [data-n]'); if (s) { n = +s.dataset.n; ls.set('sc_mx_n', n); ui(); return; }
      const o = e.target.closest('#mop [data-o]'); if (o) { op = o.dataset.o; ls.set('sc_mx_op', op); ui(); return; }
      if (e.target.closest('#msol')) SC.sheet('Solution', `<div class="steps ab">${SC.md(sol)}</div><div class="acts" style="padding:0 24px"><button class="pill" id="cps">Copy solution</button></div>`, (box) => { $('#cps', box).onclick = () => SC.copy(SC.plain(sol).replace(/```/g, ''), 'Solution copied'); });
      else if (e.target.closest('#mcp')) SC.copy(text, 'Result copied');
      else if (e.target.closest('#mai')) askAI(`Explain step by step how to work out ${q} for these ${n}×${n} matrices:\nA = ${JSON.stringify(read('A'))}${OPS.find((x) => x[0] === op)[2] === 2 ? '\nB = ' + JSON.stringify(read('B')) : ''}\nShow each step and the final answer.`, sol);
    };
    SC.setShare(() => 'Matrix');
    ui();
  };
})();
