// J = k_B = 1. The zero-field square lattice counts each bond once.
const IsingModel = (() => {
  const criticalTemperature = 2 / Math.log(1 + Math.SQRT2);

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
    constructor({ side, temperature, seed, initial }) {
      if (!Number.isInteger(side) || side < 3 || side > 64 ||
          !Number.isFinite(temperature) || temperature <= 0 ||
          !Number.isInteger(seed) || seed < 0 || seed > 4294967295 ||
          !['random', 'aligned'].includes(initial)) {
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
      this.sweeps++;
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

    csv() {
      const { side, temperature, seed, initial } = this.config;
      const lines = ['side,temperature,seed,initial,warmup,interval,sweep,energy_per_spin,magnetization_per_spin'];
      for (const sample of this.samples) {
        lines.push([side, temperature, seed, initial, this.warmup, this.interval,
          sample.sweep, sample.energyPerSpin, sample.magnetizationPerSpin].join(','));
      }
      return lines.join('\n') + '\n';
    }
  }

  return { Lattice, Experiment, criticalTemperature };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = IsingModel;
