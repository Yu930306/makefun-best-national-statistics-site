// charts.js: small SVG bar charts, drawn by hand from the data. No
// library, no network. Two shapes: a ranked horizontal bar chart for one
// indicator, and a profile chart that shows one country's standing
// (percentile among the 12) on every indicator.

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// One ranked bar chart. rows: [{label, value, href?, highlight?}].
// Values may be negative (GDP growth): the zero line is drawn and
// negative bars extend left from it.
function barChart(rows, formatValue, opts) {
  const o = opts || {};
  const width = o.width || 1000;
  const rowH = 30;
  const labelW = o.labelWidth || 150;
  const valueW = 110;
  const chartW = width - labelW - valueW;
  const height = rows.length * rowH + 8;
  const values = rows.map((r) => r.value);
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const span = max - min || 1;
  const zeroX = labelW + ((0 - min) / span) * chartW;
  let out = `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(o.aria || 'Bar chart')}">`;
  rows.forEach((r, i) => {
    const y = 4 + i * rowH;
    const x0 = r.value >= 0 ? zeroX : labelW + ((r.value - min) / span) * chartW;
    const w = Math.max(2, (Math.abs(r.value) / span) * chartW);
    const cls = r.highlight ? 'bar-fill hl' : r.value < 0 ? 'bar-fill neg' : 'bar-fill';
    out += `<rect class="bar-track" x="${labelW}" y="${y + 6}" width="${chartW}" height="16" rx="3"></rect>`;
    out += `<rect class="${cls}" x="${x0.toFixed(1)}" y="${y + 6}" width="${w.toFixed(1)}" height="16" rx="3"></rect>`;
    const label = r.href
      ? `<a href="${esc(r.href)}"><text class="bar-label" x="${labelW - 10}" y="${y + 19}" text-anchor="end">${esc(r.label)}</text></a>`
      : `<text class="bar-label" x="${labelW - 10}" y="${y + 19}" text-anchor="end">${esc(r.label)}</text>`;
    out += label;
    out += `<text class="bar-value" x="${(labelW + chartW + 10).toFixed(1)}" y="${y + 19}">${esc(formatValue(r.value))}</text>`;
  });
  out += '</svg>';
  return out;
}

// Profile chart: for one country, a 0-100 percentile bar per indicator
// (100 = top of the 12, 0 = bottom). Shows at a glance where the
// country stands on each measure.
function profileChart(country) {
  const width = 1000;
  const rowH = 30;
  const labelW = 170;
  const valueW = 90;
  const chartW = width - labelW - valueW;
  const height = INDICATORS.length * rowH + 8;
  let out = `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Standing of ${esc(country.name)} on each indicator">`;
  INDICATORS.forEach((ind, i) => {
    const y = 4 + i * rowH;
    const sorted = [...COUNTRIES].sort((a, b) => a[ind.id] - b[ind.id]);
    const rank = sorted.findIndex((c) => c.code === country.code); // 0 = lowest
    const pct = COUNTRIES.length > 1 ? (rank / (COUNTRIES.length - 1)) * 100 : 100;
    const w = Math.max(3, (pct / 100) * chartW);
    out += `<rect class="bar-track" x="${labelW}" y="${y + 6}" width="${chartW}" height="16" rx="3"></rect>`;
    out += `<rect class="bar-fill" x="${labelW}" y="${y + 6}" width="${w.toFixed(1)}" height="16" rx="3"></rect>`;
    out += `<text class="bar-label" x="${labelW - 10}" y="${y + 19}" text-anchor="end">${esc(ind.label)}</text>`;
    out += `<text class="bar-value" x="${labelW + chartW + 10}" y="${y + 19}">${rank + 1} of ${COUNTRIES.length}</text>`;
  });
  out += '</svg>';
  return out;
}

// Grouped comparison chart: one indicator, one bar per selected
// country, so the eye compares lengths directly.
function compareChart(countries, indicator) {
  const rows = [...countries]
    .sort((a, b) => b[indicator.id] - a[indicator.id])
    .map((c) => ({ label: c.name, value: c[indicator.id], href: '#/country/' + c.code }));
  return barChart(rows, (v) => formatIndicator(indicator, v), {
    aria: 'Comparison of ' + indicator.label,
    labelWidth: 150,
  });
}
