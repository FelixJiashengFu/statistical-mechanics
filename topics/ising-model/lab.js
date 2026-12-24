(() => {
  const { Experiment, finiteLattice } = IsingModel;
  const byId = id => document.getElementById(id);
  const settings = byId('settings');
  const run = byId('run');
  const step = byId('step');
  const exportButton = byId('export');
  const phase = byId('phase');
  const current = byId('current');
  const lattice = byId('lattice');
  const trace = byId('trace');
  const latticeContext = lattice.getContext('2d');
  const traceContext = trace.getContext('2d');
  const stats = {
    sweeps: byId('sweeps'),
    samples: byId('samples'),
    energy: byId('energy'),
    magnetization: byId('magnetization'),
    meanEnergy: byId('mean-energy'),
    meanAbsMagnetization: byId('mean-abs-m'),
    heat: byId('heat'),
    exactEnergy: byId('exact-energy'),
    exactHeat: byId('exact-heat'),
    tau: byId('tau'),
  };
  const theme = getComputedStyle(document.documentElement);
  const up = theme.getPropertyValue('--spin-up').trim();
  const down = theme.getPropertyValue('--spin-down').trim();
  let experiment;
  let frame = null;
  let errors = null;

  function text(element, value) {
    if (element.textContent !== value) element.textContent = value;
  }

  function drawLattice() {
    if (!latticeContext) return;
    const { side, spins } = experiment.lattice;
    const size = lattice.width / side;
    latticeContext.fillStyle = down;
    latticeContext.fillRect(0, 0, lattice.width, lattice.height);
    latticeContext.fillStyle = up;
    for (let index = 0; index < spins.length; index++) {
      if (spins[index] === 1) {
        const row = Math.floor(index / side);
        const column = index % side;
        const left = Math.round(column * size);
        const top = Math.round(row * size);
        latticeContext.fillRect(left, top, Math.round((column + 1) * size) - left,
          Math.round((row + 1) * size) - top);
      }
    }
  }

  function drawTrace() {
    if (!traceContext) return;
    const width = trace.clientWidth;
    const height = trace.clientHeight;
    if (width < 80 || height < 80) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * dpr);
    const pixelHeight = Math.round(height * dpr);
    if (trace.width !== pixelWidth || trace.height !== pixelHeight) {
      trace.width = pixelWidth;
      trace.height = pixelHeight;
    }
    traceContext.setTransform(dpr, 0, 0, dpr, 0, 0);
    traceContext.clearRect(0, 0, width, height);
    const left = 32;
    const right = width - 24;
    const top = 15;
    const bottom = height - 25;
    const maxSweep = experiment.warmup + experiment.limit * experiment.interval;
    const x = sweep => left + sweep / maxSweep * (right - left);
    const y = magnetization => bottom - (magnetization + 1) / 2 * (bottom - top);
    traceContext.font = '12px system-ui';
    traceContext.fillStyle = theme.getPropertyValue('--muted').trim();
    traceContext.strokeStyle = theme.getPropertyValue('--line').trim();
    traceContext.lineWidth = 1;
    traceContext.textAlign = 'right';
    traceContext.textBaseline = 'middle';
    for (const value of [1, 0, -1]) {
      traceContext.fillText(String(value), left - 7, y(value));
      traceContext.beginPath();
      traceContext.moveTo(left, y(value));
      traceContext.lineTo(right, y(value));
      traceContext.stroke();
    }
    traceContext.textAlign = 'center';
    traceContext.textBaseline = 'top';
    for (const sweep of [0, maxSweep / 2, maxSweep]) {
      traceContext.fillText(String(sweep), x(sweep), bottom + 8);
    }
    const { samples } = experiment;
    const lineColor = theme.getPropertyValue('--green').trim();
    traceContext.strokeStyle = lineColor;
    traceContext.fillStyle = lineColor;
    traceContext.beginPath();
    for (const sample of samples) {
      traceContext.lineTo(x(sample.sweep), y(sample.magnetizationPerSpin));
    }
    traceContext.stroke();
    if (samples.length === 1) {
      const sample = samples[0];
      traceContext.beginPath();
      traceContext.arc(x(sample.sweep), y(sample.magnetizationPerSpin), 3, 0, 2 * Math.PI);
      traceContext.fill();
    }
  }

  function render() {
    const { lattice: grid, samples } = experiment;
    const count = samples.length;
    const fixed = value => value.toFixed(4);
    text(stats.sweeps, String(grid.sweeps));
    text(stats.samples, String(count));
    text(stats.energy, fixed(grid.energy / grid.count));
    text(stats.magnetization, fixed(grid.magnetization / grid.count));
    // The autocorrelation sum is quadratic in the sample count, so refresh it only when paused or done.
    if (frame === null) errors = experiment.errors;
    const spread = name => (errors && frame === null ? ` ± ${errors[name].toFixed(4)}` : '');
    text(stats.meanEnergy, count ? fixed(experiment.meanEnergy) + spread('energy') : '—');
    text(stats.meanAbsMagnetization, count ? fixed(experiment.meanAbsMagnetization) + spread('magnetization') : '—');
    text(stats.heat, count >= 2 ? fixed(experiment.heatCapacity) + spread('heatCapacity') : '—');
    text(stats.tau, errors && frame === null ? errors.magnetizationTime.toFixed(1) : '—');
    if (experiment.complete) {
      text(phase, '本轮采样完成。可下载 CSV，或应用参数开始新一轮。');
    } else if (count > 0) {
      text(phase, '已进入采样阶段，每 5 次扫描记录一组。');
    } else if (grid.sweeps >= experiment.warmup) {
      text(phase, '预热完成，等待首组样本。');
    } else {
      text(phase, '预热阶段，前 400 次扫描不记录样本。');
    }
    exportButton.disabled = count === 0;
    run.disabled = experiment.complete;
    step.disabled = experiment.complete || frame !== null;
    text(run, frame === null ? '运行' : '暂停');
    drawLattice();
    drawTrace();
  }

  function pause() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  }

  function advanceFrame() {
    experiment.advance(8);
    frame = experiment.complete ? null : requestAnimationFrame(advanceFrame);
    render();
  }

  function reset() {
    const form = new FormData(settings);
    const config = {
      side: Number(form.get('side')),
      temperature: Number(form.get('temperature')),
      seed: Number(form.get('seed')),
      initial: form.get('initial'),
      algorithm: form.get('algorithm'),
    };
    const next = new Experiment(config);
    pause();
    experiment = next;
    const initial = config.initial === 'random' ? '随机初态' : '全向上初态';
    const algorithm = config.algorithm === 'wolff' ? 'Wolff' : 'Metropolis';
    current.textContent = `本轮：L = ${config.side} · T = ${config.temperature} · 种子 ${config.seed} · ${initial} · ${algorithm}`;
    const exact = finiteLattice(config.side, config.temperature);
    text(stats.exactEnergy, exact.energy.toFixed(4));
    text(stats.exactHeat, exact.heatCapacity.toFixed(4));
    render();
  }

  settings.addEventListener('submit', event => {
    event.preventDefault();
    reset();
  });
  run.addEventListener('click', () => {
    if (frame === null) frame = requestAnimationFrame(advanceFrame);
    else pause();
    render();
  });
  step.addEventListener('click', () => {
    experiment.advance(50);
    render();
  });
  exportButton.addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([experiment.csv()], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `ising-L${experiment.config.side}-T${experiment.config.temperature}-seed${experiment.config.seed}-${experiment.config.algorithm}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  byId('interactive-lab').hidden = false;
  reset();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', drawTrace);
  if (typeof ResizeObserver === 'function') new ResizeObserver(drawTrace).observe(trace);
})();
