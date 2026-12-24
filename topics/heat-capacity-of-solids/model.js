// Lattice heat capacity of a monatomic solid. Results in units of 3R unless stated otherwise.
const Solids = (() => {
  const { constants, integrate, bisect } = typeof require === 'function' ? require('../../assets/numerics.js') : Numerics;
  const { R } = constants;

  // x² eˣ/(eˣ − 1)², the heat capacity of one oscillator in units of k.
  function einsteinKernel(x) {
    if (x < 1e-4) return 1 - x * x / 12;
    if (x > 700) return 0;
    const half = x / 2 / Math.sinh(x / 2);
    return half * half;
  }
  const einstein = (T, theta) => einsteinKernel(theta / T);

  // 3 (T/θ)³ ∫₀^{θ/T} x² · kernel(x) dx
  function debye(T, theta) {
    const top = theta / T;
    if (top < 1e-3) return 1 - top * top / 20;
    const reach = Math.min(top, 60);
    return 3 / top ** 3 * integrate(x => x * x * einsteinKernel(x), 0, reach, Math.max(24, Math.ceil(reach)));
  }
  // Leading low-temperature term: 4π⁴/5 (T/θ)³.
  const debyeCubic = (T, theta) => 4 * Math.PI ** 4 / 5 * (T / theta) ** 3;

  // NIST cryogenic fit for OFHC copper, 4–300 K. Specific heat Cp in J/(kg K).
  const COPPER = [-1.91844, -0.15973, 8.61013, -18.996, 21.9661, -12.7328, 3.54322, -0.3797];
  const COPPER_MOLAR_MASS = 63.546e-3; // kg/mol
  const COPPER_GAMMA = 0.695e-3;       // electronic coefficient, J/(mol K²)
  function copperCp(T) {
    if (!(T >= 4 && T <= 300)) throw new RangeError('The NIST copper fit covers 4–300 K');
    const x = Math.log10(T);
    return 10 ** COPPER.reduceRight((sum, coefficient) => sum * x + coefficient, 0) * COPPER_MOLAR_MASS;
  }

  // θ that makes the Debye model reproduce a given lattice heat capacity (J/(mol K)) at T.
  function debyeTemperature(T, heatCapacity) {
    const target = heatCapacity / (3 * R);
    if (!(target > 0 && target < 1)) return null;
    return bisect(theta => debye(T, theta) - target, 1e-2, 5000, 1e-9);
  }

  return { einsteinKernel, einstein, debye, debyeCubic, copperCp, debyeTemperature, COPPER_GAMMA, COPPER_MOLAR_MASS };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Solids;
