// Run: node scripts/solver.test.js  (also covers programmer-mode maths)
const S = require('../www/js/solver.js');
const E = require('../www/js/engine.js');
let fail = 0;
const eq = (name, got, want) => { const ok = String(got) === String(want); if (!ok) { fail++; console.log('FAIL', name, '→', got, '≠', want); } };
const ans = (q) => { const r = S.solve(q); return r ? r.text.split('**Answer:**')[1].trim().split('\n')[0] : null; };

eq('quadratic', ans('x^2 - 5x + 6 = 0'), 'x = 3 or x = 2');
eq('quadratic unicode', ans('2x² + 3x − 2 = 0'), 'x = 0.5 or x = −2');
eq('double root', ans('x^2 - 6x + 9 = 0'), 'x = 3 (double root)');
eq('complex', /no real roots/.test(ans('x^2 + 4x + 5 = 0')), true);
eq('linear', ans('2x + 3 = 11'), 'x = 4');
eq('linear both sides', ans('3x - 7 = 2x + 5'), 'x = 12');
eq('system 2x2', ans('x + y = 5; 2x - y = 1'), 'x = 2, y = 3');
eq('system 3x3', ans('x+y+z=6, 2x-y+z=3, x+2y-z=2'), 'x = 1, y = 2, z = 3');
eq('circle area', ans('area of a circle with radius 5'), 'Area = 78.53981634');
eq('rect perimeter', ans('perimeter of a rectangle length 8 cm width 3 cm'), 'Perimeter = 22 cm');
eq('triangle heron', ans('triangle sides 3 4 5'), 'Area (Heron) = 6');
eq('sphere volume', ans('volume of a sphere radius 3'), 'Volume = 113.0973355');
eq('hypotenuse', ans('right triangle legs 3 and 4 find hypotenuse'), 'Hypotenuse = 5');
eq('percent of', ans('20% of 150'), '30');
eq('discount', ans('discount 500 by 20%'), '400 (you save 100)');
eq('pct change', ans('percentage change from 80 to 100'), '25% increase');
eq('force', ans('force mass 5 acceleration 2'), '10 N');
eq('arithmetic', ans('calculate 2+3*4'), '14');
eq('not solvable → AI', S.solve('Explain photosynthesis'), null);

// programmer mode
eq('hex AND', E.toBase(E.progEval('FF AND 0F', 16), 16), 'F');
eq('bin OR', E.toBase(E.progEval('1010 OR 0101', 2), 2), '1111');
eq('dec math', E.progEval('12+3×2', 10), 18n);
eq('shift', E.toBase(E.progEval('5 << 2', 10), 10), '20');
eq('convert', E.convertExpr('FF+1', 16, 10), '255+1');
eq('NOT', E.toBase(E.progEval('NOT 0', 16), 16), 'FFFFFFFFFFFFFFFF');
console.log(fail ? fail + ' FAILED' : 'solver + programmer tests passed');
process.exit(fail ? 1 : 0);
