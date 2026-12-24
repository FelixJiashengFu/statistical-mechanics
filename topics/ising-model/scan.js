(() => {
  const { Experiment, onsager, finiteLattice, criticalTemperature } = IsingModel;
  const { byId, setText, controls, loop, Chart, reveal } = LabKit;
  reveal();

  const temperatures = [1.6, 1.8, 2, 2.1, 2.2, 2.27, 2.35, 2.45, 2.6, 2.8, 3, 3.2, 3.4];
  const grid = Array.from({ length: 191 }, (_, i) => 1.5 + 0.0105 * i);
  const infinite = grid.map(T => [T, onsager(T)]);
  const charts = {
    heatCapacity: new Chart(byId('scan-heat-chart'), { label: '每自旋热容随温度变化', file: 'ising-heat-capacity' }),
    energy: new Chart(byId('scan-energy-chart'), { label: '每自旋能量随温度变化', file: 'ising-energy' }),
    magnetization: new Chart(byId('scan-mag-chart'), { label: '平均绝对磁化随温度变化', file: 'ising-magnetization' }),
  };
  let config;
  let finite;
  let results;
  let experiment;

  function draw() {
    const axis = { domain: [1.5, 3.5], label: 'T（J/k）', short: 'T' };
    const marks = [{ x: criticalTemperature, label: 'Tc' }];
    const measured = (value, error) => ({
      name: '模拟', slot: 1, type: 'points', data: results.map(row => [row.temperature, row[value], row.errors[error]]),
    });
    const exact = field => [
      { name: `精确，L = ${config.side}`, slot: 2, data: finite.map(([T, state]) => [T, state[field]]) },
      { name: 'Onsager，L → ∞', slot: 'ref', dash: true, data: infinite.map(([T, state]) => [T, state[field]]) },
    ];
    charts.heatCapacity.render({ x: axis, y: { domain: [0, 3.2], label: 'c/k' }, marks, series: [...exact('heatCapacity'), measured('heatCapacity', 'heatCapacity')] });
    charts.energy.render({ x: axis, y: { domain: [-2.05, -0.55], label: 'e = E/NJ' }, marks, series: [...exact('energy'), measured('meanEnergy', 'energy')] });
    charts.magnetization.render({
      x: axis, y: { domain: [0, 1.05], label: '⟨|m|⟩' }, marks,
      series: [{ name: 'Yang，L → ∞', slot: 'ref', dash: true, data: infinite.map(([T, state]) => [T, state.magnetization]) }, measured('meanAbsMagnetization', 'magnetization')],
    });
    const pull = (value, error, field) => {
      const terms = results.map(row => (row[value] - row.exact[field]) / row.errors[error]);
      return terms.length ? Math.sqrt(terms.reduce((sum, term) => sum + term * term, 0) / terms.length).toFixed(2) : '—';
    };
    setText('scan-energy', pull('meanEnergy', 'energy', 'energy'));
    setText('scan-heat', pull('heatCapacity', 'heatCapacity', 'heatCapacity'));
  }

  function reset(values) {
    animation.stop();
    config = { side: Number(values.side), algorithm: values.algorithm, seed: values.seed };
    finite = grid.map(T => [T, finiteLattice(config.side, T)]);
    results = [];
    experiment = null;
    setText('scan-status', '尚未运行。曲线已给出精确结果。');
    draw();
  }

  const animation = loop(byId('scan-run'), () => {
    if (results.length === temperatures.length) {
      results = [];
      experiment = null;
    }
    const temperature = temperatures[results.length];
    experiment ??= new Experiment({
      side: config.side, temperature, seed: config.seed + results.length, algorithm: config.algorithm,
      initial: temperature < criticalTemperature ? 'aligned' : 'random',
    });
    // Keep each frame near 12 ms so the page stays responsive on large lattices.
    const deadline = performance.now() + 12;
    while (!experiment.complete && performance.now() < deadline) experiment.advance(5);
    if (experiment.complete) {
      const { meanEnergy, meanAbsMagnetization, heatCapacity, errors } = experiment;
      results.push({ temperature, meanEnergy, meanAbsMagnetization, heatCapacity, errors, exact: finiteLattice(config.side, temperature) });
      experiment = null;
      draw();
    }
    const done = results.length === temperatures.length;
    setText('scan-status', done ? '扫描完成。换种子再跑一次，可检查误差棒是否可信。' : `正在模拟第 ${results.length + 1} / ${temperatures.length} 个温度。`);
    return !done;
  }, { run: '开始扫描', pause: '暂停扫描' });

  controls(byId('scan-controls'), {}, reset);
})();
