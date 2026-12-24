const assert = require('node:assert/strict');
const { test } = require('node:test');
const { constants, logGamma, logBinomial, integrate, bisect, logSumExp, makeRandom } = require('../assets/numerics.js');

const close = (actual, expected, relative) =>
  assert.ok(Math.abs(actual - expected) <= relative * Math.max(1, Math.abs(expected)), `${actual} vs ${expected}`);

test('derived constants follow from the exact SI values', () => {
  close(constants.R, 8.31446261815324, 1e-14);
  close(constants.cm1ToKelvin, 1.438776877, 1e-9);
  close(constants.eVToKelvin, 11604.51812, 1e-9);
});

test('logGamma reproduces factorials, the half-integer value and Stirling at large argument', () => {
  close(Math.exp(logGamma(11)), 3628800, 1e-12);
  close(logGamma(0.5), Math.log(Math.PI) / 2, 1e-14);
  close(logBinomial(52, 5), Math.log(2598960), 1e-13);
  const n = 1e6;
  close(logGamma(n + 1), n * Math.log(n) - n + 0.5 * Math.log(2 * Math.PI * n) + 1 / (12 * n), 1e-13);
  assert.throws(() => logGamma(0), RangeError);
});

test('quadrature, root finding and log-sum-exp are accurate and guard their inputs', () => {
  close(integrate(x => Math.exp(-x * x), 0, 8, 32), Math.sqrt(Math.PI) / 2, 1e-14);
  close(bisect(x => x * x - 2, 0, 2), Math.SQRT2, 1e-12);
  assert.throws(() => bisect(x => x * x + 1, 0, 1), RangeError);
  close(logSumExp([1000, 1000]), 1000 + Math.LN2, 1e-15);
});

test('seeded generator is reproducible with unit-variance normals', () => {
  const [a, b] = [makeRandom(7), makeRandom(7)];
  for (let i = 0; i < 20; i++) assert.equal(a(), b());
  const values = Array.from({ length: 40000 }, () => a.normal());
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  const variance = values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length;
  assert.ok(Math.abs(mean) < 0.02);
  assert.ok(Math.abs(variance - 1) < 0.03);
});
