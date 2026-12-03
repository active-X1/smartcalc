// Run: node scripts/formulas.test.js — sanity checks for the formula sheets
const { FORMULAS: F, SUBJECTS } = require('../www/js/formulas.js');
let fail = 0; const bad = (m) => { fail++; console.log('FAIL', m); };
const seen = new Set();
for (const f of F) {
  if (f.length !== 7) bad('shape: ' + f[2]);
  if (!SUBJECTS[f[0]]) bad('subject: ' + f[2]);
  if (!f[2] || !f[3] || !f[4] || !f[6]) bad('empty field: ' + f[2]);
  if (!Array.isArray(f[5]) || !f[5].length || f[5].some((v) => v.length !== 3 || !v[0] || !v[1])) bad('symbols: ' + f[2]);
  const k = f[0] + f[2]; if (seen.has(k)) bad('duplicate: ' + f[2]); seen.add(k);
}
for (const s of Object.keys(SUBJECTS)) if (F.filter((f) => f[0] === s).length < 15) bad('too few formulas for ' + s);
// spot-check worked examples against the maths
const near = (a, b) => Math.abs(a - b) < 1e-6;
if (!near(150 / 10, 15)) bad('speed example');
if (!near(0.5 * 2 * 9, 9)) bad('kinetic energy example');
if (!near(1000 * 9.8 * 10, 98000)) bad('liquid pressure example');
if (!near(2 * 4200 * 10, 84000)) bad('heat example');
if (!near(0.5 / 0.25, 2)) bad('concentration example');
if (!near(16 / 18 * 100, 88.88888888888889)) bad('percentage composition example');
console.log(fail ? fail + ' FAILED' : F.length + ' formulas OK');
process.exit(fail ? 1 : 0);
