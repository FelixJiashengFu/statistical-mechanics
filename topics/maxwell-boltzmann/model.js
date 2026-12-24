// Event-driven hard discs in a square box with reflecting walls (m = k = 1), plus
// Maxwell-Boltzmann formulas for real gases in SI units.
const MaxwellBoltzmann = (() => {
  const { constants, makeRandom, integrate } = typeof require === 'function' ? require('../../assets/numerics.js') : Numerics;

  class HardDiscs {
    // Every disc starts with the same speed and a random direction: the least thermal state at this energy.
    constructor({ count = 144, radius = 0.012, speed = 1, seed = 2026 } = {}) {
      const side = Math.ceil(Math.sqrt(count));
      if (!(radius > 0) || 2 * radius * 1.05 * side > 1) throw new RangeError('Discs do not fit on the starting grid');
      this.count = count;
      this.radius = radius;
      this.random = makeRandom(seed);
      this.x = new Float64Array(count);
      this.y = new Float64Array(count);
      this.vx = new Float64Array(count);
      this.vy = new Float64Array(count);
      for (let i = 0; i < count; i++) {
        this.x[i] = (i % side + 0.5) / side;
        this.y[i] = (Math.floor(i / side) + 0.5) / side;
        const angle = 2 * Math.PI * this.random();
        this.vx[i] = speed * Math.cos(angle);
        this.vy[i] = speed * Math.sin(angle);
      }
      this.time = 0;
      this.collisions = 0;
      this.wallImpulse = 0;
      this.measuredFrom = 0;
      // Cached next event per disc: absolute time and partner (−1 vertical wall, −2 horizontal wall).
      this.eventTime = new Float64Array(count);
      this.partner = new Int32Array(count);
      for (let i = 0; i < count; i++) this.predict(i);
    }

    pairTime(i, j) {
      const dx = this.x[j] - this.x[i];
      const dy = this.y[j] - this.y[i];
      const dvx = this.vx[j] - this.vx[i];
      const dvy = this.vy[j] - this.vy[i];
      const approach = dx * dvx + dy * dvy;
      if (approach >= 0) return Infinity;
      const speed2 = dvx * dvx + dvy * dvy;
      const gap = dx * dx + dy * dy - 4 * this.radius * this.radius;
      const root = approach * approach - speed2 * gap;
      return root < 0 ? Infinity : Math.max(0, gap / (-approach + Math.sqrt(root)));
    }

    predict(i) {
      const { radius } = this;
      const wall = (position, velocity) => (velocity > 0 ? (1 - radius - position) / velocity
        : velocity < 0 ? (radius - position) / velocity : Infinity);
      const wallX = wall(this.x[i], this.vx[i]);
      const wallY = wall(this.y[i], this.vy[i]);
      let best = Math.min(wallX, wallY);
      let partner = wallX < wallY ? -1 : -2;
      for (let j = 0; j < this.count; j++) {
        if (j === i) continue;
        const time = this.pairTime(i, j);
        if (time < best) { best = time; partner = j; }
      }
      this.eventTime[i] = this.time + Math.max(0, best);
      this.partner[i] = partner;
    }

    drift(duration) {
      for (let i = 0; i < this.count; i++) {
        this.x[i] += this.vx[i] * duration;
        this.y[i] += this.vy[i] * duration;
      }
      this.time += duration;
    }

    advance(duration) {
      const end = this.time + duration;
      for (;;) {
        let next = 0;
        for (let i = 1; i < this.count; i++) if (this.eventTime[i] < this.eventTime[next]) next = i;
        if (this.eventTime[next] > end) break;
        const partner = this.partner[next];
        this.drift(this.eventTime[next] - this.time);
        if (partner === -1) {
          this.wallImpulse += 2 * Math.abs(this.vx[next]);
          this.vx[next] = -this.vx[next];
        } else if (partner === -2) {
          this.wallImpulse += 2 * Math.abs(this.vy[next]);
          this.vy[next] = -this.vy[next];
        } else {
          this.collide(next, partner);
        }
        // Anything that planned to meet a disc whose velocity just changed must look again.
        for (let i = 0; i < this.count; i++) {
          if (i === next || i === partner || this.partner[i] === next || (partner >= 0 && this.partner[i] === partner)) this.predict(i);
        }
        // A disc newly aimed at a neighbour can arrive before that neighbour's cached event;
        // the earlier of the two entries wins because both store the same pair time.
      }
      this.drift(end - this.time);
    }

    collide(i, j) {
      const dx = this.x[j] - this.x[i];
      const dy = this.y[j] - this.y[i];
      const distance = Math.hypot(dx, dy);
      const nx = dx / distance;
      const ny = dy / distance;
      const relative = (this.vx[j] - this.vx[i]) * nx + (this.vy[j] - this.vy[i]) * ny;
      this.vx[i] += relative * nx;
      this.vy[i] += relative * ny;
      this.vx[j] -= relative * nx;
      this.vy[j] -= relative * ny;
      this.collisions++;
    }

    get energy() {
      let sum = 0;
      for (let i = 0; i < this.count; i++) sum += this.vx[i] ** 2 + this.vy[i] ** 2;
      return sum / 2;
    }

    // Two quadratic degrees of freedom per disc, so kT = E/N.
    get temperature() { return this.energy / this.count; }

    speeds() { return Array.from(this.vx, (value, i) => Math.hypot(value, this.vy[i])); }

    // <v⁴>/<v²>²: 1 for identical speeds, 2N/(N+1) → 2 at equilibrium.
    get kurtosis() {
      let second = 0;
      let fourth = 0;
      for (let i = 0; i < this.count; i++) {
        const square = this.vx[i] ** 2 + this.vy[i] ** 2;
        second += square;
        fourth += square * square;
      }
      return this.count * fourth / (second * second);
    }

    resetPressure() {
      this.wallImpulse = 0;
      this.measuredFrom = this.time;
    }

    // Force per wall length over the measuring window, times the area open to disc centres, over NkT.
    get compressibility() {
      const elapsed = this.time - this.measuredFrom;
      if (elapsed <= 0) return null;
      const side = 1 - 2 * this.radius;
      return this.wallImpulse / (elapsed * 4 * side) * side * side / (this.count * this.temperature);
    }
  }

  const speedDensity2D = (v, kTm) => v / kTm * Math.exp(-v * v / (2 * kTm));

  // Real gases: molar mass in g/mol, T in K, speeds in m/s.
  const kTm = (molarMass, T) => constants.R * T / (molarMass * 1e-3);
  function speedDensity3D(v, molarMass, T) {
    const s = kTm(molarMass, T);
    return 4 * Math.PI * (2 * Math.PI * s) ** -1.5 * v * v * Math.exp(-v * v / (2 * s));
  }
  function characteristicSpeeds(molarMass, T) {
    const s = kTm(molarMass, T);
    return { mostProbable: Math.sqrt(2 * s), mean: Math.sqrt(8 * s / Math.PI), rms: Math.sqrt(3 * s) };
  }
  // Fraction with speed above v: erfc(x) + 2x exp(−x²)/√π, evaluated by quadrature in the tail.
  function fractionAbove(v, molarMass, T) {
    const x = v / Math.sqrt(2 * kTm(molarMass, T));
    return 4 / Math.sqrt(Math.PI) * integrate(z => z * z * Math.exp(-z * z), x, x + 8, 64);
  }

  return { HardDiscs, speedDensity2D, speedDensity3D, characteristicSpeeds, fractionAbove };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = MaxwellBoltzmann;
