const assert = require('node:assert/strict');
const { test } = require('node:test');
const Molecules = require('../assets/molecules.js');
const Reference = require('../assets/molecule-reference.js');
const { constants } = require('../assets/numerics.js');

const near = (actual, expected, tolerance, label = '') =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label} ${actual} vs ${expected} ± ${tolerance}`);

test('Sackur-Tetrode entropies and electronic terms match NASA reference values', () => {
  for (const key of ['He', 'Ne', 'Ar', 'H', 'N', 'O', 'I']) {
    for (const [T, cp, entropy] of Reference.thermo[key]) {
      const state = Molecules.thermo(key, T);
      near(state.entropy, entropy, 0.012, `${key} S(${T})`);
      near(state.cp, cp, 0.02, `${key} Cp(${T})`);
    }
  }
});

test('rigid-rotor harmonic-oscillator entropies are within the documented error at 298.15 K', () => {
  for (const key of ['H2', 'HD', 'D2', 'N2', 'O2', 'CO', 'HCl', 'Cl2', 'HI', 'I2']) {
    const [T, cp, entropy] = Reference.thermo[key][0];
    const state = Molecules.thermo(key, T);
    // The neglected anharmonic and centrifugal terms always add entropy.
    assert.ok(state.entropy < entropy && entropy - state.entropy < 0.2, key);
    near(state.cp, cp, 0.18, `${key} Cp`);
  }
});

test('contributions add up and obey S = R(ln q + U/RT)', () => {
  const { parts, entropy } = Molecules.thermo('CO', 700, 2e5);
  const sum = Object.values(parts).reduce((total, part) => total + part.s, 0);
  near(entropy, constants.R * sum, 1e-10);
  // Raising the pressure by e lowers S by R.
  near(Molecules.thermo('CO', 700, 2e5 * Math.E).entropy, entropy - constants.R, 1e-9);
});

test('heat capacity is the temperature derivative of the enthalpy', () => {
  for (const key of ['H2', 'O2', 'I', 'I2']) {
    for (const T of [60, 300, 1500]) {
      const step = 0.01;
      const slope = (Molecules.thermo(key, T + step).enthalpy - Molecules.thermo(key, T - step).enthalpy) / (2 * step);
      near(slope, Molecules.thermo(key, T).cp, 1e-5, key);
    }
  }
});

test('spin isomers of hydrogen: 1:3 at high temperature, pure para when cold', () => {
  near(Molecules.spinIsomers('H2', 298.15).evenFraction, 0.2507, 2e-4);
  assert.ok(Molecules.spinIsomers('H2', 20).evenFraction > 0.998);
  near(Molecules.spinIsomers('H2', 77).evenFraction, 0.51, 0.01);
  near(Molecules.spinIsomers('D2', 1000).evenFraction, 2 / 3, 1e-6);
  for (const kind of ['even', 'odd', 'equilibrium', 'frozen']) near(Molecules.spinIsomers('H2', 1500)[kind], 1, 0.01);
});

test('equilibrium constants from spectroscopy reproduce NASA values', () => {
  const tolerance = { iodine: 0.07, hydrogen: 0.04, oxygen: 0.02, nitrogen: 0.1, hydrogenIodide: 0.04, exchange: 0.001 };
  for (const [name, rows] of Object.entries(Reference.log10K)) {
    for (const [T, expected] of rows) near(Molecules.equilibrium(name, T).lnK / Math.LN10, expected, tolerance[name], `${name} ${T}`);
  }
});

test('van ’t Hoff slope, Gibbs identity and the isotope-exchange limit', () => {
  for (const name of Object.keys(Molecules.reactions)) {
    const T = 900;
    const step = 0.05;
    const slope = (Molecules.equilibrium(name, T + step).lnK - Molecules.equilibrium(name, T - step).lnK) / (2 * step);
    const { enthalpy, entropy, gibbs } = Molecules.equilibrium(name, T);
    near(slope * constants.R * T * T / enthalpy, 1, 1e-6, name);
    near(enthalpy - T * entropy, gibbs, 1e-6 * Math.abs(gibbs), name);
  }
  near(Molecules.equilibrium('exchange', 3000).K, 4, 0.02);
});

test('degree of dissociation satisfies the equilibrium expression and Le Chatelier', () => {
  for (const pressure of [1e3, 1e5, 1e6]) {
    const alpha = Molecules.dissociation('iodine', 1200, pressure);
    near(4 * alpha ** 2 / (1 - alpha ** 2) * pressure / 1e5 / Molecules.equilibrium('iodine', 1200).K, 1, 1e-10);
  }
  assert.ok(Molecules.dissociation('iodine', 1200, 1e3) > Molecules.dissociation('iodine', 1200, 1e5));
  assert.throws(() => Molecules.dissociation('exchange', 300), RangeError);
  assert.throws(() => Molecules.thermo('Xx', 300), RangeError);
});
