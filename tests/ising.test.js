const assert = require('node:assert/strict');
const { test } = require('node:test');
const { Lattice, Experiment, criticalTemperature } = require('../topics/ising-model/model.js');

const config = { side: 12, temperature: 2.27, seed: 2026, initial: 'random' };

function recompute(lattice) {
  const { side, spins } = lattice;
  let energy = 0;
  let magnetization = 0;
  for (let row = 0; row < side; row++) {
    for (let column = 0; column < side; column++) {
      const spin = spins[row * side + column];
      energy -= spin * (spins[row * side + (column + 1) % side] +
        spins[((row + 1) % side) * side + column]);
      magnetization += spin;
    }
  }
  return { energy, magnetization };
}

test('aligned periodic lattice has two bonds per spin and stays aligned at very low temperature', () => {
  const lattice = new Lattice({ ...config, temperature: 0.01, initial: 'aligned' });
  assert.equal(lattice.energy, -2 * lattice.count);
  assert.equal(lattice.magnetization, lattice.count);
  lattice.sweep();
  assert.equal(lattice.energy, -2 * lattice.count);
  assert.equal(lattice.magnetization, lattice.count);
});

test('incremental energy and magnetization agree with full periodic recomputation', () => {
  for (const side of [3, 12, 64]) {
    const lattice = new Lattice({ ...config, side });
    for (let sweep = 0; sweep < 30; sweep++) {
      assert.deepEqual(recompute(lattice), { energy: lattice.energy, magnetization: lattice.magnetization });
      lattice.sweep();
    }
  }
});

test('sampling skips warmup, stops at its cap, and is independent of batching', () => {
  const params = { warmup: 10, interval: 5, limit: 4 };
  const one = new Experiment(config, params);
  const two = new Experiment(config, params);
  one.advance(14);
  assert.equal(one.samples.length, 0);
  assert.equal(one.heatCapacity, null);
  one.advance(1);
  assert.equal(one.samples.length, 1);
  assert.equal(one.heatCapacity, null);
  one.advance(100);
  while (!two.complete) two.advance(1);
  assert.deepEqual(one.samples.map(sample => sample.sweep), [15, 20, 25, 30]);
  assert.equal(one.lattice.sweeps, 30);
  assert.deepEqual(one.lattice.spins, two.lattice.spins);
  assert.equal(one.csv(), two.csv());

  const energies = one.samples.map(sample => sample.energyPerSpin);
  const mean = energies.reduce((sum, energy) => sum + energy, 0) / energies.length;
  const variance = energies.reduce((sum, energy) => sum + (energy - mean) ** 2, 0) / energies.length;
  assert.ok(Math.abs(one.heatCapacity - config.side ** 2 * variance / config.temperature ** 2) < 1e-12);
  assert.match(one.csv(), /\n12,2\.27,2026,random,10,5,15,/);
});

test('model rejects nonsensical configurations and exposes the exact critical temperature', () => {
  for (const invalid of [{ side: 2 }, { temperature: 0 }, { seed: -1 }, { initial: 'unknown' }]) {
    assert.throws(() => new Lattice({ ...config, ...invalid }), RangeError);
  }
  assert.ok(Math.abs(criticalTemperature - 2.269185314213022) < 1e-12);
});

test('invalid sampling schedules and sweep counts fail immediately', () => {
  for (const schedule of [{ warmup: -1 }, { interval: 0 }, { limit: Infinity }]) {
    assert.throws(() => new Experiment(config, schedule), RangeError);
  }
  const experiment = new Experiment(config);
  assert.throws(() => experiment.advance(Infinity), RangeError);
  assert.equal(experiment.lattice.sweeps, 0);
});
