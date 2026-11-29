const E = require('../www/js/engine.js');
let fail = 0;
const t = (src, want, o) => {
  let got;
  try { got = E.format(E.evaluate(src, o)); } catch (e) { got = 'ERR'; }
  const ok = got === String(want);
  if (!ok) fail++;
  console.log((ok ? 'ok  ' : 'FAIL') + ' ' + src + ' => ' + got + (ok ? '' : ' (want ' + want + ')'));
};
t('2+3×4', 14); t('sin(30)', 0.5); t('sin(180)', 0); t('cos(60)', 0.5); t('tan(45)', 1);
t('tan(90)', 'ERR'); t('asin(1)', 90); t('sin(π/2)', 1, { deg: false });
t('√(16)', 4); t('√9+1', 4); t('∛(27)', 3); t('2^3^2', 512); t('−2^2', -4); t('2^−1', 0.5);
t('10%', 0.1); t('200+10%', 220); t('5!', 120); t('0!', 1); t('log(1000)', 3); t('ln(e)', 1);
t('log2(8)', 3); t('(2+3', 5); t('2(3+4)', 14); t('2π', '6.28318530718'); t('7mod3', 1);
t('e^(1)', '2.71828182846'); t('1÷0', 'ERR'); t('5+', 'ERR'); t('2)', 'ERR'); t('abs(−5)', 5);
t('0.1+0.2', 0.3); t('Ans×2', 14, { ans: 7 }); t('10^(2)', 100); t('1/(4)', 0.25);
t('99999999999999999', '1E+17'); t('0.0000001', '1E-7'); t('1E+17+1', '1E+17');
t('sinh(0)+cosh(0)', 1); t('3sin(30)', 1.5); t('sin(30)^2', 0.25);
console.log(fail ? fail + ' FAILED' : 'all passed');
process.exit(fail ? 1 : 0);
