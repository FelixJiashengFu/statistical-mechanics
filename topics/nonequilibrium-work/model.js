// Work on an overdamped Brownian particle in a harmonic trap whose stiffness is ramped.
// Units: energies in kT, stiffness relative to k₀, time in γ/k₀. The trap centre is fixed.
const NonequilibriumWork = (() => {
  const { makeRandom } = typeof require === 'function' ? require('../../assets/numerics.js') : Numerics;

  function check({ ratio, duration, steps }) {
    if (!(ratio > 0) || !(duration >= 0) || !Number.isInteger(steps) || steps < 1) {
      throw new RangeError('Invalid protocol');
    }
  }

  // Free energy change of the trap: Z ∝ k^{−1/2}.
  const deltaF = ratio => Math.log(ratio) / 2;

  const stiffness = ({ ratio, steps }, index, reverse) => {
    const fraction = index / steps;
    return reverse ? ratio + (1 - ratio) * fraction : 1 + (ratio - 1) * fraction;
  };

  // Each of the `steps` increments changes k at fixed x (work ½Δk x²), then the particle relaxes
  // for duration/steps with the exact Ornstein-Uhlenbeck propagator. Jarzynski's equality holds
  // exactly for this discrete protocol, whatever the step count.
  function trajectory(protocol, random, reverse = false, path = null) {
    let k = stiffness(protocol, 0, reverse);
    let x = random.normal() / Math.sqrt(k);
    let work = 0;
    const interval = protocol.duration / protocol.steps;
    if (path) path.push([0, x, 0]);
    for (let i = 1; i <= protocol.steps; i++) {
      const next = stiffness(protocol, i, reverse);
      work += (next - k) * x * x / 2;
      k = next;
      if (interval > 0) {
        const decay = Math.exp(-k * interval);
        x = x * decay + Math.sqrt((1 - decay * decay) / k) * random.normal();
      }
      if (path) path.push([i * interval, x, work]);
    }
    return work;
  }

  function sample(protocol, count, seed, reverse = false) {
    check(protocol);
    const random = makeRandom(seed);
    return Array.from({ length: count }, () => trajectory(protocol, random, reverse));
  }

  // Exact mean work: x stays Gaussian with zero mean, so only its variance needs propagating.
  function meanWork(protocol, reverse = false) {
    check(protocol);
    let k = stiffness(protocol, 0, reverse);
    let variance = 1 / k;
    let work = 0;
    const interval = protocol.duration / protocol.steps;
    for (let i = 1; i <= protocol.steps; i++) {
      const next = stiffness(protocol, i, reverse);
      work += (next - k) * variance / 2;
      k = next;
      const decay2 = Math.exp(-2 * k * interval);
      variance = variance * decay2 + (1 - decay2) / k;
    }
    return work;
  }

  // −ln⟨e^{−W}⟩ with a delta-method standard error.
  function jarzynski(works) {
    const base = Math.min(...works);
    const weights = works.map(work => Math.exp(base - work));
    const mean = weights.reduce((sum, value) => sum + value, 0) / weights.length;
    const variance = weights.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (weights.length - 1);
    return { estimate: base - Math.log(mean), error: Math.sqrt(variance / weights.length) / mean };
  }

  function summary(works) {
    const mean = works.reduce((sum, value) => sum + value, 0) / works.length;
    const variance = works.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (works.length - 1);
    return { mean, variance, error: Math.sqrt(variance / works.length) };
  }

  return { deltaF, trajectory, sample, meanWork, jarzynski, summary };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = NonequilibriumWork;
