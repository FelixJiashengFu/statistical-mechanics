const assert = require('node:assert/strict');
const { test } = require('node:test');
const { Lattice, Experiment, criticalTemperature, correlatedError, onsager, logPartition, finiteLattice } = require('../topics/ising-model/model.js');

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

function enumerate(side, temperature) {
  const count = side * side;
  let Z = 0;
  let first = 0;
  let second = 0;
  for (let state = 0; state < 2 ** count; state++) {
    let energy = 0;
    for (let row = 0; row < side; row++) {
      for (let column = 0; column < side; column++) {
        const here = state >> (row * side + column) & 1;
        energy -= here === (state >> (row * side + (column + 1) % side) & 1) ? 1 : -1;
        energy -= here === (state >> (((row + 1) % side) * side + column) & 1) ? 1 : -1;
      }
    }
    const weight = Math.exp(-(energy + 2 * count) / temperature);
    Z += weight;
    first += weight * energy;
    second += weight * energy * energy;
  }
  const mean = first / Z;
  return {
    energy: mean / count,
    heatCapacity: (second / Z - mean * mean) / temperature ** 2 / count,
    logZ: Math.log(Z) + 2 * count / temperature,
  };
}

test('Kaufman finite-lattice results match full enumeration of the 4 × 4 lattice', () => {
  for (const temperature of [1.5, 2.27, 3.5]) {
    const exact = enumerate(4, temperature);
    const { energy, heatCapacity } = finiteLattice(4, temperature);
    assert.ok(Math.abs(logPartition(4, 1 / temperature) - exact.logZ) < 1e-10);
    assert.ok(Math.abs(energy - exact.energy) < 1e-6);
    assert.ok(Math.abs(heatCapacity - exact.heatCapacity) < 1e-6);
  }
});

test('Onsager solution: large lattices converge to it and its derivative is the heat capacity', () => {
  for (const temperature of [1.8, 3]) {
    const exact = onsager(temperature);
    const finite = finiteLattice(64, temperature);
    assert.ok(Math.abs(finite.energy - exact.energy) < 1e-5);
    assert.ok(Math.abs(finite.heatCapacity - exact.heatCapacity) < 1e-4);
    const slope = (onsager(temperature + 1e-4).energy - onsager(temperature - 1e-4).energy) / 2e-4;
    assert.ok(Math.abs(slope - exact.heatCapacity) < 1e-6);
  }
  assert.ok(Math.abs(onsager(criticalTemperature).energy + Math.SQRT2) < 1e-12);
  assert.ok(Math.abs(onsager(2).magnetization - 0.911319) < 1e-6);
  assert.equal(onsager(2.5).magnetization, 0);
});

for (const algorithm of ['metropolis', 'wolff']) {
  test(`${algorithm} sampling agrees with the exact finite lattice within its error bars`, () => {
    for (const temperature of [1.8, criticalTemperature, 3]) {
      const experiment = new Experiment({ side: 16, temperature, seed: 99, initial: 'random', algorithm });
      experiment.advance(3400);
      const exact = finiteLattice(16, temperature);
      const { energy, heatCapacity } = experiment.errors;
      assert.ok(Math.abs(experiment.meanEnergy - exact.energy) < 4 * energy, `energy at ${temperature}`);
      assert.ok(Math.abs(experiment.heatCapacity - exact.heatCapacity) < 4 * heatCapacity, `heat capacity at ${temperature}`);
      assert.deepEqual(recompute(experiment.lattice), { energy: experiment.lattice.energy, magnetization: experiment.lattice.magnetization });
    }
  });
}

test('cluster updates shorten the critical autocorrelation time', () => {
  const times = ['metropolis', 'wolff'].map(algorithm => {
    const experiment = new Experiment({ side: 32, temperature: 2.27, seed: 2026, initial: 'random', algorithm });
    experiment.advance(3400);
    return experiment.errors.magnetizationTime;
  });
  assert.ok(times[0] > 5 * times[1], times.join(' vs '));
});

test('autocorrelation estimate recovers a known AR(1) process', () => {
  // x' = φx + noise has τ = ½(1 + φ)/(1 − φ).
  const phi = 0.8;
  let state = 0;
  let seed = 1;
  const noise = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647 - 0.5; };
  const series = Array.from({ length: 40000 }, () => (state = phi * state + noise()));
  const { time } = correlatedError(series);
  assert.ok(Math.abs(time - 4.5) < 0.6, String(time));
});
