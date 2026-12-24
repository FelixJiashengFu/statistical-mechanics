(() => {
  const { occupation, bose, fermi, phaseSpaceDensity, condensationTemperature, fermiTemperature, thermalWavelength } = QuantumGases;
  const { byId, setText, format, controls, Chart, reveal } = LabKit;
  const { u } = Numerics.constants;
  reveal();

  const occupationChart = new Chart(byId('occupation-chart'), { label: '三种统计的平均占据数', file: 'occupation' });
  controls(byId('occupation-controls'), { x: value => value.toFixed(2) }, ({ x }) => {
    const grid = Array.from({ length: 200 }, (_, i) => -4 + 9 * i / 199);
    const line = (kind, name, slot, dash) => ({ name, slot, dash, data: grid.map(value => [value, occupation[kind](value)]) });
    occupationChart.render({
      x: { domain: [-4, 5], label: '(ε − μ)/kT', format: value => value.toFixed(2) },
      y: { domain: [0, 3], label: '平均占据数 ⟨n⟩' },
      marks: [{ x }],
      series: [line('bose', 'Bose–Einstein', 1), line('fermi', 'Fermi–Dirac', 2), line('classical', 'Maxwell–Boltzmann', 'ref', true)],
    });
    setText('n-bose', format(occupation.bose(x)));
    setText('n-fermi', format(occupation.fermi(x)));
    setText('n-classical', format(occupation.classical(x)));
  });

  const muChart = new Chart(byId('mu-chart'), { label: '化学势随约化温度变化', file: 'chemical-potential' });
  const cvChart = new Chart(byId('cv-chart'), { label: '定容热容随约化温度变化', file: 'heat-capacity' });
  const grid = Array.from({ length: 121 }, (_, i) => (i === 0 ? 0.01 : 3 * i / 120));
  const boseRows = grid.map(t => [t, bose(t)]);
  const fermiRows = grid.map(t => [t, fermi(t)]);
  controls(byId('gas-controls'), { t: value => value.toFixed(2) }, ({ t }) => {
    const pick = (rows, field) => rows.map(([x, state]) => [x, state[field]]);
    muChart.render({
      x: { domain: [0, 3], label: 'T/Tc（玻色）或 T/TF（费米）', short: 't' },
      y: { domain: [-3, 1.3], label: 'μ/kTc 或 μ/εF' },
      marks: [{ x: t }, { y: 0 }],
      series: [{ name: '玻色气体', slot: 1, data: pick(boseRows, 'mu') }, { name: '费米气体', slot: 2, data: pick(fermiRows, 'mu') }],
    });
    cvChart.render({
      x: { domain: [0, 3], label: 'T/Tc（玻色）或 T/TF（费米）', short: 't' },
      y: { domain: [0, 2.1], label: 'Cv/Nk' },
      marks: [{ x: t }, { y: 1.5, label: '经典值 3/2' }],
      series: [{ name: '玻色气体', slot: 1, data: pick(boseRows, 'cv') }, { name: '费米气体', slot: 2, data: pick(fermiRows, 'cv') }],
    });
    const [b, f] = [bose(t), fermi(t)];
    setText('condensed', `${(100 * b.condensed).toFixed(1)}%`);
    setText('cv-bose', format(b.cv));
    setText('cv-fermi', format(f.cv));
    setText('mu-fermi', format(f.mu));
    setText('sommerfeld', t <= 0.5 ? format(Math.PI ** 2 / 2 * t) : '—');
    setText('u-fermi', format(f.energy));
  });

  const particles = { electron: 9.1093837139e-31 / u, he3: 3.0160293, he4: 4.002602, na23: 22.98976928, rb87: 86.909180527, n2: 28.0134 };
  controls(byId('real-controls'), { logn: value => `${format(10 ** value, 2)} m⁻³`, logT: value => `${format(10 ** value, 3)} K` }, ({ particle, logn, logT }) => {
    const mass = particles[particle] * u;
    const n = 10 ** logn;
    const T = 10 ** logT;
    const fermion = particle === 'electron' || particle === 'he3';
    const D = phaseSpaceDensity(n, mass, T);
    const scale = fermion ? fermiTemperature(n, mass, 2) : condensationTemperature(n, mass, 1);
    setText('wavelength', `${format(thermalWavelength(mass, T) * 1e9, 3)} nm`);
    setText('spacing', `${format(n ** (-1 / 3) * 1e9, 3)} nm`);
    setText('psd', format(D, 3));
    setText('scale-label', fermion ? 'Fermi 温度 TF' : '理想气体凝聚温度 Tc');
    setText('scale', `${format(scale, 3)} K`);
    setText('verdict', D < 0.05 ? '经典近似很好' : D < 2.612 ? '量子修正已可测量' : fermion ? '简并费米气体' : '低于凝聚温度');
  });
})();
