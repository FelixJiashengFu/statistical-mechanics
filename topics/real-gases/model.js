// Second virial coefficients of model potentials and the reduced van der Waals fluid.
const RealGases = (() => {
  const { constants, integrate, bisect } = typeof require === 'function' ? require('../../assets/numerics.js') : Numerics;
  const { NA } = constants;

  // Reduced potentials u/ε at r/σ.
  const potentials = {
    hardSphere: r => (r < 1 ? Infinity : 0),
    squareWell: (r, lambda = 1.5) => (r < 1 ? Infinity : r < lambda ? -1 : 0),
    lennardJones: r => { const s = r ** -6; return 4 * s * (s - 1); },
  };

  // B₂ in units of b₀ = (2π/3)σ³ at t = kT/ε.
  function reducedB2(kind, t, lambda = 1.5) {
    if (!(t > 0)) throw new RangeError('Temperature must be positive');
    if (kind === 'hardSphere') return 1;
    if (kind === 'squareWell') return 1 - (lambda ** 3 - 1) * Math.expm1(1 / t);
    // −3∫(e^{−u/kT} − 1) r² dr, with the r > 6 tail of −u/kT done analytically.
    const mayer = r => (r < 0.3 ? -1 : Math.expm1(-potentials.lennardJones(r) / t));
    const near = integrate(r => mayer(r) * r * r, 0, 1, 80) + integrate(r => mayer(r) * r * r, 1, 6, 160);
    const tail = 4 / t * (1 / (3 * 6 ** 3) - 1 / (9 * 6 ** 9));
    return -3 * (near + tail);
  }

  // B₂ in cm³/mol. epsilon as ε/k in K, sigma in Å.
  const b0 = sigma => 2 * Math.PI / 3 * NA * (sigma * 1e-8) ** 3;
  const secondVirial = (kind, T, { epsilon, sigma, lambda }) => b0(sigma) * reducedB2(kind, T / epsilon, lambda);
  const boyle = (kind, lambda) => bisect(t => reducedB2(kind, t, lambda), 1, 10, 1e-10);

  // Lennard-Jones argon as used by Rahman (1964).
  const argon = { epsilon: 120, sigma: 3.4 };

  // Reduced van der Waals fluid: p = 8t/(3v − 1) − 3/v².
  const vdwPressure = (v, t) => 8 * t / (3 * v - 1) - 3 / (v * v);
  const vdwSlope = (v, t) => -24 * t / (3 * v - 1) ** 2 + 6 / v ** 3;

  function spinodal(t) {
    if (!(t > 0 && t < 1)) return null;
    // Maximum of 4t = (3v − 1)²/v³ sits at v = 1.
    const slope = v => vdwSlope(v, t);
    return { liquid: bisect(slope, 1 / 3 + 1e-9, 1, 1e-13), gas: bisect(slope, 1, 9 / (4 * t) + 1, 1e-13) };
  }

  // Equal-area construction: same pressure and chemical potential in both phases.
  function coexistence(t) {
    const turning = spinodal(t);
    if (!turning) return null;
    const volumes = p => {
      const excess = v => vdwPressure(v, t) - p;
      return {
        liquid: bisect(excess, 1 / 3 + 1e-12, turning.liquid, 1e-14),
        gas: bisect(excess, turning.gas, 8 * t / (3 * p) + 1, 1e-13),
      };
    };
    // ∫p dv − p(v_g − v_l) vanishes at coexistence.
    const area = p => {
      const { liquid, gas } = volumes(p);
      return 8 * t / 3 * Math.log((3 * gas - 1) / (3 * liquid - 1)) + 3 / gas - 3 / liquid - p * (gas - liquid);
    };
    const top = vdwPressure(turning.gas, t);
    const bottom = Math.max(vdwPressure(turning.liquid, t), top * 1e-9);
    const pressure = bisect(area, bottom * (1 + 1e-9), top * (1 - 1e-9), 1e-14);
    return { pressure, ...volumes(pressure) };
  }

  return { potentials, reducedB2, secondVirial, boyle, b0, argon, vdwPressure, vdwSlope, spinodal, coexistence };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = RealGases;
