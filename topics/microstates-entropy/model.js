// Two Einstein solids that exchange energy quanta. Energies are in units of ε, entropies in k.
const EinsteinSolids = (() => {
  const { logBinomial, makeRandom } = typeof require === 'function' ? require('../../assets/numerics.js') : Numerics;

  // ln Ω(N, q): ways to place q identical quanta in N distinguishable oscillators.
  const logMultiplicity = (oscillators, quanta) => logBinomial(quanta + oscillators - 1, quanta);

  function check(sizeA, sizeB, quanta) {
    if (![sizeA, sizeB, quanta].every(Number.isInteger) || sizeA < 1 || sizeB < 1 || quanta < 1) {
      throw new RangeError('Sizes and quanta must be positive integers');
    }
  }

  // Exact distribution of the energy of A when every joint microstate is equally likely.
  function distribution(sizeA, sizeB, quanta) {
    check(sizeA, sizeB, quanta);
    const logTotal = logMultiplicity(sizeA + sizeB, quanta);
    return Array.from({ length: quanta + 1 }, (_, qA) => {
      const entropyA = logMultiplicity(sizeA, qA);
      const entropyB = logMultiplicity(sizeB, quanta - qA);
      return { qA, entropyA, entropyB, entropy: entropyA + entropyB, probability: Math.exp(entropyA + entropyB - logTotal) };
    });
  }

  // qA is beta-binomial (q, N_A, N_B), so its mean and variance are closed forms.
  function moments(sizeA, sizeB, quanta) {
    check(sizeA, sizeB, quanta);
    const total = sizeA + sizeB;
    return {
      mean: quanta * sizeA / total,
      variance: quanta * sizeA * sizeB * (total + quanta) / (total * total * (total + 1)),
    };
  }

  // kT/ε from the centred difference of ln Ω, and its large-N limit 1/ln(1 + N/q).
  function temperature(oscillators, quanta) {
    return 2 / (logMultiplicity(oscillators, quanta + 1) - logMultiplicity(oscillators, quanta - 1));
  }
  const temperatureLimit = (oscillators, quanta) => 1 / Math.log(1 + oscillators / quanta);

  // Symmetric random hops of single quanta. The uniform distribution over microstates is stationary:
  // every move i → j has the same probability as its reverse j → i.
  class Exchange {
    constructor({ sizeA, sizeB, quanta, seed }) {
      check(sizeA, sizeB, quanta);
      this.sizeA = sizeA;
      this.total = sizeA + sizeB;
      this.quanta = quanta;
      this.random = makeRandom(seed);
      this.levels = new Int32Array(this.total);
      // Far from equilibrium: all quanta start in A.
      for (let i = 0; i < quanta; i++) this.levels[i % sizeA]++;
      this.qA = quanta;
      this.attempts = 0;
    }

    advance(attempts) {
      const { levels, total, sizeA, random } = this;
      for (let i = 0; i < attempts; i++) {
        const from = Math.floor(random() * total);
        const to = Math.floor(random() * total);
        if (levels[from] === 0 || from === to) continue;
        levels[from]--;
        levels[to]++;
        this.qA += (to < sizeA) - (from < sizeA);
      }
      this.attempts += attempts;
      return this.qA;
    }
  }

  return { logMultiplicity, distribution, moments, temperature, temperatureLimit, Exchange };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = EinsteinSolids;
