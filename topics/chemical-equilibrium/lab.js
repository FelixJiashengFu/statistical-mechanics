(() => {
  const { reactions, equilibrium, dissociation } = Molecules;
  const { byId, setText, format, formatPower, controls, Chart, reveal } = LabKit;
  const R = Numerics.constants.R;
  reveal();

  const vantHoff = new Chart(byId('vant-hoff'), { label: 'log10 K 对 1000/T 的图', file: 'vant-hoff' });
  const alphaChart = new Chart(byId('alpha-chart'), { label: '解离度随温度变化', file: 'dissociation' });
  const ranges = { iodine: [298.15, 3000], hydrogen: [298.15, 6000], oxygen: [298.15, 6000], nitrogen: [298.15, 9000], hydrogenIodide: [298.15, 2000], exchange: [100, 2000] };
  const form = byId('controls');

  controls(form, { T: value => `${value} K`, logp: value => `${format(10 ** value, 3)} bar` }, ({ name, T, logp }, event) => {
    const reaction = reactions[name];
    const [low, high] = ranges[name];
    if (event && event.target && event.target.name === 'name') {
      // Move to a temperature where the new reaction is worth looking at.
      form.elements.T.value = { iodine: 1200, hydrogen: 3500, oxygen: 3500, nitrogen: 6500, hydrogenIodide: 700, exchange: 300 }[name];
      form.dispatchEvent(new Event('input'));
      return;
    }
    const inverse = Array.from({ length: 120 }, (_, i) => 1000 / high + (1000 / low - 1000 / high) * i / 119);
    const curve = inverse.map(x => [x, equilibrium(name, 1000 / x).lnK / Math.LN10]);
    const reference = MoleculeReference.log10K[name].map(([temperature, value]) => [1000 / temperature, value]);
    const values = [...curve, ...reference].map(([, value]) => value);
    const pad = 0.06 * (Math.max(...values) - Math.min(...values));
    vantHoff.render({
      x: { domain: [0, 1000 / low * 1.03], label: '1000 K / T', short: '1000/T' },
      y: { domain: [Math.min(...values) - pad, Math.max(...values) + pad], label: 'log₁₀ K°' },
      marks: [{ x: 1000 / T, label: `${T} K` }],
      series: [
        { name: '配分函数', slot: 1, data: curve },
        { name: 'NASA TM-4513', slot: 2, type: 'points', data: reference },
      ],
    });
    const now = equilibrium(name, T);
    setText('equation', reaction.label);
    setText('energy', `${format(R * reaction.energy / 1000, 4)} kJ/mol`);
    setText('constant', formatPower(now.lnK / Math.LN10, 3));
    setText('enthalpy', `${(now.enthalpy / 1000).toFixed(2)} kJ/mol`);
    setText('entropy', `${now.entropy.toFixed(1)} J/(mol·K)`);
    setText('gibbs', `${(now.gibbs / 1000).toFixed(2)} kJ/mol`);

    byId('alpha-chart').hidden = !reaction.atoms;
    byId('no-alpha').hidden = Boolean(reaction.atoms);
    form.elements.logp.disabled = !reaction.atoms;
    if (!reaction.atoms) {
      setText('alpha', '—');
      return;
    }
    const pressure = 10 ** logp;
    const grid = Array.from({ length: 140 }, (_, i) => 300 + (high * 1.15 - 300) * i / 139);
    const line = (p, label, slot, dash) => ({ name: label, slot, dash, data: grid.map(x => [x, dissociation(name, x, p * 1e5)]) });
    alphaChart.render({
      x: { domain: [300, high * 1.15], label: 'T（K）', short: 'T' },
      y: { domain: [0, 1.05], label: '解离度 α' },
      marks: [{ x: T }],
      series: [line(pressure, `${format(pressure, 3)} bar`, 1), line(1, '1 bar（对照）', 'ref', true)],
    });
    setText('alpha', format(dissociation(name, T, pressure * 1e5), 3));
  });
})();
