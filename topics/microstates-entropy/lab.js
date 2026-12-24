(() => {
  const { distribution, moments, temperature, logMultiplicity, Exchange } = EinsteinSolids;
  const { byId, setText, format, formatPower, controls, loop, Chart, reveal } = LabKit;
  reveal();

  const shape = new Chart(byId('shape-chart'), { label: 'A 分得能量份额的概率分布', file: 'energy-share' });
  const entropy = new Chart(byId('entropy-chart'), { label: '两块固体的熵与总熵随能量分配的变化', file: 'entropy-share' });
  const history = new Chart(byId('history-chart'), { label: '随机交换过程中 A 的能量份额', file: 'exchange-history', height: 240 });
  const percent = value => `${(100 * value).toFixed(1)}%`;
  const LIMIT = 500;
  let state;

  function drawHistory() {
    const { mean, sigma, quanta, trace } = state;
    history.render({
      x: { domain: [0, LIMIT], label: '时间（每格 2N 次尝试）', short: '时间' },
      y: { domain: [0, 1], label: 'A 的能量份额', format: percent },
      marks: [
        { y: mean / quanta, label: '平衡均值' },
        { y: Math.min(1, (mean + 2 * sigma) / quanta) },
        { y: Math.max(0, (mean - 2 * sigma) / quanta) },
      ],
      series: [{ name: 'A 的份额', slot: 1, data: trace }],
    });
  }

  function update({ sizeA, sizeB, density, seed }) {
    animation.stop();
    const quanta = Math.round(density * (sizeA + sizeB));
    const rows = distribution(sizeA, sizeB, quanta);
    const { mean, variance } = moments(sizeA, sizeB, quanta);
    const sigma = Math.sqrt(variance);
    const peak = rows.reduce((best, row) => (row.entropy > best.entropy ? row : best));
    const stride = Math.max(1, Math.floor(rows.length / 400));
    const near = rows.filter(row => row.qA % stride === 0 || Math.abs(row.qA - mean) < 6 * sigma);

    shape.render({
      x: { domain: [0, 1], label: 'A 的能量份额', format: percent },
      y: { domain: [0, 1.08], label: '概率（峰值取 1）' },
      marks: [{ x: sizeA / (sizeA + sizeB), label: '平均份额' }],
      series: [{ name: '相对概率', slot: 1, data: near.map(row => [row.qA / quanta, row.probability / peak.probability]) }],
    });
    const thin = rows.filter(row => row.qA % stride === 0);
    entropy.render({
      x: { domain: [0, 1], label: 'A 的能量份额', format: percent },
      y: { domain: [0, 1.08 * peak.entropy], label: 'S/k' },
      marks: [{ x: peak.qA / quanta, label: '总熵最大' }],
      series: [
        { name: 'A 的熵', slot: 1, data: thin.map(row => [row.qA / quanta, row.entropyA]) },
        { name: 'B 的熵', slot: 2, data: thin.map(row => [row.qA / quanta, row.entropyB]) },
        { name: '总熵', slot: 4, data: thin.map(row => [row.qA / quanta, row.entropy]) },
      ],
    });

    setText('quanta', quanta);
    setText('mean', format(mean));
    setText('sigma', format(sigma, 3));
    setText('relative', percent(sigma / mean));
    const temperatureOf = (size, q) => (q >= 1 ? format(temperature(size, q), 4) : '—');
    setText('temp-a', temperatureOf(sizeA, peak.qA));
    setText('temp-b', temperatureOf(sizeB, quanta - peak.qA));
    const all = (logMultiplicity(sizeA, quanta) - logMultiplicity(sizeA + sizeB, quanta)) / Math.LN10;
    setText('all-in-a', formatPower(all));

    state = {
      mean, sigma, quanta, trace: [[0, 1]], tick: 0,
      system: new Exchange({ sizeA, sizeB, quanta, seed }),
    };
    drawHistory();
  }

  const animation = loop(byId('run'), () => {
    const { system, quanta, trace } = state;
    system.advance(2 * system.total);
    state.tick++;
    trace.push([state.tick, system.qA / quanta]);
    drawHistory();
    return state.tick < LIMIT;
  }, { run: '开始交换' });

  const form = controls(byId('controls'), {
    sizeA: value => value, sizeB: value => value, density: value => value.toFixed(1),
  }, update);
  byId('reset').addEventListener('click', () => form.refresh());
})();
