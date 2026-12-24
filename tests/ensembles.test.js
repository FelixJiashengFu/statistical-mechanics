const assert = require('node:assert/strict');
const { test } = require('node:test');
const Solids = require('../topics/microstates-entropy/model.js');
const Canonical = require('../topics/canonical-ensemble/model.js');
const { HardDiscs, characteristicSpeeds, speedDensity2D, speedDensity3D, fractionAbove } = require('../topics/maxwell-boltzmann/model.js');
const { integrate, constants } = require('../assets/numerics.js');

const near = (actual, expected, tolerance) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} vs ${expected} ± ${tolerance}`);

test('multiplicity counts microstates: brute-force enumeration for three oscillators', () => {
  let count = 0;
  for (let a = 0; a <= 7; a++) for (let b = 0; a + b <= 7; b++) count++;
  near(Math.exp(Solids.logMultiplicity(3, 7)), count, 1e-9);
});

test('energy-sharing distribution is normalized and matches its closed-form moments', () => {
  for (const [a, b, q] of [[3, 3, 6], [300, 200, 100], [50, 500, 900]]) {
    const rows = Solids.distribution(a, b, q);
    const { mean, variance } = Solids.moments(a, b, q);
    near(rows.reduce((s, r) => s + r.probability, 0), 1, 1e-10);
    const average = rows.reduce((s, r) => s + r.qA * r.probability, 0);
    near(average, mean, 1e-8 * q);
    near(rows.reduce((s, r) => s + (r.qA - average) ** 2 * r.probability, 0), variance, 1e-7 * variance);
  }
});

test('temperatures agree at the most probable split and approach the large-N limit', () => {
  near(Solids.temperature(3000, 6000), Solids.temperature(1000, 2000), 2e-3);
  near(Solids.temperature(1e5, 2e5) / Solids.temperatureLimit(1e5, 2e5), 1, 1e-4);
});

test('random quantum exchange conserves energy and samples the exact mean and variance', () => {
  const system = new Solids.Exchange({ sizeA: 20, sizeB: 30, quanta: 100, seed: 11 });
  system.advance(200000);
  let sum = 0;
  let square = 0;
  const samples = 6000;
  for (let i = 0; i < samples; i++) {
    const qA = system.advance(500);
    sum += qA;
    square += qA * qA;
  }
  assert.equal(system.levels.reduce((s, v) => s + v, 0), 100);
  assert.equal(system.levels.slice(0, 20).reduce((s, v) => s + v, 0), system.qA);
  const { mean, variance } = Solids.moments(20, 30, 100);
  near(sum / samples, mean, 0.6);
  near((square / samples - (sum / samples) ** 2) / variance, 1, 0.1);
});

test('canonical averages match closed forms and thermodynamic identities', () => {
  for (const t of [0.2, 0.5, 1, 3, 20]) {
    const two = Canonical.solve('twoLevel', t, { degeneracy: 3 });
    near(two.energy, 3 / (Math.exp(1 / t) + 3), 1e-12);
    const oscillator = Canonical.solve('oscillator', t);
    near(oscillator.energy, 1 / Math.expm1(1 / t), 1e-10 * Math.max(1, t));
    for (const kind of ['twoLevel', 'threeLevel', 'oscillator', 'rotor']) {
      const step = 1e-4 * t;
      const [low, mid, high] = [t - step, t, t + step].map(value => Canonical.solve(kind, value));
      // C = dU/dT equals the energy variance over t², and S = −dF/dT.
      near((high.energy - low.energy) / (2 * step), mid.heatCapacity, 1e-6 * Math.max(1, mid.heatCapacity));
      near(-(high.freeEnergy - low.freeEnergy) / (2 * step), mid.entropy, 1e-6 * Math.max(1, mid.entropy));
    }
  }
  near(Canonical.solve('rotor', 200).heatCapacity, 1, 1e-4);
});

test('Schottky peak, NMR polarization and negative temperature', () => {
  let best = { t: 0, c: 0 };
  for (let t = 0.3; t < 0.6; t += 1e-4) {
    const c = Canonical.solve('twoLevel', t).heatCapacity;
    if (c > best.c) best = { t, c };
  }
  near(best.t, 0.4168, 2e-4);
  near(best.c, 0.4392, 1e-4);
  const { populations } = Canonical.solve('twoLevel', constants.k * 298.15 / (constants.h * 600e6));
  near((populations[0] - populations[1]) * 1e5, 4.829, 2e-3);
  const inverted = Canonical.solve('twoLevel', -1);
  assert.ok(inverted.populations[1] > inverted.populations[0]);
  near(inverted.entropy, Canonical.solve('twoLevel', 1).entropy, 1e-12);
});

test('hard discs conserve energy, never overlap and relax to the Maxwell-Boltzmann kurtosis', () => {
  const gas = new HardDiscs({ count: 100, radius: 0.014, seed: 3 });
  near(gas.kurtosis, 1, 1e-12);
  const energy = gas.energy;
  gas.advance(4);
  gas.resetPressure();
  let kurtosis = 0;
  const samples = 400;
  for (let i = 0; i < samples; i++) {
    gas.advance(0.1);
    kurtosis += gas.kurtosis / samples;
  }
  near(gas.energy, energy, 1e-9);
  for (let i = 0; i < gas.count; i++) {
    assert.ok(gas.x[i] > gas.radius - 1e-9 && gas.x[i] < 1 - gas.radius + 1e-9);
    for (let j = 0; j < i; j++) {
      assert.ok(Math.hypot(gas.x[i] - gas.x[j], gas.y[i] - gas.y[j]) > 2 * gas.radius - 1e-9);
    }
  }
  // Sixty independent runs of this length average 1.982 ± 0.003 with a spread of 0.022 per run: allow 4σ.
  near(kurtosis, 2 * gas.count / (gas.count + 1), 0.09);
  const eta = gas.count * Math.PI * gas.radius ** 2 / (1 - 2 * gas.radius) ** 2;
  near(gas.compressibility / ((1 + eta * eta / 8) / (1 - eta) ** 2), 1, 0.05);
});

test('speed distributions are normalized and give the textbook nitrogen speeds', () => {
  near(integrate(v => speedDensity2D(v, 0.5), 0, 12), 1, 1e-12);
  near(integrate(v => speedDensity3D(v, 28.0134, 298.15), 0, 6000, 200), 1, 1e-10);
  const { mostProbable, mean, rms } = characteristicSpeeds(28.0134, 298.15);
  near(mostProbable, 420.7, 0.1);
  near(mean, 474.7, 0.1);
  near(rms, 515.2, 0.1);
  near(fractionAbove(0, 28.0134, 298.15), 1, 1e-10);
  near(fractionAbove(1000, 28.0134, 298.15), integrate(v => speedDensity3D(v, 28.0134, 298.15), 1000, 6000, 200), 1e-9);
});
