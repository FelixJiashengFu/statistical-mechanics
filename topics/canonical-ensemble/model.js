// Canonical averages for small spectra. Energies in units of ε, t = kT/ε, results in units of ε and k.
const Canonical = (() => {
  // Each spectrum is a list of [energy, degeneracy]. Infinite ladders are cut where terms drop below 1e-16.
  const spectra = {
    twoLevel: ({ degeneracy = 1 }) => [[0, 1], [1, degeneracy]],
    threeLevel: () => [[0, 1], [1, 1], [2, 1]],
    oscillator: ({ t }) => Array.from({ length: Math.ceil(40 * Math.abs(t)) + 40 }, (_, n) => [n, 1]),
    rotor: ({ t }) => Array.from({ length: Math.ceil(7 * Math.sqrt(t)) + 12 }, (_, J) => [J * (J + 1), 2 * J + 1]),
  };

  function averages(levels, t) {
    if (!Number.isFinite(t) || t === 0) throw new RangeError('Temperature must be finite and non-zero');
    const base = t > 0 ? Math.min(...levels.map(([energy]) => energy)) : Math.max(...levels.map(([energy]) => energy));
    const weights = levels.map(([energy, degeneracy]) => degeneracy * Math.exp(-(energy - base) / t));
    const shifted = weights.reduce((sum, weight) => sum + weight, 0);
    const populations = weights.map(weight => weight / shifted);
    const energy = levels.reduce((sum, [value], i) => sum + value * populations[i], 0);
    const variance = levels.reduce((sum, [value], i) => sum + (value - energy) ** 2 * populations[i], 0);
    const logZ = Math.log(shifted) - base / t;
    return {
      logZ, populations, energy, variance,
      freeEnergy: -t * logZ,
      entropy: energy / t + logZ,
      heatCapacity: variance / (t * t),
    };
  }

  const solve = (kind, t, options = {}) => averages(spectra[kind]({ ...options, t }), t);

  return { spectra, averages, solve };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Canonical;
