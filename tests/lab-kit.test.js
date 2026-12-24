const assert = require('node:assert/strict');
const { test } = require('node:test');
const { format, formatPower, linearTicks, logTicks } = require('../assets/lab-kit.js');

test('numbers keep their significant figures and use typographic minus and exponents', () => {
  assert.equal(format(191.6049, 5), '191.60');
  assert.equal(format(-0.31257), '−0.3126');
  assert.equal(format(4.829e-5, 3), '4.83 × 10⁻⁵');
  assert.equal(format(0), '0');
  assert.equal(format(NaN), '—');
  assert.equal(formatPower(-374.904), '1.2 × 10⁻³⁷⁵');
  assert.equal(formatPower(-1), '0.10');
});

test('axis ticks are round, in range and uniquely labelled', () => {
  for (const [low, high] of [[0, 1], [-200, 60], [0, 27.5], [-2.05, -0.55], [1.5, 3.5], [0, 0.009]]) {
    const { ticks, label } = linearTicks(low, high, 5);
    assert.ok(ticks.length >= 2 && ticks.length <= 11, `${low}…${high}: ${ticks}`);
    assert.ok(ticks.every(tick => tick >= low - 1e-9 && tick <= high + 1e-9));
    assert.equal(new Set(ticks.map(label)).size, ticks.length);
  }
  const decades = logTicks(0.01, 100, 8);
  assert.deepEqual(decades.ticks.map(decades.label), ['0.01', '0.1', '1', '10', '100']);
});
