// Small dependency-free toolkit for the topic labs: form bindings, animation
// loops, CSV downloads and responsive SVG charts with hover, keyboard and table access.
const LabKit = (() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const byId = id => document.getElementById(id);

  function svg(name, attributes = {}, text) {
    const node = document.createElementNS(SVG_NS, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function html(name, attributes = {}, ...children) {
    const node = document.createElement(name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    node.append(...children);
    return node;
  }

  const SUPERSCRIPT = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const superscript = value => [...String(value)].map(character => SUPERSCRIPT[character]).join('');
  const minus = text => text.replace(/-/g, '−');

  // Significant-figure formatting with a real minus sign and ×10ⁿ outside [1e-3, 1e5).
  function format(value, digits = 4) {
    if (value === null || value === undefined || Number.isNaN(value)) return '—';
    if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
    if (value === 0) return '0';
    const size = Math.abs(value);
    if (size >= 1e-3 && size < 1e5) {
      const decimals = Math.max(0, digits - 1 - Math.floor(Math.log10(size)));
      return minus(value.toFixed(Math.min(decimals, 12)));
    }
    const [mantissa, exponent] = value.toExponential(digits - 1).split('e');
    return `${minus(mantissa)} × 10${superscript(Number(exponent))}`;
  }

  // Formats 10^power for exponents far outside the double range.
  function formatPower(power, digits = 2) {
    if (power > -300 && power < 300) return format(10 ** power, digits);
    const exponent = Math.floor(power);
    return `${(10 ** (power - exponent)).toFixed(digits - 1)} × 10${superscript(exponent)}`;
  }

  function setText(target, value) {
    const node = typeof target === 'string' ? byId(target) : target;
    const text = String(value);
    if (node.textContent !== text) node.textContent = text;
  }

  // Reads every named control, mirrors values into sibling <output>s and calls update(values).
  // Buttons carrying data-preset='{"name": value}' write several controls at once.
  function controls(form, formats, update) {
    const read = () => {
      const values = {};
      for (const field of form.elements) {
        if (!field.name) continue;
        if (field.type === 'checkbox') values[field.name] = field.checked;
        else if (field.type === 'radio') { if (field.checked) values[field.name] = field.value; }
        else if (field.type === 'range' || field.type === 'number') values[field.name] = field.valueAsNumber;
        else values[field.name] = field.value;
      }
      return values;
    };
    const refresh = event => {
      if (!form.checkValidity()) return;
      const values = read();
      for (const [name, formatter] of Object.entries(formats)) {
        const field = form.elements[name];
        const output = field.closest('label').querySelector('output');
        const text = formatter(values[name], values);
        if (output) setText(output, text);
        if (field.type === 'range') field.setAttribute('aria-valuetext', text);
      }
      update(values, event);
    };
    form.addEventListener('submit', event => event.preventDefault());
    form.addEventListener('input', refresh);
    const root = form.closest('[data-lab]') || form;
    for (const button of root.querySelectorAll('[data-preset]')) {
      button.addEventListener('click', event => {
        for (const [name, value] of Object.entries(JSON.parse(button.dataset.preset))) {
          const field = form.elements[name];
          if (field.type === 'checkbox') field.checked = value;
          else field.value = value;
        }
        refresh(event);
      });
    }
    refresh();
    return { read, refresh };
  }

  // Animation driver. step() returns false to stop. The button text follows the state.
  function loop(button, step, { run = '运行', pause = '暂停' } = {}) {
    let frame = null;
    const sync = () => { button.textContent = frame === null ? run : pause; };
    const tick = () => {
      frame = step() === false ? null : requestAnimationFrame(tick);
      if (frame === null) sync();
    };
    const stop = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      sync();
    };
    const start = () => {
      if (frame === null) frame = requestAnimationFrame(tick);
      sync();
    };
    button.addEventListener('click', () => (frame === null ? start() : stop()));
    sync();
    return { start, stop, get running() { return frame !== null; } };
  }

  // The byte-order mark lets spreadsheet programs recognise UTF-8 in the Chinese headers.
  function download(name, text) {
    const url = URL.createObjectURL(new Blob(['\ufeff', text], { type: 'text/csv;charset=utf-8' }));
    const link = html('a', { href: url, download: name });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function linearTicks(low, high, target) {
    const raw = (high - low) / Math.max(target, 1);
    const power = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map(factor => factor * power).find(value => value >= raw * 0.999);
    const ticks = [];
    for (let i = Math.ceil(low / step - 1e-9); i * step <= high + step * 1e-9; i++) ticks.push(i * step);
    const decimals = Math.max(0, -Math.floor(Math.log10(step) + 1e-9) + (/^2\.5/.test(String(step / power)) ? 1 : 0));
    const label = value => {
      const size = Math.max(Math.abs(low), Math.abs(high));
      if (size >= 1e5 || size < 1e-3) return value === 0 ? '0' : format(value, 2);
      return minus((Math.abs(value) < step * 1e-6 ? 0 : value).toFixed(decimals));
    };
    return { ticks, label };
  }

  function logTicks(low, high, target) {
    const first = Math.ceil(Math.log10(low) - 1e-9);
    const last = Math.floor(Math.log10(high) + 1e-9);
    const ticks = [];
    if (last - first < 2) {
      for (let decade = first - 1; decade <= last; decade++) {
        for (const factor of [1, 2, 5]) {
          const value = factor * 10 ** decade;
          if (value >= low * 0.999 && value <= high * 1.001) ticks.push(value);
        }
      }
      return { ticks, label: value => (value >= 1e-3 && value < 1e5 ? String(Number(value.toPrecision(3))) : format(value, 1)) };
    }
    const stride = Math.max(1, Math.ceil((last - first) / Math.max(target, 1)));
    for (let decade = first; decade <= last; decade += stride) ticks.push(10 ** decade);
    return {
      ticks,
      label: value => {
        const exponent = Math.round(Math.log10(value));
        return exponent >= -2 && exponent <= 3 ? String(Number(value.toPrecision(3))) : `10${superscript(exponent)}`;
      },
    };
  }

  function makeScale({ domain, log = false }, from, to) {
    const map = log ? Math.log10 : value => value;
    const [low, high] = domain.map(map);
    const scale = value => from + (map(value) - low) / (high - low) * (to - from);
    scale.invert = pixel => {
      const value = low + (pixel - from) / (to - from) * (high - low);
      return log ? 10 ** value : value;
    };
    scale.contains = value => value >= domain[0] - 1e-12 * Math.abs(domain[0]) && value <= domain[1] * (domain[1] > 0 ? 1 + 1e-12 : 1);
    return scale;
  }

  let chartCount = 0;

  /**
   * new Chart(figure, { label, file })
   *   .render({ x: {domain, log, label, short, format, ticks, tickLabel}, y: {...}, series, marks })
   * series: { name, slot 1–4 | 'ref', type 'line' | 'points' | 'bars', dash, data: [[x, y, error?], …] }
   * marks:  { x | y, label } draws a labelled reference line.
   */
  class Chart {
    constructor(host, { label, file = 'curve', height = 300 }) {
      this.host = host;
      this.file = file;
      this.height = height;
      this.model = null;
      this.cursor = null;
      const id = `chart-${++chartCount}`;
      this.legend = html('ul', { class: 'legend' });
      this.frame = html('div', { class: 'plot' });
      this.svg = svg('svg', { role: 'img', 'aria-label': label, tabindex: '0', class: 'plot-svg' });
      this.clip = id;
      this.tip = html('div', { class: 'tip', hidden: '' });
      this.frame.append(this.svg, this.tip);
      this.table = html('details', { class: 'plot-table' });
      this.tableBody = html('div', { class: 'table-scroll', tabindex: '0', role: 'region', 'aria-label': `${label}，数值表` });
      const save = html('button', { type: 'button', class: 'secondary small' }, '下载 CSV');
      save.addEventListener('click', () => download(`${this.file}.csv`, this.csv()));
      this.table.append(html('summary', {}, '数值表与 CSV'), this.tableBody, save);
      host.prepend(this.legend, this.frame);
      host.append(this.table);
      this.table.addEventListener('toggle', () => this.fillTable());

      this.svg.addEventListener('pointermove', event => this.point(event));
      this.svg.addEventListener('pointerdown', event => this.point(event));
      this.svg.addEventListener('pointerleave', () => this.hover(null));
      this.svg.addEventListener('blur', () => this.hover(null));
      this.svg.addEventListener('keydown', event => this.key(event));
      if (typeof ResizeObserver === 'function') {
        let width = 0;
        new ResizeObserver(() => {
          if (Math.abs(this.frame.clientWidth - width) < 1) return;
          width = this.frame.clientWidth;
          this.draw();
        }).observe(this.frame);
      }
    }

    render(model) {
      this.model = model;
      this.draw();
      if (this.table.open) this.fillTable();
    }

    // The densest series supplies the hover grid.
    get grid() {
      return this.model.series.reduce((best, item) => (item.data.length > best.length ? item.data : best), []);
    }

    draw() {
      const { model } = this;
      const width = this.frame.clientWidth;
      if (!model || width < 120) return;
      const { height } = this;
      const yAxis = model.y.ticks ? { ticks: model.y.ticks, label: String }
        : model.y.log ? logTicks(...model.y.domain, 5) : linearTicks(...model.y.domain, 5);
      const xAxis = model.x.ticks ? { ticks: model.x.ticks, label: model.x.tickLabel || String }
        : model.x.log ? logTicks(...model.x.domain, width / 85) : linearTicks(...model.x.domain, width / 85);
      const yLabels = yAxis.ticks.map(yAxis.label);
      const left = 14 + 7.2 * Math.max(...yLabels.map(text => text.length), 1);
      const box = { left, right: width - 16, top: 34, bottom: height - 46 };
      const x = makeScale(model.x, box.left, box.right);
      const y = makeScale(model.y, box.bottom, box.top);
      Object.assign(this, { x, y, box });

      this.svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      this.svg.setAttribute('height', height);
      const parts = [];
      const clip = svg('clipPath', { id: this.clip });
      clip.append(svg('rect', { x: box.left, y: box.top - 5, width: box.right - box.left, height: box.bottom - box.top + 6 }));
      parts.push(clip);
      yAxis.ticks.forEach((tick, i) => {
        parts.push(svg('line', { class: 'grid', x1: box.left, x2: box.right, y1: y(tick), y2: y(tick) }));
        parts.push(svg('text', { class: 'tick', x: box.left - 7, y: y(tick), 'text-anchor': 'end', 'dominant-baseline': 'central' }, yLabels[i]));
      });
      for (const tick of xAxis.ticks) {
        parts.push(svg('line', { class: 'axis', x1: x(tick), x2: x(tick), y1: box.bottom, y2: box.bottom + 5 }));
        parts.push(svg('text', { class: 'tick', x: x(tick), y: box.bottom + 18, 'text-anchor': 'middle' }, xAxis.label(tick)));
      }
      parts.push(svg('line', { class: 'axis', x1: box.left, x2: box.right, y1: box.bottom, y2: box.bottom }));
      parts.push(svg('text', { class: 'axis-label', x: 4, y: 15 }, model.y.label));
      parts.push(svg('text', { class: 'axis-label', x: box.right, y: height - 8, 'text-anchor': 'end' }, model.x.label));

      const marks = svg('g', { 'clip-path': `url(#${this.clip})` });
      const labels = [];
      for (const mark of model.marks || []) {
        const vertical = mark.x !== undefined;
        const scale = vertical ? x : y;
        const value = vertical ? mark.x : mark.y;
        if (!scale.contains(value)) continue;
        const at = scale(value);
        marks.append(svg('line', vertical
          ? { class: 'mark', x1: at, x2: at, y1: box.top, y2: box.bottom }
          : { class: 'mark', x1: box.left, x2: box.right, y1: at, y2: at }));
        if (!mark.label) continue;
        const flip = vertical && at > box.right - 90;
        labels.push(svg('text', vertical
          ? { class: 'mark-label', x: at + (flip ? -5 : 5), y: box.top + 9 + 14 * (mark.row || 0), 'text-anchor': flip ? 'end' : 'start' }
          : { class: 'mark-label', x: box.right - 4, y: at - 6, 'text-anchor': 'end' }, mark.label));
      }

      for (const item of model.series) marks.append(...this.drawSeries(item));
      parts.push(marks, ...labels);
      this.crosshair = svg('g', { class: 'crosshair' });
      parts.push(this.crosshair);
      this.svg.replaceChildren(...parts);
      this.drawLegend();
      if (this.cursor !== null) this.hover(this.cursor);
    }

    drawSeries(item) {
      const { x, y, box } = this;
      const tone = `series s-${item.slot}${item.dash ? ' dash' : ''}`;
      const floor = this.model.y.log ? box.bottom : y(Math.max(this.model.y.domain[0], 0));
      const usable = ([a, b]) => Number.isFinite(a) && Number.isFinite(b) && (!this.model.y.log || b > 0) && (!this.model.x.log || a > 0);
      if (item.type === 'bars') {
        const points = item.data.filter(usable);
        const step = item.width || (points.length > 1 ? points[1][0] - points[0][0] : 1);
        return points.map(([a, b]) => {
          const start = x(a - step / 2);
          const width = Math.max(1, x(a + step / 2) - start);
          const gap = width > 6 ? 2 : 0;
          const top = Math.min(y(b), floor);
          const tall = Math.abs(floor - y(b));
          const radius = Math.min(4, (width - gap) / 3, tall);
          const [l, r] = [start + gap / 2, start + width - gap / 2];
          return svg('path', {
            class: `${tone} bar`,
            d: `M${l},${floor}V${top + radius}Q${l},${top} ${l + radius},${top}H${r - radius}Q${r},${top} ${r},${top + radius}V${floor}Z`,
          });
        });
      }
      if (item.type === 'points') {
        return item.data.filter(usable).flatMap(([a, b, error]) => {
          const nodes = [svg('circle', { class: `${tone} dot`, cx: x(a), cy: y(b), r: item.radius || 4.5 })];
          if (error > 0) {
            nodes.unshift(svg('line', { class: `${tone} whisker`, x1: x(a), x2: x(a), y1: y(b - error), y2: y(b + error) }));
          }
          return nodes;
        });
      }
      let path = '';
      let pen = false;
      const limit = 4 * this.height;
      for (const point of item.data) {
        if (!usable(point)) { pen = false; continue; }
        const py = Math.max(-limit, Math.min(limit, y(point[1])));
        path += `${pen ? 'L' : 'M'}${x(point[0]).toFixed(2)},${py.toFixed(2)}`;
        pen = true;
      }
      return [svg('path', { class: `${tone} line`, d: path })];
    }

    drawLegend() {
      const named = this.model.series.filter(item => item.name);
      this.legend.hidden = named.length < 2;
      const key = named.map(item => `${item.name}|${item.slot}|${item.type}|${item.dash}`).join('\n');
      if (key === this.legendKey) return;
      this.legendKey = key;
      this.legend.replaceChildren(...named.map(item => {
        const sample = html('span', { class: `key-mark s-${item.slot} ${item.type || 'line'}${item.dash ? ' dash' : ''}`, 'aria-hidden': 'true' });
        return html('li', {}, sample, item.name);
      }));
    }

    nearest(data, target) {
      const log = this.model.x.log;
      const distance = value => Math.abs(log ? Math.log(value / target) : value - target);
      let best = null;
      for (const point of data) {
        if (Number.isFinite(point[1]) && (best === null || distance(point[0]) < distance(best[0]))) best = point;
      }
      return best;
    }

    point(event) {
      const bounds = this.svg.getBoundingClientRect();
      const pixel = (event.clientX - bounds.left) * this.frame.clientWidth / bounds.width;
      if (!this.box || pixel < this.box.left - 8 || pixel > this.box.right + 8) return this.hover(null);
      return this.hover(this.x.invert(Math.min(this.box.right, Math.max(this.box.left, pixel))));
    }

    key(event) {
      if (event.key === 'Escape') return this.hover(null);
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return undefined;
      event.preventDefault();
      const { grid } = this;
      if (!grid.length) return undefined;
      const current = this.cursor === null ? null : this.nearest(grid, this.cursor);
      const stride = Math.max(1, Math.round(grid.length / 60));
      const index = current === null ? 0 : grid.indexOf(current) + (event.key === 'ArrowRight' ? stride : -stride);
      return this.hover(grid[Math.min(grid.length - 1, Math.max(0, index))][0]);
    }

    hover(target) {
      this.cursor = target;
      if (!this.crosshair) return;
      this.crosshair.replaceChildren();
      const anchor = target === null ? null : this.nearest(this.grid, target);
      if (!anchor) {
        this.tip.hidden = true;
        return;
      }
      const { x, y, box, model } = this;
      const at = x(anchor[0]);
      this.crosshair.append(svg('line', { x1: at, x2: at, y1: box.top, y2: box.bottom }));
      const rows = [];
      const reach = 12;
      for (const item of model.series) {
        const point = this.nearest(item.data, anchor[0]);
        if (!point || Math.abs(x(point[0]) - at) > reach) continue;
        const inside = y(point[1]) >= box.top - 5 && y(point[1]) <= box.bottom + 5;
        if (item.type !== 'bars' && inside) {
          this.crosshair.append(svg('circle', { class: `series s-${item.slot} dot`, cx: x(point[0]), cy: y(point[1]), r: 4.5 }));
        }
        const value = (model.y.format || format)(point[1]) + (point[2] > 0 ? ` ± ${format(point[2], 2)}` : '');
        rows.push(html('div', {}, html('span', { class: `key-mark s-${item.slot} ${item.type || 'line'}` }),
          html('b', {}, value), html('span', {}, item.name || model.y.label)));
      }
      this.tip.replaceChildren(html('div', { class: 'tip-x' }, `${model.x.short || model.x.label}  ${(model.x.format || format)(anchor[0])}`), ...rows);
      this.tip.hidden = false;
      const room = this.frame.clientWidth - this.tip.offsetWidth - 4;
      const side = at + 14 > room ? at - this.tip.offsetWidth - 14 : at + 14;
      this.tip.style.left = `${Math.max(4, Math.min(room, side))}px`;
      this.tip.style.top = `${box.top + 4}px`;
    }

    fillTable() {
      if (!this.table.open || !this.model) return;
      const { series, x, y } = this.model;
      const { grid } = this;
      const count = Math.min(16, grid.length);
      const rows = Array.from({ length: count }, (_, i) => grid[Math.round(i * (grid.length - 1) / Math.max(1, count - 1))]);
      const tolerance = grid.length > 1 ? Math.abs(this.x(grid[1][0]) - this.x(grid[0][0])) * 0.75 + 2 : 2;
      const head = html('tr', {}, html('th', { scope: 'col' }, x.label),
        ...series.map(item => html('th', { scope: 'col' }, item.name || y.label)));
      const body = rows.map(([value]) => html('tr', {}, html('th', { scope: 'row' }, (x.format || format)(value)),
        ...series.map(item => {
          const point = this.nearest(item.data, value);
          const near = point && Math.abs(this.x(point[0]) - this.x(value)) <= tolerance;
          return html('td', {}, near ? (y.format || format)(point[1]) : '—');
        })));
      this.tableBody.replaceChildren(html('table', {}, html('thead', {}, head), html('tbody', {}, ...body)));
    }

    csv() {
      const quote = text => (/[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text);
      const { series, x, y } = this.model;
      const errors = series.some(item => item.data.some(point => point.length > 2));
      const lines = [['series', quote(x.label), quote(y.label), ...(errors ? ['error'] : [])].join(',')];
      for (const item of series) {
        for (const point of item.data) {
          if (point.every(Number.isFinite)) lines.push([quote(item.name || y.label), ...point].join(','));
        }
      }
      return `${lines.join('\n')}\n`;
    }
  }

  // Unhide the interactive parts. Without JavaScript the <noscript> text stands in for them.
  function reveal() {
    for (const node of document.querySelectorAll('[data-lab]')) node.hidden = false;
  }

  return { byId, html, format, formatPower, linearTicks, logTicks, setText, controls, loop, download, Chart, reveal };
})();

// The formatting helpers are DOM-free and tested in Node.
if (typeof module !== 'undefined' && module.exports) module.exports = LabKit;
