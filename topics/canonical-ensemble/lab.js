(() => {
  const { solve, spectra } = Canonical;
  const { byId, setText, format, controls, Chart, reveal } = LabKit;
  reveal();

  const levelsChart = new Chart(byId('levels-chart'), { label: '各能级的占据概率', file: 'populations' });
  const heatChart = new Chart(byId('heat-chart'), { label: '热容随约化温度的变化', file: 'heat-capacity' });
  const stateChart = new Chart(byId('state-chart'), { label: '能量、熵和 Helmholtz 自由能随约化温度的变化', file: 'state-functions' });
  const kinds = { twoLevel: '二能级', threeLevel: '等距三能级', oscillator: '谐振子', rotor: '线性转子' };
  const unit = { twoLevel: 'ε', threeLevel: 'ε', oscillator: 'ε = ħω', rotor: 'ε = ħ²/2I' };
  const grid = Array.from({ length: 160 }, (_, i) => 0.04 * 100 ** (i / 159));

  controls(byId('controls'), {
    logT: value => format(10 ** value, 3),
    degeneracy: value => `${value} : 1`,
  }, ({ kind, logT, degeneracy, inverted }) => {
    const form = byId('controls');
    const bounded = kind === 'twoLevel' || kind === 'threeLevel';
    form.elements.degeneracy.disabled = kind !== 'twoLevel';
    form.elements.inverted.disabled = !bounded;
    const sign = inverted && bounded ? -1 : 1;
    const t = sign * 10 ** logT;
    const options = { degeneracy };
    const now = solve(kind, t, options);
    const curve = grid.map(value => [value, solve(kind, value, options)]);
    const levels = spectra[kind]({ ...options, t: Math.abs(t) });
    const shown = Math.min(levels.length, bounded ? levels.length : 14);

    levelsChart.render({
      x: { domain: [-0.6, shown - 0.4], label: kind === 'rotor' ? '转动量子数 J' : '能级编号', format: String, ticks: levels.slice(0, shown).map((_, i) => i) },
      y: { domain: [0, 1.05], label: '占据概率（含简并度）' },
      series: [{ name: '占据概率', slot: 1, type: 'bars', width: 0.7, data: now.populations.slice(0, shown).map((p, i) => [i, p]) }],
    });
    const top = Math.max(...curve.map(([, state]) => state.heatCapacity));
    heatChart.render({
      x: { domain: [0.04, 4], log: true, label: `kT/ε（${unit[kind]}）`, short: 'kT/ε' },
      y: { domain: [0, 1.15 * top], label: 'C/k' },
      marks: t > 0 ? [{ x: t, label: '当前温度' }] : [],
      series: [{ name: kinds[kind], slot: 1, data: curve.map(([x, state]) => [x, state.heatCapacity]) }],
    });
    const values = curve.flatMap(([, { energy, entropy, freeEnergy }]) => [energy, entropy, freeEnergy]);
    stateChart.render({
      x: { domain: [0.04, 4], log: true, label: `kT/ε（${unit[kind]}）`, short: 'kT/ε' },
      y: { domain: [Math.min(...values) * 1.05, Math.max(...values) * 1.08], label: 'U/ε、S/k、F/ε' },
      marks: t > 0 ? [{ x: t }] : [],
      series: [
        { name: 'U/ε', slot: 1, data: curve.map(([x, state]) => [x, state.energy]) },
        { name: 'S/k', slot: 2, data: curve.map(([x, state]) => [x, state.entropy]) },
        { name: 'F/ε', slot: 3, data: curve.map(([x, state]) => [x, state.freeEnergy]) },
      ],
    });

    setText('t-now', format(t, 3));
    setText('lnz', format(now.logZ));
    setText('energy', format(now.energy));
    setText('entropy', format(now.entropy));
    setText('free', format(now.freeEnergy));
    setText('spread', format(Math.sqrt(now.variance)));
    setText('heat', format(now.heatCapacity));
    const step = 1e-4 * Math.abs(t);
    const slope = (solve(kind, t + step, options).energy - solve(kind, t - step, options).energy) / (2 * step);
    setText('heat-slope', format(slope));
  });
})();
