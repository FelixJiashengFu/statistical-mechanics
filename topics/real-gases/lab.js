(() => {
  const { potentials, secondVirial, reducedB2, boyle, b0, argon, vdwPressure, spinodal, coexistence } = RealGases;
  const { byId, setText, format, controls, Chart, reveal } = LabKit;
  const R = Numerics.constants.R;
  // Tegeler, Span & Wagner (1999) equation of state for argon, evaluated with CoolProp 8.1.0: [T/K, B₂/(cm³/mol)].
  const reference = [[100, -182.76], [120, -130.88], [150, -86.30], [200, -47.96], [250, -27.65], [300, -15.18], [400, -0.85], [500, 7.01], [600, 11.87], [700, 15.13]];
  // Same equation of state: [T/Tc, p/pc, v_liquid/vc, v_gas/vc] at saturation.
  const saturation = [[0.6, 0.02859, 0.38923, 69.38972], [0.7, 0.10051, 0.41984, 21.58609], [0.8, 0.2571, 0.46249, 8.63557], [0.9, 0.53918, 0.53357, 3.82522], [0.95, 0.74235, 0.60101, 2.476]];
  reveal();

  const potentialChart = new Chart(byId('potential-chart'), { label: '分子对势能与 Mayer 函数', file: 'pair-potential' });
  const virialChart = new Chart(byId('virial-chart'), { label: '第二维里系数随温度变化', file: 'second-virial' });
  controls(byId('virial-controls'), {
    epsilon: value => `${value} K`, sigma: value => `${value.toFixed(2)} Å`, T: value => `${value} K`,
  }, ({ kind, epsilon, sigma, T }) => {
    const parameters = { epsilon, sigma, lambda: 1.5 };
    const B = value => secondVirial(kind, value, parameters);
    const r = Array.from({ length: 260 }, (_, i) => 0.8 + 2.2 * i / 259);
    potentialChart.render({
      x: { domain: [0.8, 3], label: 'r/σ' },
      y: { domain: [-1.4, 3], label: '势能 u/ε 与 Mayer 函数 f' },
      marks: [{ y: 0 }],
      series: [
        { name: 'u/ε', slot: 1, data: r.map(x => [x, Math.min(potentials[kind](x), 50)]) },
        { name: 'f = exp(−u/kT) − 1', slot: 2, data: r.map(x => [x, Math.expm1(-Math.min(potentials[kind](x), 1e3) * epsilon / T)]) },
      ],
    });
    const grid = Array.from({ length: 140 }, (_, i) => 100 + 600 * i / 139);
    virialChart.render({
      x: { domain: [90, 710], label: 'T（K）', short: 'T' },
      y: { domain: [-200, 60], label: 'B₂，cm³/mol' },
      marks: [{ y: 0 }, { x: T }],
      series: [
        { name: '模型', slot: 1, data: grid.map(value => [value, B(value)]) },
        { name: '氩，参考状态方程', slot: 2, type: 'points', data: reference },
      ],
    });
    setText('b0', `${b0(sigma).toFixed(2)} cm³/mol`);
    setText('b2', `${format(B(T))} cm³/mol`);
    setText('b2-reduced', format(reducedB2(kind, T / epsilon, 1.5)));
    setText('boyle', kind === 'hardSphere' ? '无' : `${(boyle(kind, 1.5) * epsilon).toFixed(0)} K`);
    // First correction to Z at 10 bar, with ρ ≈ p/RT.
    setText('z', (1 + B(T) * 1e-6 * 1e6 / (R * T)).toFixed(4));
  });

  const isotherms = new Chart(byId('vdw-chart'), { label: 'van der Waals 等温线与 Maxwell 等面积构造', file: 'van-der-waals', height: 340 });
  const envelope = new Chart(byId('envelope-chart'), { label: '约化密度–温度共存曲线', file: 'coexistence', height: 340 });
  const ladder = Array.from({ length: 70 }, (_, i) => 0.5 + 0.4999 * (1 - (1 - i / 69) ** 2)).map(t => [t, coexistence(t)]);
  controls(byId('vdw-controls'), { t: value => value.toFixed(3) }, ({ t }) => {
    const volumes = Array.from({ length: 260 }, (_, i) => 0.4 * (12 / 0.4) ** (i / 259));
    const line = value => volumes.map(v => [v, vdwPressure(v, value)]);
    const phase = coexistence(t);
    const turning = spinodal(t);
    isotherms.render({
      x: { domain: [0.4, 12], log: true, label: 'v/vc（对数刻度）', short: 'v/vc' },
      y: { domain: [-0.5, 2.5], label: 'p/pc' },
      marks: phase ? [{ x: phase.liquid, label: '液' }, { x: phase.gas, label: '气' }] : [],
      series: [
        { name: `T/Tc = ${t.toFixed(3)}`, slot: 1, data: line(t) },
        { name: '临界等温线', slot: 'ref', dash: true, data: line(1) },
        ...(phase ? [
          { name: '共存线（等面积）', slot: 2, data: [[phase.liquid, phase.pressure], [phase.gas, phase.pressure]] },
          { name: '失稳边界', slot: 3, type: 'points', data: [[turning.liquid, vdwPressure(turning.liquid, t)], [turning.gas, vdwPressure(turning.gas, t)]] },
        ] : []),
      ],
    });
    const density = [...ladder.map(([value, state]) => [1 / state.liquid, value]), [1, 1], ...ladder.map(([value, state]) => [1 / state.gas, value]).reverse()];
    const argonPoints = [...saturation.map(([value, , liquid]) => [1 / liquid, value]), ...saturation.map(([value, , , gas]) => [1 / gas, value])];
    envelope.render({
      x: { domain: [0, 2.8], label: '密度 ρ/ρc' },
      y: { domain: [0.5, 1.05], label: 'T/Tc' },
      marks: [{ y: t }],
      series: [
        { name: 'van der Waals', slot: 1, data: density },
        { name: '氩，参考状态方程', slot: 2, type: 'points', data: argonPoints },
      ],
    });
    setText('p-sat', phase ? format(phase.pressure) : '—');
    setText('v-liquid', phase ? format(phase.liquid) : '—');
    setText('v-gas', phase ? format(phase.gas) : '—');
    setText('state', phase ? '两相可共存' : t > 1 ? '单一流体' : '临界点');
  });
})();
