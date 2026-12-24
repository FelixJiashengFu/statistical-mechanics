(() => {
  const { deltaF, trajectory, sample, meanWork, jarzynski, summary } = NonequilibriumWork;
  const { byId, setText, format, controls, Chart, reveal } = LabKit;
  const { makeRandom } = Numerics;
  reveal();

  const workChart = new Chart(byId('work-chart'), { label: '正向与反向过程的功分布', file: 'work-distribution' });
  const pathChart = new Chart(byId('path-chart'), { label: '若干条粒子轨迹', file: 'trajectories', height: 240 });
  const estimateChart = new Chart(byId('estimate-chart'), { label: '自由能估计随样本数收敛', file: 'jarzynski-convergence', height: 260 });
  const STEPS = 100;

  function histogram(values, low, high, bins) {
    const width = (high - low) / bins;
    const counts = new Array(bins).fill(0);
    for (const value of values) {
      const bin = Math.floor((value - low) / width);
      if (bin >= 0 && bin < bins) counts[bin]++;
    }
    return { width, rows: counts.map((count, i) => [low + (i + 0.5) * width, count / (values.length * width)]) };
  }

  controls(byId('controls'), {
    ratio: value => value.toFixed(1), logDuration: value => `${format(10 ** value, 2)} γ/k₀`, count: value => value.toLocaleString('en-US'),
  }, ({ ratio, logDuration, count, seed }) => {
    const protocol = { ratio, duration: 10 ** logDuration, steps: STEPS };
    const exact = deltaF(ratio);
    const forward = sample(protocol, count, seed);
    const reverse = sample(protocol, count, seed + 1, true).map(work => -work);
    const sorted = [...forward, ...reverse].sort((a, b) => a - b);
    const low = 0;
    const high = Math.max(sorted[Math.floor(0.99 * sorted.length)], 2 * exact);
    const [f, r] = [histogram(forward, low, high, 36), histogram(reverse, low, high, 36)];
    const top = Math.max(...[...f.rows, ...r.rows].map(([, value]) => value));
    const { mean, error } = summary(forward);
    const estimate = jarzynski(forward);

    workChart.render({
      x: { domain: [low, high], label: '功 W/kT', short: 'W/kT' },
      y: { domain: [0, 1.12 * top], label: '概率密度' },
      marks: [{ x: exact, label: 'ΔF' }, { x: mean, label: '⟨W⟩', row: 1 }],
      series: [
        { name: '正向 P(W)', slot: 1, type: 'bars', width: f.width, data: f.rows },
        { name: '反向 P(−W)', slot: 2, data: r.rows },
      ],
    });

    const random = makeRandom(seed);
    const paths = Array.from({ length: 4 }, () => {
      const path = [];
      trajectory(protocol, random, false, path);
      return path;
    });
    const envelope = sign => Array.from({ length: STEPS + 1 }, (_, i) => [i * protocol.duration / STEPS, sign / Math.sqrt(1 + (ratio - 1) * i / STEPS)]);
    pathChart.render({
      x: { domain: [0, protocol.duration], label: '时间（γ/k₀）', short: 't' },
      y: { domain: [-3.2, 3.2], label: '位置 x（√(kT/k₀)）' },
      series: [
        ...paths.map((path, i) => ({ name: `轨迹 ${i + 1}`, slot: i + 1, data: path.map(([time, x]) => [time, x]) })),
        { name: '当前刚度的 ±σ', slot: 'ref', dash: true, data: envelope(1) },
        { name: '', slot: 'ref', dash: true, data: envelope(-1) },
      ],
    });

    const sizes = Array.from({ length: 60 }, (_, i) => Math.max(1, Math.round(count ** (i / 59))));
    const unique = [...new Set(sizes)];
    let sumWork = 0;
    let sumWeight = 0;
    let used = 0;
    const averages = [];
    const estimates = [];
    for (const size of unique) {
      for (; used < size; used++) {
        sumWork += forward[used];
        sumWeight += Math.exp(-forward[used]);
      }
      averages.push([size, sumWork / size]);
      estimates.push([size, -Math.log(sumWeight / size)]);
    }
    const shown = [...averages, ...estimates].filter(([size]) => size >= 10).map(([, value]) => value);
    estimateChart.render({
      x: { domain: [1, count], log: true, label: '使用的轨迹数（对数刻度）', short: '轨迹数', format: String },
      y: { domain: [Math.min(0, ...shown), 1.15 * Math.max(...shown, exact)], label: '自由能估计 /kT' },
      marks: [{ y: exact, label: '精确 ΔF' }],
      series: [
        { name: 'Jarzynski：−ln⟨e^(−W)⟩', slot: 4, data: estimates },
        { name: '平均功 ⟨W⟩', slot: 1, data: averages },
      ],
    });

    setText('delta-f', `${format(exact)} kT`);
    setText('mean-work', `${format(mean)} ± ${format(error, 2)}`);
    setText('exact-work', format(meanWork(protocol)));
    setText('dissipated', format(meanWork(protocol) - exact, 3));
    setText('jarzynski', `${format(estimate.estimate)} ± ${format(estimate.error, 2)}`);
    setText('violations', `${(100 * forward.filter(work => work < exact).length / forward.length).toFixed(1)}%`);
  });
})();
