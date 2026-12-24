// Grand-canonical statistics of a macromolecule with n binding sites.
// The binding polynomial Ξ(x) = Σ β_j x^j (β₀ = 1) is the partition function of one molecule
// in contact with a ligand reservoir of activity x.
const Binding = (() => {
  const { logBinomial, logSumExp, bisect } = typeof require === 'function' ? require('../../assets/numerics.js') : Numerics;

  // logBetas: ln β_j for j = 0…n. logX: ln of ligand activity.
  function statistics(logBetas, logX) {
    const terms = logBetas.map((value, j) => value + j * logX);
    const logXi = logSumExp(terms);
    const populations = terms.map(value => Math.exp(value - logXi));
    const mean = populations.reduce((sum, p, j) => sum + j * p, 0);
    const variance = populations.reduce((sum, p, j) => sum + (j - mean) ** 2 * p, 0);
    const sites = logBetas.length - 1;
    const saturation = mean / sites;
    return {
      logXi, populations, mean, variance, saturation,
      // d ln[θ/(1−θ)]/d ln x equals the site-number variance over its independent-site value.
      hill: variance / (sites * saturation * (1 - saturation)),
    };
  }

  // n identical, independent sites with association constant K (Langmuir).
  const independent = (sites, K = 1) =>
    Array.from({ length: sites + 1 }, (_, j) => logBinomial(sites, j) + j * Math.log(K));

  // Nearest-neighbour coupling on a ring of sites: each occupied adjacent pair contributes w = e^{−J/kT}.
  function ring(sites, coupling) {
    if (!Number.isInteger(sites) || sites < 3 || sites > 12) throw new RangeError('Ring of 3 to 12 sites');
    const groups = Array.from({ length: sites + 1 }, () => []);
    for (let state = 0; state < 1 << sites; state++) {
      let occupied = 0;
      let pairs = 0;
      for (let i = 0; i < sites; i++) {
        const here = state >> i & 1;
        occupied += here;
        pairs += here & (state >> (i + 1) % sites);
      }
      groups[occupied].push(-coupling * pairs);
    }
    return groups.map(logSumExp);
  }

  // Monod-Wyman-Changeux: conformations R and T, L = [T₀]/[R₀], c = K_R/K_T, x in units of K_R.
  const mwc = (sites, L, c) => Array.from({ length: sites + 1 }, (_, j) =>
    logBinomial(sites, j) + Math.log((1 + L * c ** j) / (1 + L)));

  const halfSaturation = logBetas =>
    Math.exp(bisect(logX => statistics(logBetas, logX).saturation - 0.5, -60, 60, 1e-13));

  // Stepwise pKa values (298.15 K, zero ionic strength), first dissociation first.
  const acids = {
    acetic: { name: '乙酸', pKa: [4.756], charge: 0 },
    carbonic: { name: '碳酸', pKa: [6.351, 10.329], charge: 0 },
    phosphoric: { name: '磷酸', pKa: [2.148, 7.198, 12.35], charge: 0 },
    citric: { name: '柠檬酸', pKa: [3.128, 4.761, 6.396], charge: 0 },
    glycine: { name: '甘氨酸', pKa: [2.351, 9.78], charge: 1 },
  };
  const PKW = 13.995;

  // Protons are the ligand: the last proton released is the first one bound.
  function protonBetas({ pKa }) {
    const betas = [0];
    for (const value of [...pKa].reverse()) betas.push(betas.at(-1) + value * Math.LN10);
    return betas;
  }

  function protonation(acid, pH) {
    return statistics(protonBetas(acid), -pH * Math.LN10);
  }

  // Buffer capacity dC_base/dpH in mol/L: water terms plus ln 10 · C · Var(n_H).
  function bufferCapacity(acid, concentration, pH) {
    const water = 10 ** -pH + 10 ** (pH - PKW);
    return Math.LN10 * (water + concentration * protonation(acid, pH).variance);
  }

  // Strong base per mole of acid needed to reach a pH, starting from the fully protonated form
  // with its counter-ion. Dilution and activity coefficients are ignored.
  function baseAdded(acid, concentration, pH) {
    const protons = acid.pKa.length;
    return protons - protonation(acid, pH).mean + (10 ** (pH - PKW) - 10 ** -pH) / concentration;
  }

  return { statistics, independent, ring, mwc, halfSaturation, acids, PKW, protonBetas, protonation, bufferCapacity, baseAdded };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Binding;
