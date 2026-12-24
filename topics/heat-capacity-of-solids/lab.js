(() => {
  const { einstein, debye, debyeCubic, copperCp, debyeTemperature, COPPER_GAMMA } = Solids;
  const { byId, setText, format, controls, Chart, reveal } = LabKit;
  const full = 3 * Numerics.constants.R;
  reveal();

  const mainChart = new Chart(byId('cv-chart'), { label: '铜的热容与 Einstein、Debye 模型', file: 'copper-heat-capacity' });
  const lowChart = new Chart(byId('low-chart'), { label: '低温区 C/T 对 T² 的图', file: 'low-temperature' });
  const thetaChart = new Chart(byId('theta-chart'), { label: '由铜数据逐点反推的 Debye 温度', file: 'effective-debye-temperature' });
  const temperatures = Array.from({ length: 150 }, (_, i) => 4 + 296 * i / 149);
  const points = [4, 7, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100, 125, 150, 175, 200, 225, 250, 275, 300];

  thetaChart.render({
    x: { domain: [0, 305], label: 'T（K）', short: 'T' },
    y: { domain: [150, 380], label: '等效 Debye 温度（K）' },
    marks: [{ y: 343, label: '低温声速给出的 343 K' }],
    series: [{ name: '等效 Debye 温度', slot: 4, data: temperatures.map(T => [T, debyeTemperature(T, copperCp(T) - COPPER_GAMMA * T)]) }],
  });

  controls(byId('controls'), { thetaD: value => `${value} K`, thetaE: value => `${value} K` }, ({ thetaD, thetaE, electronic }) => {
    const extra = T => (electronic ? COPPER_GAMMA * T : 0);
    const model = T => full * debye(T, thetaD) + extra(T);
    const old = T => full * einstein(T, thetaE) + extra(T);
    mainChart.render({
      x: { domain: [0, 305], label: 'T（K）', short: 'T' },
      y: { domain: [0, 27.5], label: '摩尔热容，J/(mol·K)' },
      marks: [{ y: full, label: 'Dulong–Petit 3R' }],
      series: [
        { name: 'Debye', slot: 1, data: temperatures.map(T => [T, model(T)]) },
        { name: 'Einstein', slot: 3, data: temperatures.map(T => [T, old(T)]) },
        { name: '铜，NIST 拟合 Cp', slot: 2, type: 'points', data: points.map(T => [T, copperCp(T)]) },
      ],
    });
    const cold = Array.from({ length: 60 }, (_, i) => 4 + 14 * i / 59);
    const top = 1000 * copperCp(18) / 18 * 1.15;
    lowChart.render({
      x: { domain: [0, 330], label: 'T²（K²）', short: 'T²' },
      y: { domain: [0, top], label: 'C/T，mJ/(mol·K²)' },
      marks: electronic ? [{ y: 1000 * COPPER_GAMMA, label: '电子项 γ' }] : [],
      series: [
        { name: 'Debye', slot: 1, data: cold.map(T => [T * T, 1000 * model(T) / T]) },
        { name: 'Einstein', slot: 3, data: cold.map(T => [T * T, 1000 * old(T) / T]) },
        { name: '铜，NIST 拟合', slot: 2, type: 'points', data: [4, 6, 8, 10, 12, 14, 16, 18].map(T => [T * T, 1000 * copperCp(T) / T]) },
      ],
    });
    const deviation = predict => Math.sqrt(points.reduce((sum, T) => sum + (predict(T) - copperCp(T)) ** 2, 0) / points.length);
    setText('rms-debye', `${format(deviation(model), 3)} J/(mol·K)`);
    setText('rms-einstein', `${format(deviation(old), 3)} J/(mol·K)`);
    setText('at-10', `${format(1000 * model(10), 3)} / ${format(1000 * old(10), 3)} / ${format(1000 * copperCp(10), 3)}`);
    setText('cubic', `${format(full * debyeCubic(10, thetaD) * 1000, 3)}`);
  });
})();
