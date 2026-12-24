// Shared constants and small numerical routines for the interactive topics.
// Browser: a global `Numerics`. Node: module.exports. No dependencies.
const Numerics = (() => {
  // The 2019 SI defining constants are exact. Only u is a measured value (CODATA 2022).
  const k = 1.380649e-23;             // J/K, exact
  const h = 6.62607015e-34;           // J s, exact
  const NA = 6.02214076e23;           // 1/mol, exact
  const c = 299792458;                // m/s, exact
  const e = 1.602176634e-19;          // C, exact
  const u = 1.66053906892e-27;        // kg, CODATA 2022
  const constants = Object.freeze({
    k, h, NA, c, e, u,
    hbar: h / (2 * Math.PI),
    R: k * NA,
    // Second radiation constant hc/k expressed in K per cm^-1.
    cm1ToKelvin: 100 * h * c / k,
    eVToKelvin: e / k,
  });

  const LANCZOS = [0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];

  function logGamma(x) {
    if (!(x > 0)) throw new RangeError('logGamma needs a positive argument');
    if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - logGamma(1 - x);
    const shifted = x - 1;
    let sum = LANCZOS[0];
    for (let i = 1; i < LANCZOS.length; i++) sum += LANCZOS[i] / (shifted + i);
    const t = shifted + 7.5;
    return 0.5 * Math.log(2 * Math.PI) + (shifted + 0.5) * Math.log(t) - t + Math.log(sum);
  }

  const logBinomial = (n, r) => logGamma(n + 1) - logGamma(r + 1) - logGamma(n - r + 1);

  // Composite five-point Gauss-Legendre rule.
  const GL_X = [0, 0.5384693101056831, 0.906179845938664];
  const GL_W = [0.5688888888888889, 0.47862867049936647, 0.23692688505618908];
  function integrate(f, from, to, panels = 64) {
    const half = (to - from) / (2 * panels);
    let total = 0;
    for (let i = 0; i < panels; i++) {
      const mid = from + (2 * i + 1) * half;
      total += GL_W[0] * f(mid);
      for (let j = 1; j < 3; j++) {
        total += GL_W[j] * (f(mid - half * GL_X[j]) + f(mid + half * GL_X[j]));
      }
    }
    return total * half;
  }

  function bisect(f, lower, upper, tolerance = 1e-12) {
    let low = lower;
    let high = upper;
    const lowSign = Math.sign(f(low));
    if (lowSign === 0) return low;
    if (lowSign === Math.sign(f(high))) throw new RangeError('Root is not bracketed');
    for (let i = 0; i < 200 && high - low > tolerance * Math.max(1, Math.abs(low)); i++) {
      const middle = (low + high) / 2;
      if (Math.sign(f(middle)) === lowSign) low = middle;
      else high = middle;
    }
    return (low + high) / 2;
  }

  const linspace = (from, to, count) =>
    Array.from({ length: count }, (_, i) => from + (to - from) * i / (count - 1));

  function logSumExp(values) {
    const top = Math.max(...values);
    if (top === -Infinity) return -Infinity;
    return top + Math.log(values.reduce((sum, value) => sum + Math.exp(value - top), 0));
  }

  // Mulberry32: small, reproducible, adequate for teaching simulations.
  function makeRandom(seed) {
    let state = seed >>> 0;
    const uniform = () => {
      state = (state + 0x6D2B79F5) >>> 0;
      let value = Math.imul(state ^ (state >>> 15), state | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
    let spare = null;
    uniform.normal = () => {
      if (spare !== null) {
        const value = spare;
        spare = null;
        return value;
      }
      const radius = Math.sqrt(-2 * Math.log(1 - uniform()));
      const angle = 2 * Math.PI * uniform();
      spare = radius * Math.sin(angle);
      return radius * Math.cos(angle);
    };
    return uniform;
  }

  return { constants, logGamma, logBinomial, integrate, bisect, linspace, logSumExp, makeRandom };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Numerics;
