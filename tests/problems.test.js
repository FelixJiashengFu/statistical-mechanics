const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const Answers = require('../topics/statmech-problems/answers.js');
const { constants } = require('../assets/numerics.js');
const Molecules = require('../assets/molecules.js');
const EinsteinSolids = require('../topics/microstates-entropy/model.js');
const Canonical = require('../topics/canonical-ensemble/model.js');
const Quantum = require('../topics/quantum-gases/model.js');
const Solids = require('../topics/heat-capacity-of-solids/model.js');
const Binding = require('../topics/binding-and-titration/model.js');
const Work = require('../topics/nonequilibrium-work/model.js');

const { k, h, R } = constants;
const T = 298.15;

const recomputed = {
  p1: () => Math.exp(EinsteinSolids.logMultiplicity(4, 6)),
  p2: () => Canonical.solve('twoLevel', 300 / 500).populations[1],
  p3: () => Canonical.averages([[0, 1], [1, 3], [2, 5]], 1).energy,
  p4: () => {
    const { populations } = Canonical.solve('twoLevel', k * T / (h * 150.9e6));
    return 1e6 * (populations[0] - populations[1]);
  },
  p5: () => R * (Math.log(k * T / (1e5 * Molecules.thermalWavelength(83.798, T) ** 3)) + 2.5),
  p6: () => {
    const { populations } = Canonical.solve('rotor', T / Molecules.thetaRot(Molecules.species.HCl));
    return populations.indexOf(Math.max(...populations));
  },
  p7: () => R * Math.log(4),
  p8: () => Math.sqrt(352.04 / 349.03),
  p9: () => {
    const root = Math.sqrt(Molecules.equilibrium('exchange', T).K);
    return 2 * root / (2 + root);
  },
  p10: () => {
    // Activity ratio between 80 % and 20 % saturation of an independent site.
    const at = saturation => {
      let [low, high] = [-20, 20];
      for (let i = 0; i < 80; i++) {
        const middle = (low + high) / 2;
        if (Binding.statistics(Binding.independent(1), middle).saturation < saturation) low = middle;
        else high = middle;
      }
      return Math.exp(low);
    };
    return at(0.8) / at(0.2);
  },
  p11: () => {
    const K = Math.exp(-250000 / R * (1 / 330 - 1 / 335));
    return K / (1 + K);
  },
  p12: () => Quantum.fermiTemperature(1.81e29, 9.1093837139e-31),
  p13: () => {
    // Invert the full Debye function at 10 K rather than the T³ law quoted in the solution.
    return Solids.debyeTemperature(10, 0.43);
  },
  p14: () => 8 * 3.640 / (27 * R / 100 * 0.04267),
  p15: () => Math.sqrt(k * T * T * 1.5 * R) / (1.5 * R * T),
  p16: () => Work.jarzynski([1, 2, 3, 4, 5]).estimate,
};

test('published problem answers match independent recomputation', () => {
  assert.deepEqual(Object.keys(recomputed).sort(), Object.keys(Answers).sort());
  for (const [id, { value, tolerance }] of Object.entries(Answers)) {
    const result = recomputed[id]();
    // Half the accepted tolerance, so a correct full-precision answer is never rejected.
    assert.ok(Math.abs(result / value - 1) <= Math.max(tolerance / 2, 1e-9), `${id}: ${result} vs ${value}`);
  }
});

test('every problem on the page has an answer and a unique form', () => {
  const page = readFileSync(path.join(__dirname, '../topics/statmech-problems/index.html'), 'utf8');
  const ids = [...page.matchAll(/data-problem="(p\d+)"/g)].map(match => match[1]);
  assert.deepEqual([...ids].sort(), Object.keys(Answers).sort());
});
