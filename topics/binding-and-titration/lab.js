(() => {
  const { statistics, independent, ring, mwc, halfSaturation, acids, protonation, bufferCapacity, baseAdded } = Binding;
  const { byId, setText, format, controls, Chart, reveal } = LabKit;
  reveal();

  const curveChart = new Chart(byId('curve-chart'), { label: '饱和度随配体活度变化', file: 'binding-curve' });
  const speciesChart = new Chart(byId('species-chart'), { label: '结合不同数目配体的分子占比', file: 'ligation-states' });
  const form = byId('controls');
  controls(form, {
    sites: String,
    coupling: value => `${value.toFixed(1)} kT`,
    logL: value => (10 ** value).toLocaleString('en-US'),
    c: value => value.toFixed(3),
  }, ({ model, sites, coupling, logL, c }) => {
    form.elements.coupling.disabled = model !== 'ring';
    form.elements.logL.disabled = form.elements.c.disabled = model !== 'mwc';
    form.elements.sites.min = model === 'ring' ? 3 : 1;
    const count = model === 'ring' ? Math.max(3, sites) : sites;
    const betas = model === 'ring' ? ring(count, coupling) : model === 'mwc' ? mwc(count, 10 ** logL, c) : independent(count);
    const half = halfSaturation(betas);
    const grid = Array.from({ length: 160 }, (_, i) => 0.01 * 1e4 ** (i / 159));
    const rows = grid.map(x => [x, statistics(betas, Math.log(x * half))]);
    curveChart.render({
      x: { domain: [0.01, 100], log: true, label: '配体活度 x / x₅₀（对数刻度）', short: 'x/x₅₀' },
      y: { domain: [0, 1.05], label: '饱和度 θ' },
      marks: [{ x: 1, label: '半饱和' }],
      series: [
        { name: '当前模型', slot: 1, data: rows.map(([x, state]) => [x, state.saturation]) },
        { name: '独立位点（Langmuir）', slot: 'ref', dash: true, data: grid.map(x => [x, x / (1 + x)]) },
      ],
    });
    const now = statistics(betas, Math.log(half));
    speciesChart.render({
      x: { domain: [-0.6, count + 0.6], label: '已结合的配体数 j（半饱和时）', short: 'j', format: String, ticks: betas.map((_, j) => j) },
      y: { domain: [0, 1.15 * Math.max(...now.populations)], label: '分子占比' },
      series: [{ name: '占比', slot: 2, type: 'bars', width: 0.7, data: now.populations.map((p, j) => [j, p]) }],
    });
    const steepest = rows.reduce((best, [, state]) => Math.max(best, state.hill), now.hill);
    setText('hill', now.hill.toFixed(3));
    setText('hill-max', steepest.toFixed(3));
    setText('variance', format(now.variance));
    setText('variance-free', format(count / 4));
    // Oxygen released from lungs (100 mmHg) to tissue if x₅₀ corresponds to 27 mmHg.
    const at = pressure => statistics(betas, Math.log(pressure / 27 * half)).saturation;
    setText('rest', `${(100 * (at(100) - at(40))).toFixed(1)}%`);
    setText('exercise', `${(100 * (at(100) - at(20))).toFixed(1)}%`);
  });

  const titration = new Chart(byId('titration-chart'), { label: '滴定曲线：pH 随加入强碱的当量数变化', file: 'titration' });
  const capacity = new Chart(byId('capacity-chart'), { label: '缓冲容量随 pH 变化', file: 'buffer-capacity' });
  const forms = new Chart(byId('forms-chart'), { label: '各质子化形态占比随 pH 变化', file: 'species' });
  controls(byId('acid-controls'), { pH: value => value.toFixed(2), logC: value => `${format(10 ** value, 2)} mol/L` }, ({ acid: key, pH, logC }) => {
    const acid = acids[key];
    const concentration = 10 ** logC;
    const protons = acid.pKa.length;
    const grid = Array.from({ length: 281 }, (_, i) => i * 0.05);
    const added = grid.map(value => [baseAdded(acid, concentration, value), value]).filter(([x]) => x >= 0 && x <= protons + 1);
    titration.render({
      x: { domain: [0, protons + 1], label: '加入强碱 / 酸（摩尔比）', short: '当量' },
      y: { domain: [0, 14], label: 'pH', ticks: [0, 2, 4, 6, 8, 10, 12, 14], format: value => value.toFixed(2) },
      marks: [{ y: pH, label: '当前 pH' }],
      series: [{ name: 'pH', slot: 1, data: added }],
    });
    const beta = grid.map(value => [value, bufferCapacity(acid, concentration, value)]);
    const variance = grid.map(value => [value, Math.LN10 * concentration * protonation(acid, value).variance]);
    const top = Math.max(...variance.map(([, value]) => value));
    capacity.render({
      x: { domain: [0, 14], label: 'pH', format: value => value.toFixed(2) },
      y: { domain: [0, 1.6 * top], label: '缓冲容量 β，mol/L' },
      marks: [{ x: pH }],
      series: [
        { name: '总缓冲容量', slot: 1, data: beta },
        { name: 'ln10 · C · Var(n)', slot: 2, dash: true, data: variance },
      ],
    });
    forms.render({
      x: { domain: [0, 14], label: 'pH', format: value => value.toFixed(2) },
      y: { domain: [0, 1.05], label: '形态占比' },
      marks: [{ x: pH }],
      series: Array.from({ length: protons + 1 }, (_, j) => ({
        name: `${j} 个质子`, slot: j + 1, data: grid.map(value => [value, protonation(acid, value).populations[j]]),
      })),
    });
    const now = protonation(acid, pH);
    setText('mean-protons', now.mean.toFixed(3));
    setText('charge', LabKit.format(acid.charge - (protons - now.mean), 3));
    setText('proton-variance', format(now.variance, 3));
    setText('beta', `${format(bufferCapacity(acid, concentration, pH), 3)} mol/L`);
  });
})();
