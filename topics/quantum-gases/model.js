// Ideal quantum gases in three dimensions (ε ∝ p²). Temperatures are reduced:
// bosons by the condensation temperature Tc, fermions by the Fermi temperature TF.
const QuantumGases = (() => {
  const { constants, integrate, bisect, logGamma } = typeof require === 'function' ? require('../../assets/numerics.js') : Numerics;
  const { k, h, hbar } = constants;
  const gamma = x => Math.exp(logGamma(x));

  // Mean occupation at x = (ε − μ)/kT.
  const occupation = {
    fermi: x => 1 / (Math.exp(x) + 1),
    bose: x => (x > 0 ? 1 / Math.expm1(x) : NaN),
    classical: x => Math.exp(-x),
  };

  // ζ(s − j) for j = 0…13, used by the expansion of g_s(e^{−a}) about a = 0.
  const ZETA = {
    0.5: [-1.4603545088095868, -0.20788622497735457, -0.025485201889833036, 0.008516928777850331, 0.004441011335479432, -0.0030916692472158338, -0.0026714580198992244, 0.0027467679395368687, 0.00326903957260022, -0.00441603287300489, -0.006672172296466641, 0.011146122473942813, 0.02039697871594279, -0.04057496748119458],
    1.5: [2.612375348685488, -1.4603545088095868, -0.20788622497735457, -0.025485201889833036, 0.008516928777850331, 0.004441011335479432, -0.0030916692472158338, -0.0026714580198992244, 0.0027467679395368687, 0.00326903957260022, -0.00441603287300489, -0.006672172296466641, 0.011146122473942813, 0.02039697871594279],
    2.5: [1.341487257250917, 2.612375348685488, -1.4603545088095868, -0.20788622497735457, -0.025485201889833036, 0.008516928777850331, 0.004441011335479432, -0.0030916692472158338, -0.0026714580198992244, 0.0027467679395368687, 0.00326903957260022, -0.00441603287300489, -0.006672172296466641, 0.011146122473942813],
  };
  const GAMMA_ONE_MINUS = { 0.5: Math.sqrt(Math.PI), 1.5: -2 * Math.sqrt(Math.PI), 2.5: 4 * Math.sqrt(Math.PI) / 3 };

  // Bose function g_s(e^{−a}) = Σ e^{−al}/l^s, s ∈ {1/2, 3/2, 5/2}.
  function boseFunction(s, a) {
    if (!(a >= 0) || !ZETA[s]) throw new RangeError('boseFunction needs a ≥ 0 and s = 1/2, 3/2 or 5/2');
    if (a === 0) return s > 1 ? ZETA[s][0] : Infinity;
    if (a < 1) {
      let sum = GAMMA_ONE_MINUS[s] * a ** (s - 1);
      let term = 1;
      for (let j = 0; j < ZETA[s].length; j++) {
        sum += ZETA[s][j] * term;
        term *= -a / (j + 1);
      }
      return sum;
    }
    let sum = 0;
    for (let l = 1; l <= 60; l++) sum += Math.exp(-a * l) / l ** s;
    return sum;
  }

  // Fermi function f_s(e^{η}) = (1/Γ(s)) ∫ x^{s−1}/(e^{x−η}+1) dx with x = y² to remove the root.
  function fermiFunction(s, eta) {
    const top = Math.sqrt(Math.max(eta, 0) + 45);
    // Split at the Fermi step so narrow features at low temperature stay resolved.
    const integrand = y => 2 * y ** (2 * s - 1) / (Math.exp(y * y - eta) + 1);
    const width = eta > 0 ? Math.min(Math.sqrt(eta), 20 / Math.sqrt(eta)) : 0;
    const centre = Math.sqrt(Math.max(eta, 0));
    const low = Math.max(0, centre - width);
    const high = Math.min(top, centre + width);
    const total = eta > 0
      ? integrate(integrand, 0, low, 24) + integrate(integrand, low, high, 60) + integrate(integrand, high, top, 40)
      : integrate(integrand, 0, top, 60);
    return total / gamma(s);
  }

  const ZETA32 = ZETA[1.5][0];
  const ZETA52 = ZETA[2.5][0];

  // t = T/Tc. Returns μ/kTc, U/NkTc, Cv/Nk and the condensed fraction.
  function bose(t) {
    if (!(t > 0)) throw new RangeError('Temperature must be positive');
    if (t <= 1) {
      return { mu: 0, energy: 1.5 * ZETA52 / ZETA32 * t ** 2.5, cv: 3.75 * ZETA52 / ZETA32 * t ** 1.5, condensed: 1 - t ** 1.5 };
    }
    // g_{3/2}(e^{−a}) = ζ(3/2) t^{−3/2}
    const target = ZETA32 * t ** -1.5;
    const a = bisect(value => boseFunction(1.5, value) - target, 1e-14, 60, 1e-15);
    const g32 = boseFunction(1.5, a);
    const g52 = boseFunction(2.5, a);
    return { mu: -a * t, energy: 1.5 * t * g52 / g32, cv: 3.75 * g52 / g32 - 2.25 * g32 / boseFunction(0.5, a), condensed: 0 };
  }

  // t = T/TF. Returns μ/εF, U/NεF and Cv/Nk.
  function fermi(t) {
    if (!(t > 0)) throw new RangeError('Temperature must be positive');
    // f_{3/2}(e^η) = 4/(3√π) t^{−3/2}
    const target = 4 / (3 * Math.sqrt(Math.PI)) * t ** -1.5;
    const eta = bisect(value => fermiFunction(1.5, value) - target, -60, 1.2 / t + 5, 1e-12);
    const f32 = fermiFunction(1.5, eta);
    const f52 = fermiFunction(2.5, eta);
    return { mu: eta * t, energy: 1.5 * t * f52 / f32, cv: 3.75 * f52 / f32 - 2.25 * f32 / fermiFunction(0.5, eta) };
  }

  // Dimensional helpers in SI units.
  const thermalWavelength = (mass, T) => h / Math.sqrt(2 * Math.PI * mass * k * T);
  const phaseSpaceDensity = (density, mass, T) => density * thermalWavelength(mass, T) ** 3;
  const condensationTemperature = (density, mass, g = 1) =>
    2 * Math.PI * hbar ** 2 / (mass * k) * (density / (g * ZETA32)) ** (2 / 3);
  const fermiTemperature = (density, mass, g = 2) =>
    hbar ** 2 / (2 * mass * k) * (6 * Math.PI ** 2 * density / g) ** (2 / 3);

  return { occupation, boseFunction, fermiFunction, bose, fermi, thermalWavelength, phaseSpaceDensity, condensationTemperature, fermiTemperature };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = QuantumGases;
