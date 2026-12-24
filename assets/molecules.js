// Ideal-gas partition functions of atoms and diatomic molecules from spectroscopic constants.
// Rigid rotor + harmonic oscillator evaluated with ground-level constants, 1 bar standard state.
// Shared by topics/molecular-partition-functions and topics/chemical-equilibrium.
const Molecules = (() => {
  const { constants } = typeof require === 'function' ? require('./numerics.js') : Numerics;
  const { k, h, NA, u, R, cm1ToKelvin, eVToKelvin } = constants;
  const STANDARD_PRESSURE = 1e5;

  // mass: g/mol. we, wexe, be, ae: cm^-1. electronic: [degeneracy, cm^-1].
  // Diatomic constants: Barklem & Collet (2016) tables 1 and 2, which adopt Irikura (2007) or
  // Huber & Herzberg (1979); H2, HD, D2 follow Irikura (2007). d0 in eV.
  const species = {
    He: { name: '氦', formula: 'He', mass: 4.002602, electronic: [[1, 0]] },
    Ne: { name: '氖', formula: 'Ne', mass: 20.1797, electronic: [[1, 0]] },
    Ar: { name: '氩', formula: 'Ar', mass: 39.948, electronic: [[1, 0]] },
    H: { name: '氢原子', formula: 'H', mass: 1.00794, electronic: [[2, 0]] },
    N: { name: '氮原子', formula: 'N', mass: 14.0067, electronic: [[4, 0]] },
    O: { name: '氧原子', formula: 'O', mass: 15.9994, electronic: [[5, 0], [3, 158.265], [1, 226.977]] },
    I: { name: '碘原子', formula: 'I', mass: 126.90447, electronic: [[4, 0], [2, 7602.97]] },
    H2: { name: '氢气', formula: 'H₂', mass: 2.01588, we: 4401.213, wexe: 121.336, be: 60.853, ae: 3.0622, sigma: 2, spin: { even: 1, odd: 3 }, electronic: [[1, 0]], d0: 4.478007 },
    HD: { name: '氘化氢', formula: 'HD', mass: 3.022042, we: 3813.15, wexe: 91.65, be: 45.655, ae: 1.986, sigma: 1, electronic: [[1, 0]] },
    D2: { name: '氘气', formula: 'D₂', mass: 4.028204, we: 3115.5, wexe: 61.82, be: 30.4436, ae: 1.0786, sigma: 2, spin: { even: 6, odd: 3 }, electronic: [[1, 0]] },
    N2: { name: '氮气', formula: 'N₂', mass: 28.0134, we: 2358.57, wexe: 14.324, be: 1.998241, ae: 0.017318, sigma: 2, electronic: [[1, 0]], d0: 9.75394 },
    O2: { name: '氧气', formula: 'O₂', mass: 31.9988, we: 1580.161, wexe: 11.95127, be: 1.44562, ae: 0.0159305, sigma: 2, electronic: [[3, 0], [2, 7918.1]], d0: 5.11642 },
    CO: { name: '一氧化碳', formula: 'CO', mass: 28.0101, we: 2169.7559, wexe: 13.28803, be: 1.9316023, ae: 0.01750513, sigma: 1, electronic: [[1, 0]] },
    HCl: { name: '氯化氢', formula: 'HCl', mass: 36.4609, we: 2990.9248, wexe: 52.8, be: 10.5933, ae: 0.3069985, sigma: 1, electronic: [[1, 0]] },
    Cl2: { name: '氯气', formula: 'Cl₂', mass: 70.906, we: 559.751, wexe: 2.69427, be: 0.24415, ae: 0.00151600, sigma: 2, electronic: [[1, 0]] },
    HI: { name: '碘化氢', formula: 'HI', mass: 127.91241, we: 2309.014, wexe: 39.6435, b0: 6.426365, sigma: 1, electronic: [[1, 0]], d0: 3.0541 },
    I2: { name: '碘蒸气', formula: 'I₂', mass: 253.80894, we: 214.502, wexe: 0.6147, be: 0.037372, ae: 0.0001138, sigma: 2, electronic: [[1, 0]], d0: 1.54238 },
  };

  const isDiatomic = item => item.we !== undefined;
  // Fundamental v = 0 → 1 interval and ground-level rotational constant, both as temperatures.
  const thetaVib = item => (item.we - 2 * item.wexe) * cm1ToKelvin;
  const thetaRot = item => (item.b0 === undefined ? item.be - item.ae / 2 : item.b0) * cm1ToKelvin;

  // ln q, internal energy and heat capacity (units of k) of a list of [degeneracy, energy in K].
  function levelAverages(levels, T) {
    let q = 0;
    let first = 0;
    let second = 0;
    for (const [degeneracy, energy] of levels) {
      const weight = degeneracy * Math.exp(-energy / T);
      q += weight;
      first += weight * energy;
      second += weight * energy * energy;
    }
    const mean = first / q;
    return { lnq: Math.log(q), u: mean / T, cv: (second / q - mean * mean) / (T * T) };
  }

  function rotorLevels(theta, T, include = () => 1) {
    const levels = [];
    for (let J = 0; J === 0 || J * (J + 1) * theta < 45 * T + 12 * theta; J++) {
      const weight = include(J);
      if (weight) levels.push([weight * (2 * J + 1), J * (J + 1) * theta]);
    }
    return levels;
  }

  function rotation(item, T) {
    const theta = thetaRot(item);
    if (item.spin) {
      // Full nuclear-spin statistics; dividing by the total spin degeneracy matches tabulated S°.
      const { even, odd } = item.spin;
      const result = levelAverages(rotorLevels(theta, T, J => (J % 2 ? odd : even)), T);
      return { ...result, lnq: result.lnq - Math.log(even + odd) };
    }
    const result = levelAverages(rotorLevels(theta, T), T);
    return { ...result, lnq: result.lnq - Math.log(item.sigma) };
  }

  // Harmonic oscillator measured from the v = 0 level.
  function vibration(item, T) {
    const x = thetaVib(item) / T;
    const occupied = 1 / Math.expm1(x);
    return { lnq: -Math.log(-Math.expm1(-x)), u: x * occupied, cv: x * x * occupied * (occupied + 1) };
  }

  const thermalWavelength = (massGPerMol, T) =>
    h / Math.sqrt(2 * Math.PI * massGPerMol * (1e-3 / NA) * k * T);

  // Contributions to S/R, U/RT (from the ground level) and Cv/R.
  function contributions(key, T, pressure = STANDARD_PRESSURE) {
    const item = species[key];
    if (!item || !(T > 0) || !(pressure > 0)) throw new RangeError('Unknown species or invalid state');
    const lnPerParticle = Math.log(k * T / (pressure * thermalWavelength(item.mass, T) ** 3));
    const parts = { translation: { lnq: lnPerParticle, u: 1.5, cv: 1.5, s: lnPerParticle + 2.5 } };
    const add = (name, value) => { parts[name] = { ...value, s: value.lnq + value.u }; };
    if (isDiatomic(item)) {
      add('rotation', rotation(item, T));
      add('vibration', vibration(item, T));
    }
    add('electronic', levelAverages(item.electronic.map(([g, energy]) => [g, energy * cm1ToKelvin]), T));
    return parts;
  }

  function thermo(key, T, pressure = STANDARD_PRESSURE) {
    const parts = contributions(key, T, pressure);
    const total = field => Object.values(parts).reduce((sum, part) => sum + part[field], 0);
    return {
      parts,
      entropy: R * total('s'),                       // J/(mol K)
      cp: R * (total('cv') + 1),                     // J/(mol K)
      enthalpy: R * T * (total('u') + 1),            // H(T) − H(0), J/mol
      lnq: total('lnq'),                             // ln(q°/N) from the ground level
    };
  }

  // Heat capacity of rotation (units of R) for the spin isomers of a homonuclear molecule.
  function spinIsomers(key, T) {
    const item = species[key];
    const theta = thetaRot(item);
    const evenOnly = levelAverages(rotorLevels(theta, T, J => (J % 2 ? 0 : 1)), T);
    const oddOnly = levelAverages(rotorLevels(theta, T, J => (J % 2 ? 1 : 0)), T);
    const { even, odd } = item.spin;
    const equilibrium = levelAverages(rotorLevels(theta, T, J => (J % 2 ? odd : even)), T);
    const evenFraction = 1 / (1 + odd / even * Math.exp(oddOnly.lnq - evenOnly.lnq));
    const frozen = even / (even + odd);
    return {
      even: evenOnly.cv, odd: oddOnly.cv, equilibrium: equilibrium.cv,
      frozen: frozen * evenOnly.cv + (1 - frozen) * oddOnly.cv,
      evenFraction,
    };
  }

  // Zero-point level above the potential minimum, cm^-1, without the small Y00 term.
  const zeroPoint = key => species[key].we / 2 - species[key].wexe / 4;

  // products and reactants as { key: coefficient }. energy: ΔE0 in K.
  const reactions = {
    iodine: { label: 'I₂ ⇌ 2 I', nu: { I2: -1, I: 2 }, energy: species.I2.d0 * eVToKelvin, atoms: true },
    hydrogen: { label: 'H₂ ⇌ 2 H', nu: { H2: -1, H: 2 }, energy: species.H2.d0 * eVToKelvin, atoms: true },
    oxygen: { label: 'O₂ ⇌ 2 O', nu: { O2: -1, O: 2 }, energy: species.O2.d0 * eVToKelvin, atoms: true },
    nitrogen: { label: 'N₂ ⇌ 2 N', nu: { N2: -1, N: 2 }, energy: species.N2.d0 * eVToKelvin, atoms: true },
    hydrogenIodide: { label: 'H₂ + I₂ ⇌ 2 HI', nu: { H2: -1, I2: -1, HI: 2 }, energy: (species.H2.d0 + species.I2.d0 - 2 * species.HI.d0) * eVToKelvin },
    exchange: { label: 'H₂ + D₂ ⇌ 2 HD', nu: { H2: -1, D2: -1, HD: 2 }, energy: (2 * zeroPoint('HD') - zeroPoint('H2') - zeroPoint('D2')) * cm1ToKelvin },
  };

  function equilibrium(name, T) {
    const { nu, energy } = reactions[name];
    let lnK = -energy / T;
    let enthalpy = R * energy;
    let entropy = 0;
    for (const [key, coefficient] of Object.entries(nu)) {
      const state = thermo(key, T);
      lnK += coefficient * state.lnq;
      enthalpy += coefficient * state.enthalpy;
      entropy += coefficient * state.entropy;
    }
    return { lnK, K: Math.exp(lnK), enthalpy, entropy, gibbs: -R * T * lnK };
  }

  // Degree of dissociation of X2 ⇌ 2X at total pressure p, from K = 4α²/(1 − α²) · p/p°.
  function dissociation(name, T, pressure = STANDARD_PRESSURE) {
    if (!reactions[name].atoms) throw new RangeError('Only X2 ⇌ 2X has a degree of dissociation here');
    const { K } = equilibrium(name, T);
    const ratio = K / (K + 4 * pressure / STANDARD_PRESSURE);
    return Math.sqrt(ratio);
  }

  return { species, reactions, STANDARD_PRESSURE, isDiatomic, thetaVib, thetaRot, thermalWavelength, contributions, thermo, spinIsomers, zeroPoint, equilibrium, dissociation };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Molecules;
