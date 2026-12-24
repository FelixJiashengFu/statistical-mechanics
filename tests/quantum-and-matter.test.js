const assert = require('node:assert/strict');
const { test } = require('node:test');
const Quantum = require('../topics/quantum-gases/model.js');
const Solids = require('../topics/heat-capacity-of-solids/model.js');
const Real = require('../topics/real-gases/model.js');
const { constants, integrate } = require('../assets/numerics.js');

const near = (actual, expected, tolerance, label = '') =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label} ${actual} vs ${expected} ± ${tolerance}`);

test('Bose and Fermi functions match 20-digit polylogarithm values', () => {
  // mpmath: polylog(s, e^{-a}) and −polylog(s, −e^{η})
  for (const [s, a, value] of [[0.5, 0.001, 54.58976552865066], [1.5, 0.1, 1.6363774078085014], [1.5, 0.9, 0.48281118311410953], [2.5, 1.1, 0.3553013601617671]]) {
    near(Quantum.boseFunction(s, a) / value, 1, 1e-11);
  }
  for (const [s, eta, value] of [[0.5, -3, 0.04810263533220408], [1.5, 0, 0.765147024625408], [2.5, 5, 20.91446740276263]]) {
    near(Quantum.fermiFunction(s, eta) / value, 1, 1e-12);
  }
});

test('Bose gas: continuous cusp at Tc, condensate fraction and classical limit', () => {
  near(Quantum.bose(1).cv, 1.92567, 1e-5);
  near(Quantum.bose(1.00001).cv, Quantum.bose(1).cv, 1e-4);
  near(Quantum.bose(0.5).condensed, 1 - 0.5 ** 1.5, 1e-15);
  near(Quantum.bose(200).cv, 1.5, 1e-3);
  assert.ok(Quantum.bose(2).mu < 0);
  for (const t of [1.3, 3]) near((Quantum.bose(t + 1e-4).energy - Quantum.bose(t - 1e-4).energy) / 2e-4, Quantum.bose(t).cv, 1e-6);
});

test('Fermi gas: Sommerfeld limits, sign change of the chemical potential and classical limit', () => {
  const cold = Quantum.fermi(0.02);
  near(cold.mu, 1 - Math.PI ** 2 / 12 * 0.02 ** 2, 1e-6);
  near(cold.cv, Math.PI ** 2 / 2 * 0.02, 2e-4);
  near(Quantum.fermi(0.005).energy, 0.6, 2e-4);
  assert.ok(Quantum.fermi(0.98).mu > 0 && Quantum.fermi(0.99).mu < 0);
  near(Quantum.fermi(100).cv, 1.5, 1e-3);
  for (const t of [0.1, 0.7]) near((Quantum.fermi(t + 1e-4).energy - Quantum.fermi(t - 1e-4).energy) / 2e-4, Quantum.fermi(t).cv, 1e-6);
});

test('copper Fermi temperature, helium-4 condensation temperature and room-temperature nitrogen', () => {
  near(Quantum.fermiTemperature(8.49e28, 9.1093837e-31), 8.17e4, 200);
  near(Quantum.condensationTemperature(145 / (4.002602 * constants.u), 4.002602 * constants.u), 3.13, 0.02);
  const n = 1e5 / (constants.k * 298.15);
  near(Quantum.phaseSpaceDensity(n, 28.0134 * constants.u, 298.15) * 1e7, 1.69, 0.02);
});

test('Einstein and Debye functions: limits, cubic law and entropy consistency', () => {
  near(Solids.einstein(1e4, 300), 1, 1e-4);
  near(Solids.debye(3000, 300), 1 - 0.01 / 20, 1e-6);
  near(Solids.debye(3, 300) / Solids.debyeCubic(3, 300), 1, 1e-6);
  near(Solids.debye(300, 300), 0.951732, 1e-6);
  near(Solids.debyeTemperature(80, 3 * constants.R * Solids.debye(80, 343)), 343, 1e-5);
});

test('NIST copper fit integrates to the CODATA third-law entropy within its 1.3 % bias', () => {
  // Below 4 K: γT + AT³ contributes γT + AT³/3.
  const low = Solids.copperCp(4);
  const electronic = Solids.COPPER_GAMMA * 4;
  const start = electronic + (low - electronic) / 3;
  const entropy = start + integrate(T => Solids.copperCp(T) / T, 4, 298.15, 200);
  // CODATA: 33.15 ± 0.08. The smooth fit runs 1.2–1.3 % above the NIST-JANAF heat capacities
  // (16.01 at 100 K, 24.442 at 298.15 K), so its integral comes out 0.9 % high.
  near(entropy, 33.45, 0.02);
  near(Solids.copperCp(100) / 16.01, 1.013, 0.002);
  near(Solids.copperCp(298.15) / 24.442, 1.012, 0.002);
  assert.throws(() => Solids.copperCp(301), RangeError);
});

test('second virial coefficients: exact square well, Lennard-Jones Boyle point and argon', () => {
  const t = 1.7;
  const lambda = 1.5;
  near(Real.reducedB2('squareWell', t, lambda), 1 - (lambda ** 3 - 1) * (Math.exp(1 / t) - 1), 1e-12);
  near(Real.boyle('lennardJones'), 3.417928, 1e-5);
  near(Real.reducedB2('lennardJones', 1), -2.538081, 1e-5);
  // Argon reference values from the Tegeler, Span & Wagner (1999) equation of state.
  for (const [T, expected, tolerance] of [[200, -47.96, 0.5], [300, -15.18, 0.5], [500, 7.01, 0.5], [700, 15.13, 0.5]]) {
    near(Real.secondVirial('lennardJones', T, Real.argon), expected, tolerance, `B2(${T})`);
  }
});

test('van der Waals coexistence: equal pressure, equal area, critical limit', () => {
  for (const t of [0.35, 0.6, 0.85, 0.99]) {
    const { pressure, liquid, gas } = Real.coexistence(t);
    near(Real.vdwPressure(liquid, t) / pressure, 1, 1e-7);
    near(Real.vdwPressure(gas, t) / pressure, 1, 1e-7);
    const area = integrate(v => Real.vdwPressure(Math.exp(v), t) * Math.exp(v), Math.log(liquid), Math.log(gas), 400);
    near(area / (pressure * (gas - liquid)), 1, 1e-6);
  }
  assert.equal(Real.coexistence(1), null);
  // Mean-field exponent β = 1/2: v_g − v_l ≈ 4√(1 − t) near the critical point.
  const { liquid, gas } = Real.coexistence(0.9999);
  near((gas - liquid) / (4 * Math.sqrt(1e-4)), 1, 0.01);
});
