(() => {
  const { HardDiscs, speedDensity2D, speedDensity3D, characteristicSpeeds, fractionAbove } = MaxwellBoltzmann;
  const { byId, setText, format, controls, loop, Chart, reveal } = LabKit;
  reveal();

  const stage = byId('stage');
  const context = stage.getContext('2d');
  const speedChart = new Chart(byId('speed-chart'), { label: '硬盘速率直方图与二维 Maxwell–Boltzmann 分布', file: 'disc-speeds' });
  const relaxChart = new Chart(byId('relax-chart'), { label: '速率分布的四阶矩比随时间弛豫', file: 'kurtosis', height: 230 });
  const theme = getComputedStyle(document.documentElement);
  const BINS = 24;
  const TOP = 3.2;
  const END = 30;
  let gas;
  let histogram;
  let samples;
  let trace;

  function drawStage() {
    const size = stage.width;
    const scale = size;
    context.fillStyle = theme.getPropertyValue('--paper').trim();
    context.fillRect(0, 0, size, size);
    const [slow, fast] = ['--s2', '--s1'].map(name => theme.getPropertyValue(name).trim());
    for (let i = 0; i < gas.count; i++) {
      // Colour marks discs above or below the root-mean-square speed.
      context.fillStyle = gas.vx[i] ** 2 + gas.vy[i] ** 2 > 2 * gas.temperature ? fast : slow;
      context.beginPath();
      context.arc(gas.x[i] * scale, gas.y[i] * scale, gas.radius * scale, 0, 2 * Math.PI);
      context.fill();
    }
  }

  function draw() {
    drawStage();
    const width = TOP / BINS;
    const kT = gas.temperature;
    const bars = Array.from(histogram, (count, i) => [(i + 0.5) * width, samples ? count / (samples * gas.count * width) : 0]);
    const start = samples ? bars : [[1, 1 / width]];
    speedChart.render({
      x: { domain: [0, TOP], label: '速率 v（初始速率 = 1）', short: 'v' },
      y: { domain: [0, 1.15], label: '概率密度' },
      marks: samples ? [] : [{ x: 1, label: '起始：所有粒子同速' }],
      series: [
        { name: samples ? '模拟（时间平均）' : '初始状态', slot: 2, type: 'bars', width, data: start },
        { name: '二维 Maxwell–Boltzmann', slot: 1, data: Array.from({ length: 120 }, (_, i) => [i * TOP / 119, speedDensity2D(i * TOP / 119, kT)]) },
      ],
    });
    relaxChart.render({
      x: { domain: [0, END], label: '时间' },
      y: { domain: [0.9, 2.8], label: '⟨v⁴⟩/⟨v²⟩²' },
      marks: [{ y: 2 * gas.count / (gas.count + 1), label: '平衡值 2N/(N+1)' }],
      series: [{ name: '⟨v⁴⟩/⟨v²⟩²', slot: 4, data: trace }],
    });
    setText('time', gas.time.toFixed(1));
    setText('collisions', gas.collisions);
    setText('energy', (gas.energy / gas.count).toFixed(6));
    setText('ratio', gas.kurtosis.toFixed(3));
    const eta = gas.count * Math.PI * gas.radius ** 2 / (1 - 2 * gas.radius) ** 2;
    setText('eta', eta.toFixed(3));
    setText('henderson', ((1 + eta * eta / 8) / (1 - eta) ** 2).toFixed(3));
    setText('pressure', gas.time - gas.measuredFrom > 1 ? gas.compressibility.toFixed(3) : '—');
  }

  function reset({ count, radius, seed }) {
    animation.stop();
    gas = new HardDiscs({ count, radius: radius / 1000, seed });
    histogram = new Float64Array(BINS);
    samples = 0;
    trace = [[0, gas.kurtosis]];
    draw();
  }

  const animation = loop(byId('run'), () => {
    const before = gas.time;
    gas.advance(0.03);
    // Average speeds and pressure only after the distribution has relaxed.
    if (before < 2 && gas.time >= 2) gas.resetPressure();
    if (gas.time >= 2) {
      samples++;
      for (const speed of gas.speeds()) {
        const bin = Math.floor(speed / TOP * BINS);
        if (bin < BINS) histogram[bin]++;
      }
    }
    trace.push([gas.time, gas.kurtosis]);
    draw();
    return gas.time < END;
  });
  const form = controls(byId('gas-controls'), { count: String, radius: value => (value / 1000).toFixed(3) }, reset);
  byId('reset').addEventListener('click', () => form.refresh());

  // Real gases in three dimensions.
  const realChart = new Chart(byId('real-chart'), { label: '真实气体的 Maxwell–Boltzmann 速率分布', file: 'gas-speeds' });
  const gases = { H2: ['H₂', 2.01588], He: ['He', 4.002602], N2: ['N₂', 28.0134], O2: ['O₂', 31.9988], CO2: ['CO₂', 44.0095], Xe: ['Xe', 131.293] };
  controls(byId('real-controls'), { T: value => `${value} K`, threshold: value => `${value} m/s` }, ({ gas: key, T, threshold }) => {
    const [name, mass] = gases[key];
    const speeds = characteristicSpeeds(mass, T);
    const cold = characteristicSpeeds(mass, 300);
    const top = 3.4 * Math.max(speeds.mostProbable, cold.mostProbable);
    const curve = temperature => Array.from({ length: 160 }, (_, i) => [i * top / 159, 1000 * speedDensity3D(i * top / 159, mass, temperature)]);
    realChart.render({
      x: { domain: [0, top], label: '速率 v（m/s）', short: 'v' },
      y: { domain: [0, 1.12 * 1000 * speedDensity3D(Math.min(speeds.mostProbable, cold.mostProbable), mass, Math.min(T, 300))], label: '概率密度（10⁻³ s/m）' },
      marks: [{ x: threshold, label: '阈值' }],
      series: [{ name: `${name}，${T} K`, slot: 1, data: curve(T) }, { name: `${name}，300 K（对照）`, slot: 'ref', dash: true, data: curve(300) }],
    });
    setText('v-mp', `${speeds.mostProbable.toFixed(1)} m/s`);
    setText('v-mean', `${speeds.mean.toFixed(1)} m/s`);
    setText('v-rms', `${speeds.rms.toFixed(1)} m/s`);
    setText('v-above', format(fractionAbove(threshold, mass, T), 3));
  });
})();
