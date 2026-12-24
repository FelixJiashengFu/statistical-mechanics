// J = k_B = 1. The zero-field square lattice counts each bond once.
const IsingModel = (() => {
  const criticalTemperature = 2 / Math.log(1 + Math.SQRT2);
  const algorithms = ['metropolis', 'wolff'];

  function makeRandom(seed) {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6D2B79F5) >>> 0;
      let value = Math.imul(state ^ (state >>> 15), state | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  class Lattice {
    constructor({ side, temperature, seed, initial, algorithm = 'metropolis' }) {
      if (!Number.isInteger(side) || side < 3 || side > 64 ||
          !Number.isFinite(temperature) || temperature <= 0 ||
          !Number.isInteger(seed) || seed < 0 || seed > 4294967295 ||
          !['random', 'aligned'].includes(initial) || !algorithms.includes(algorithm)) {
        throw new RangeError('Invalid lattice configuration');
      }
      this.side = side;
      this.count = side * side;
      this.temperature = temperature;
      this.random = makeRandom(seed);
      this.spins = Int8Array.from({ length: this.count }, () => {
        if (initial === 'aligned') return 1;
        return this.random() < 0.5 ? -1 : 1;
      });
      this.previous = Int32Array.from({ length: side }, (_, i) => (i + side - 1) % side);
      this.next = Int32Array.from({ length: side }, (_, i) => (i + 1) % side);
      this.acceptFour = Math.exp(-4 / temperature);
      this.acceptEight = Math.exp(-8 / temperature);
      this.energy = 0;
      this.magnetization = 0;
      this.sweeps = 0;
      this.algorithm = algorithm;
      if (algorithm === 'wolff') {
        this.addProbability = -Math.expm1(-2 / temperature);
        this.stack = new Int32Array(this.count);
        this.clusters = 0;
        this.flipped = 0;
        this.clustersPerSweep = null;
      }

      for (let row = 0; row < side; row++) {
        for (let column = 0; column < side; column++) {
          const index = row * side + column;
          const spin = this.spins[index];
          this.energy -= spin * (this.spins[row * side + this.next[column]] +
            this.spins[this.next[row] * side + column]);
          this.magnetization += spin;
        }
      }
    }

    sweep() {
      if (this.algorithm === 'wolff') this.wolffSweep();
      else this.metropolisSweep();
      this.sweeps++;
    }

    metropolisSweep() {
      const { side, count, spins, previous, next, random } = this;
      // One sweep is L² random picks with replacement, not one visit per site.
      for (let attempt = 0; attempt < count; attempt++) {
        const index = Math.floor(random() * count);
        const row = Math.floor(index / side);
        const column = index % side;
        const spin = spins[index];
        const neighbors = spins[row * side + previous[column]] + spins[row * side + next[column]] +
          spins[previous[row] * side + column] + spins[next[row] * side + column];
        const deltaEnergy = 2 * spin * neighbors;
        if (deltaEnergy <= 0 || random() < (deltaEnergy === 4 ? this.acceptFour : this.acceptEight)) {
          spins[index] = -spin;
          this.energy += deltaEnergy;
          this.magnetization -= 2 * spin;
        }
      }
    }

    // Wolff (1989): grow one cluster of equal spins, joining neighbours with 1 − e^{−2/T}, and flip it.
    flipCluster() {
      const { side, spins, previous, next, random, stack, addProbability } = this;
      const seed = Math.floor(random() * this.count);
      const spin = spins[seed];
      let depth = 0;
      let size = 0;
      stack[depth++] = seed;
      spins[seed] = -spin;
      while (depth > 0) {
        const index = stack[--depth];
        const row = Math.floor(index / side);
        const column = index % side;
        size++;
        for (const neighbor of [row * side + previous[column], row * side + next[column],
          previous[row] * side + column, next[row] * side + column]) {
          if (spins[neighbor] !== spin) continue;
          if (random() < addProbability) {
            spins[neighbor] = -spin;
            stack[depth++] = neighbor;
          }
        }
      }
      return { size, spin };
    }

    // One sweep is a number of clusters whose sizes add up to about L² flips. The number adapts only
    // until freezeSchedule(): stopping on the measured flips themselves would bias the samples.
    wolffSweep() {
      const target = this.clustersPerSweep;
      let flippedNow = 0;
      for (let done = 0; target === null ? flippedNow < this.count : done < target; done++) {
        const { size, spin } = this.flipCluster();
        flippedNow += size;
        this.clusters++;
        this.magnetization -= 2 * spin * size;
      }
      this.flipped += flippedNow;
      this.energy = this.bondEnergy();
    }

    freezeSchedule() {
      if (this.algorithm !== 'wolff') return;
      const meanSize = this.clusters ? this.flipped / this.clusters : 1;
      this.clustersPerSweep = Math.max(1, Math.round(this.count / meanSize));
    }

    bondEnergy() {
      const { side, spins, next } = this;
      let energy = 0;
      for (let row = 0; row < side; row++) {
        for (let column = 0; column < side; column++) {
          energy -= spins[row * side + column] *
            (spins[row * side + next[column]] + spins[next[row] * side + column]);
        }
      }
      return energy;
    }
  }

  class Experiment {
    constructor(config, { warmup = 400, interval = 5, limit = 600 } = {}) {
      if (!Number.isSafeInteger(warmup) || warmup < 0 ||
          !Number.isSafeInteger(interval) || interval < 1 ||
          !Number.isSafeInteger(limit) || limit < 1 ||
          !Number.isSafeInteger(warmup + interval * limit)) {
        throw new RangeError('Invalid sampling configuration');
      }
      this.config = { ...config };
      this.lattice = new Lattice(this.config);
      this.warmup = warmup;
      this.interval = interval;
      this.limit = limit;
      this.samples = [];
      this.meanEnergy = 0;
      this.energyVarianceSum = 0;
      this.meanAbsMagnetization = 0;
    }

    get complete() {
      return this.samples.length >= this.limit;
    }

    advance(sweeps) {
      if (!Number.isSafeInteger(sweeps) || sweeps < 0) {
        throw new RangeError('Invalid sweep count');
      }
      const lattice = this.lattice;
      for (let step = 0; step < sweeps && !this.complete; step++) {
        if (lattice.sweeps === this.warmup) lattice.freezeSchedule();
        lattice.sweep();
        const afterWarmup = lattice.sweeps - this.warmup;
        if (afterWarmup <= 0 || afterWarmup % this.interval !== 0) continue;

        const energyPerSpin = lattice.energy / lattice.count;
        const magnetizationPerSpin = lattice.magnetization / lattice.count;
        this.samples.push({ sweep: lattice.sweeps, energyPerSpin, magnetizationPerSpin });
        const count = this.samples.length;
        const delta = energyPerSpin - this.meanEnergy;
        this.meanEnergy += delta / count;
        this.energyVarianceSum += delta * (energyPerSpin - this.meanEnergy);
        this.meanAbsMagnetization += (Math.abs(magnetizationPerSpin) - this.meanAbsMagnetization) / count;
      }
    }

    get heatCapacity() {
      if (this.samples.length < 2) return null;
      return this.lattice.count * this.energyVarianceSum /
        (this.samples.length * this.lattice.temperature ** 2);
    }

    // Means with one-sigma errors that account for autocorrelation (energy, |m|) or use a
    // 20-block jackknife (heat capacity). null until enough samples exist.
    get errors() {
      if (this.samples.length < 100) return null;
      const energies = this.samples.map(sample => sample.energyPerSpin);
      const magnetizations = this.samples.map(sample => Math.abs(sample.magnetizationPerSpin));
      const energy = correlatedError(energies);
      const magnetization = correlatedError(magnetizations);
      const scale = this.lattice.count / this.lattice.temperature ** 2;
      return {
        energy: energy.error,
        magnetization: magnetization.error,
        heatCapacity: scale * jackknifeVarianceError(energies),
        // Integrated autocorrelation times in sweeps.
        energyTime: energy.time * this.interval,
        magnetizationTime: magnetization.time * this.interval,
      };
    }

    csv() {
      const { side, temperature, seed, initial } = this.config;
      const { algorithm } = this.lattice;
      const lines = ['side,temperature,seed,initial,warmup,interval,sweep,energy_per_spin,magnetization_per_spin,algorithm'];
      for (const sample of this.samples) {
        lines.push([side, temperature, seed, initial, this.warmup, this.interval,
          sample.sweep, sample.energyPerSpin, sample.magnetizationPerSpin, algorithm].join(','));
      }
      return lines.join('\n') + '\n';
    }
  }

  // Integrated autocorrelation time τ = ½ + Σρ(t), summed to a self-consistent window t ≥ 6τ
  // (Sokal), and the standard error √(2τ σ²/n) of the mean.
  function correlatedError(series) {
    const count = series.length;
    const mean = series.reduce((sum, value) => sum + value, 0) / count;
    const centred = series.map(value => value - mean);
    const variance = centred.reduce((sum, value) => sum + value * value, 0) / count;
    if (variance === 0) return { mean, time: 0.5, error: 0 };
    let time = 0.5;
    for (let lag = 1; lag < count / 2; lag++) {
      let product = 0;
      for (let i = 0; i + lag < count; i++) product += centred[i] * centred[i + lag];
      time += product / ((count - lag) * variance);
      if (lag >= 6 * time) break;
    }
    time = Math.max(time, 0.5);
    return { mean, time, error: Math.sqrt(2 * time * variance / count) };
  }

  function jackknifeVarianceError(series, blocks = 20) {
    const size = Math.floor(series.length / blocks);
    const used = series.slice(0, size * blocks);
    const sums = Array.from({ length: blocks }, (_, block) => {
      const part = used.slice(block * size, (block + 1) * size);
      return [part.reduce((sum, value) => sum + value, 0), part.reduce((sum, value) => sum + value * value, 0)];
    });
    const total = sums.reduce(([a, b], [c, d]) => [a + c, b + d], [0, 0]);
    const estimates = sums.map(([first, second]) => {
      const left = used.length - size;
      return (total[1] - second) / left - ((total[0] - first) / left) ** 2;
    });
    const mean = estimates.reduce((sum, value) => sum + value, 0) / blocks;
    return Math.sqrt((blocks - 1) / blocks * estimates.reduce((sum, value) => sum + (value - mean) ** 2, 0));
  }

  // Complete elliptic integrals K and E of modulus κ by the arithmetic-geometric mean.
  function elliptic(modulus) {
    let a = 1;
    let b = Math.sqrt((1 - modulus) * (1 + modulus));
    let sum = modulus * modulus / 2;
    let power = 0.5;
    while (Math.abs(a - b) > 1e-15 * a) {
      const c = (a - b) / 2;
      [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
      power *= 2;
      sum += power * c * c;
    }
    const K = Math.PI / (2 * a);
    return { K, E: K * (1 - sum) };
  }

  // Infinite lattice: Onsager (1944) energy and heat capacity, Yang (1952) magnetization, per spin.
  function onsager(temperature) {
    if (!(temperature > 0)) throw new RangeError('Temperature must be positive');
    const coupling = 1 / temperature;
    const coth = 1 / Math.tanh(2 * coupling);
    const modulus = 2 * Math.sinh(2 * coupling) / Math.cosh(2 * coupling) ** 2;
    const prime = 2 * Math.tanh(2 * coupling) ** 2 - 1;
    if (Math.abs(temperature / criticalTemperature - 1) < 1e-12) {
      return { energy: -Math.SQRT2, heatCapacity: Infinity, magnetization: 0 };
    }
    const { K, E } = elliptic(Math.min(modulus, 1 - 1e-16));
    return {
      energy: -coth * (1 + 2 / Math.PI * prime * K),
      heatCapacity: 2 / Math.PI * (coupling * coth) ** 2 * (2 * K - 2 * E - (1 - prime) * (Math.PI / 2 + prime * K)),
      magnetization: temperature < criticalTemperature ? (1 - Math.sinh(2 * coupling) ** -4) ** 0.125 : 0,
    };
  }

  // ln Z of the periodic L × L lattice, Kaufman (1949), at coupling K = J/kT.
  function logPartition(side, coupling) {
    const c0 = Math.cosh(2 * coupling) / Math.tanh(2 * coupling);
    const gamma = l => {
      if (l === 0) return 2 * coupling + Math.log(Math.tanh(coupling));
      const value = c0 - Math.cos(l * Math.PI / side);
      return Math.log(value + Math.sqrt(value * value - 1));
    };
    // ln|∏ 2cosh(Lγ/2)| and ln|∏ 2sinh(Lγ/2)| with the sign of the latter.
    const products = offset => {
      let cosh = 0;
      let sinh = 0;
      let sign = 1;
      for (let r = 0; r < side; r++) {
        const half = side * gamma(2 * r + offset) / 2;
        const size = Math.abs(half);
        cosh += size + Math.log1p(Math.exp(-2 * size));
        sinh += size + Math.log(-Math.expm1(-2 * size));
        if (half < 0) sign = -sign;
      }
      return [[cosh, 1], [sinh, sign]];
    };
    const terms = [...products(1), ...products(0)];
    const top = Math.max(...terms.map(([value]) => value));
    const sum = terms.reduce((total, [value, sign]) => total + sign * Math.exp(value - top), 0);
    return -Math.LN2 + side * side / 2 * Math.log(2 * Math.sinh(2 * coupling)) + top + Math.log(sum);
  }

  // Exact energy and heat capacity per spin of the finite periodic lattice, from numerical
  // derivatives of ln Z. This is the value a converged simulation must approach.
  function finiteLattice(side, temperature) {
    const coupling = 1 / temperature;
    const step = 2e-4;
    const [low, middle, high] = [-step, 0, step].map(shift => logPartition(side, coupling + shift));
    const count = side * side;
    return {
      energy: -(high - low) / (2 * step) / count,
      heatCapacity: coupling ** 2 * (high - 2 * middle + low) / (step * step) / count,
    };
  }

  return { Lattice, Experiment, criticalTemperature, correlatedError, onsager, logPartition, finiteLattice };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = IsingModel;
