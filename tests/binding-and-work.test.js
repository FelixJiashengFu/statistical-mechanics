const assert = require('node:assert/strict');
const { test } = require('node:test');
const Binding = require('../topics/binding-and-titration/model.js');
const Work = require('../topics/nonequilibrium-work/model.js');

const near = (actual, expected, tolerance, label = '') =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label} ${actual} vs ${expected} ± ${tolerance}`);

test('independent sites reduce to Langmuir with unit Hill slope', () => {
  for (const x of [0.01, 1, 30]) {
    const state = Binding.statistics(Binding.independent(4, 2), Math.log(x));
    near(state.saturation, 2 * x / (1 + 2 * x), 1e-12);
    near(state.hill, 1, 1e-10);
  }
});

test('Hill slope equals the logarithmic derivative for cooperative models', () => {
  for (const betas of [Binding.mwc(4, 1e4, 0.01), Binding.ring(4, -1.5), Binding.ring(6, 1)]) {
    const logX = Math.log(Binding.halfSaturation(betas));
    const step = 1e-5;
    const logit = value => { const { saturation } = Binding.statistics(betas, value); return Math.log(saturation / (1 - saturation)); };
    near((logit(logX + step) - logit(logX - step)) / (2 * step), Binding.statistics(betas, logX).hill, 1e-7);
  }
  assert.ok(Binding.statistics(Binding.ring(4, -1.5), Math.log(Binding.halfSaturation(Binding.ring(4, -1.5)))).hill > 1);
  assert.ok(Binding.statistics(Binding.ring(4, 1.5), Math.log(Binding.halfSaturation(Binding.ring(4, 1.5)))).hill < 1);
});

test('uncoupled ring equals independent sites', () => {
  Binding.ring(5, 0).forEach((value, j) => near(value, Binding.independent(5)[j], 1e-12));
});

test('buffer capacity from proton-number fluctuations equals the titration slope', () => {
  for (const acid of Object.values(Binding.acids)) {
    for (const pH of [2.5, 5, 7.2, 10]) {
      const step = 1e-5;
      const slope = 0.1 * (Binding.baseAdded(acid, 0.1, pH + step) - Binding.baseAdded(acid, 0.1, pH - step)) / (2 * step);
      near(slope / Binding.bufferCapacity(acid, 0.1, pH), 1, 1e-6, acid.name);
    }
  }
  // A monoprotic buffer at pH = pKa: ln10 · C/4 plus water.
  near(Binding.bufferCapacity(Binding.acids.acetic, 0.1, 4.756), Math.LN10 * (0.025 + 10 ** -4.756 + 10 ** (4.756 - Binding.PKW)), 1e-12);
});

test('Jarzynski estimate recovers ΔF for fast and slow stiffening while ⟨W⟩ exceeds it', () => {
  for (const duration of [0, 1, 10]) {
    const protocol = { ratio: 4, duration, steps: 100 };
    const works = Work.sample(protocol, 8000, 42);
    const { estimate, error } = Work.jarzynski(works);
    near(estimate, Math.LN2, 4 * error);
    const { mean, error: meanError } = Work.summary(works);
    near(mean, Work.meanWork(protocol), 4 * meanError);
    assert.ok(Work.meanWork(protocol) > Work.deltaF(4));
  }
  near(Work.meanWork({ ratio: 4, duration: 0, steps: 1 }), 1.5, 1e-12);
  assert.ok(Work.meanWork({ ratio: 4, duration: 400, steps: 2000 }) - Math.LN2 < 2e-3);
});

test('forward and reverse work satisfy Crooks’ integral form', () => {
  const protocol = { ratio: 3, duration: 2, steps: 60 };
  const forward = Work.sample(protocol, 40000, 5);
  const reverse = Work.sample(protocol, 40000, 6, true);
  const deltaF = Work.deltaF(3);
  // Bennett acceptance ratio with equal sample sizes vanishes at the true ΔF.
  const fermi = value => 1 / (1 + Math.exp(value));
  const left = forward.reduce((s, w) => s + fermi(w - deltaF), 0) / forward.length;
  const right = reverse.reduce((s, w) => s + fermi(w + deltaF), 0) / reverse.length;
  near(left, right, 0.006);
  assert.throws(() => Work.sample({ ratio: -1, duration: 1, steps: 10 }, 1, 1), RangeError);
});
