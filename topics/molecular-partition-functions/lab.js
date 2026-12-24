(() => {
  const { species, thermo, isDiatomic, thetaRot, thetaVib, thermalWavelength, spinIsomers } = Molecules;
  const { byId, setText, format, controls, Chart, reveal } = LabKit;
  const R = Numerics.constants.R;
  reveal();

  const partsChart = new Chart(byId('parts-chart'), { label: '各自由度对标准摩尔熵的贡献', file: 'entropy-contributions', height: 260 });
  const cpChart = new Chart(byId('cp-chart'), { label: '定压热容的模型值与 NASA 参考值', file: 'heat-capacity' });
  const spinChart = new Chart(byId('spin-chart'), { label: '氢和氘自旋异构体的转动热容', file: 'spin-isomers' });
  const names = { translation: '平动', rotation: '转动', vibration: '振动', electronic: '电子' };
  const order = Object.keys(names);
  const temperatures = Array.from({ length: 140 }, (_, i) => 100 + 1900 * i / 139);

  controls(byId('controls'), { T: value => `${value} K`, logp: value => `${format(10 ** value, 3)} bar` }, ({ key, T, logp }) => {
    const item = species[key];
    const state = thermo(key, T, 10 ** logp * 1e5);
    const { parts } = state;
    partsChart.render({
      x: { domain: [-0.6, 3.6], label: '自由度', ticks: [0, 1, 2, 3], tickLabel: value => names[order[value]], format: value => names[order[value]] },
      y: { domain: [0, 1.12 * Math.max(...order.map(name => R * (parts[name]?.s ?? 0)))], label: 'S 贡献，J/(mol·K)' },
      marks: [],
      series: [{ name: '贡献', slot: 1, type: 'bars', width: 0.7, data: order.map((name, i) => [i, R * (parts[name]?.s ?? 0)]) }],
    });
    const curve = temperatures.map(value => [value, thermo(key, value).cp]);
    const reference = MoleculeReference.thermo[key].map(([temperature, cp]) => [temperature, cp]);
    const all = [...curve, ...reference].map(([, value]) => value);
    cpChart.render({
      x: { domain: [100, 2050], label: 'T（K）', short: 'T' },
      y: { domain: [Math.floor(Math.min(...all)) - 1, Math.ceil(Math.max(...all)) + 1], label: 'Cp°，J/(mol·K)' },
      marks: [{ x: T, label: '当前温度' }],
      series: [
        { name: '配分函数模型', slot: 1, data: curve },
        { name: 'NASA TM-4513', slot: 2, type: 'points', data: reference },
      ],
    });
    setText('entropy', state.entropy.toFixed(2));
    setText('cp', state.cp.toFixed(2));
    for (const name of order) setText(`s-${name}`, parts[name] ? (R * parts[name].s).toFixed(2) : '—');
    setText('wavelength', `${format(thermalWavelength(item.mass, T) * 1e12, 4)} pm`);
    setText('per-particle', format(Math.exp(parts.translation.lnq), 3));
    setText('theta-rot', isDiatomic(item) ? `${format(thetaRot(item), 4)} K` : '—');
    setText('theta-vib', isDiatomic(item) ? `${thetaVib(item).toFixed(0)} K` : '—');
  });

  controls(byId('spin-controls'), { T: value => `${value} K` }, ({ isotope, T }) => {
    const grid = Array.from({ length: 180 }, (_, i) => 10 + 440 * i / 179);
    const rows = grid.map(value => [value, spinIsomers(isotope, value)]);
    const [even, odd] = isotope === 'H2' ? ['仲氢（J 偶）', '正氢（J 奇）'] : ['正氘（J 偶）', '仲氘（J 奇）'];
    const mixture = isotope === 'H2' ? '3:1 冻结混合' : '2:1 冻结混合';
    spinChart.render({
      x: { domain: [0, 450], label: 'T（K）', short: 'T' },
      y: { domain: [0, 2.3], label: '转动热容 / R' },
      marks: [{ x: T }, { y: 1, label: '能均分值' }],
      series: [
        { name: even, slot: 1, data: rows.map(([x, state]) => [x, state.even]) },
        { name: odd, slot: 2, data: rows.map(([x, state]) => [x, state.odd]) },
        { name: '平衡（有催化剂）', slot: 3, data: rows.map(([x, state]) => [x, state.equilibrium]) },
        { name: mixture, slot: 4, dash: true, data: rows.map(([x, state]) => [x, state.frozen]) },
      ],
    });
    const now = spinIsomers(isotope, T);
    setText('even-share', `${(100 * now.evenFraction).toFixed(2)}%`);
    setText('even-label', `平衡时${even.replace('（', '的占比（')}`);
    setText('c-equilibrium', format(now.equilibrium));
    setText('c-frozen', format(now.frozen));
  });
})();
