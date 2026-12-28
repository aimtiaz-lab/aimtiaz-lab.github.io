// Small SVG line/area chart helper used by the project simulations.
// lineChart(svg, {x:[...], series:[{y:[...], stroke, width, dash, fill, area}], xmin, xmax, ymin, ymax,
//                 xticks:[...], xfmt, yticks:n, yfmt, ylabel, xlabel, marks:[{x, label}], hline:[{y,label,dash}]})
window.lineChart = function (svg, o) {
  const NS = 'http://www.w3.org/2000/svg';
  const W = svg.clientWidth || 600, H = svg.clientHeight || 300;
  const L = o.left ?? 52, R = o.right ?? 16, T = 14, B = o.xlabel ? 46 : 30;
  const x = o.x, n = x.length;
  const xmin = o.xmin ?? x[0], xmax = o.xmax ?? x[n - 1];
  let ymin = o.ymin, ymax = o.ymax;
  if (ymin == null || ymax == null) {
    let lo = Infinity, hi = -Infinity;
    o.series.forEach(s => s.y.forEach(v => { if (v < lo) lo = v; if (v > hi) hi = v; }));
    if (ymin == null) ymin = Math.min(0, lo);
    if (ymax == null) ymax = hi * 1.08 || 1;
  }
  const sx = v => L + (v - xmin) / (xmax - xmin) * (W - L - R);
  const sy = v => T + (1 - (v - ymin) / (ymax - ymin)) * (H - T - B);
  const el = (t, a, txt) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; };
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.replaceChildren();
  const g = el('g', { class: 'grid' }); svg.appendChild(g);
  const yt = o.yticks ?? 4, yfmt = o.yfmt ?? (v => Math.round(v));
  for (let i = 0; i <= yt; i++) {
    const v = ymin + (ymax - ymin) * i / yt, yy = sy(v);
    g.appendChild(el('line', { x1: L, x2: W - R, y1: yy, y2: yy }));
    svg.appendChild(el('text', { x: L - 8, y: yy + 4, 'text-anchor': 'end' }, yfmt(v)));
  }
  (o.xticks || []).forEach(v => svg.appendChild(el('text', { x: sx(v), y: H - B + 18, 'text-anchor': 'middle' }, o.xfmt ? o.xfmt(v) : v)));
  if (o.xlabel) svg.appendChild(el('text', { x: L + (W - L - R) / 2, y: H - 6, 'text-anchor': 'middle' }, o.xlabel));
  if (o.ylabel) svg.appendChild(el('text', { x: 12, y: T + (H - T - B) / 2, 'text-anchor': 'middle', transform: `rotate(-90 12 ${T + (H - T - B) / 2})` }, o.ylabel));
  (o.hline || []).forEach(h => {
    svg.appendChild(el('line', { x1: L, x2: W - R, y1: sy(h.y), y2: sy(h.y), stroke: '#F3F5F8', 'stroke-width': 1.2, 'stroke-dasharray': h.dash || '6 6' }));
    if (h.label) svg.appendChild(el('text', { x: W - R - 4, y: sy(h.y) - 7, 'text-anchor': 'end', style: 'fill:#F3F5F8' }, h.label));
  });
  o.series.forEach(s => {
    let d = '';
    for (let i = 0; i < n; i++) { const v = s.y[i]; if (v == null || isNaN(v)) continue; d += (d ? 'L' : 'M') + sx(x[i]).toFixed(1) + ' ' + sy(v).toFixed(1); }
    if (s.area) {
      const base = s.base ?? ymin;
      const a = d + `L${sx(x[n - 1]).toFixed(1)} ${sy(base)}L${sx(x[0]).toFixed(1)} ${sy(base)}Z`;
      svg.appendChild(el('path', { d: a, fill: s.fill || '#4A5870', stroke: 'none' }));
    }
    if (s.stroke !== 'none') svg.appendChild(el('path', { d, fill: 'none', stroke: s.stroke || '#F3F5F8', 'stroke-width': s.width || 2, 'stroke-dasharray': s.dash || '', 'stroke-linejoin': 'round' }));
    if (s.label) { const i = s.labelAt ?? n - 1; svg.appendChild(el('text', { x: sx(x[i]) + (s.dx || 6), y: sy(s.y[i]) + (s.dy || 4), style: 'fill:' + (s.stroke && s.stroke !== 'none' ? s.stroke : '#F3F5F8') }, s.label)); }
  });
  (o.marks || []).forEach(m => {
    svg.appendChild(el('line', { x1: sx(m.x), x2: sx(m.x), y1: T, y2: H - B, stroke: '#B7C1CF', 'stroke-width': 1, 'stroke-dasharray': '3 4' }));
    if (m.label) { const right = sx(m.x) > W - R - 110; svg.appendChild(el('text', { x: sx(m.x) + (right ? -6 : 6), y: T + 12 + (m.row || 0) * 16, 'text-anchor': right ? 'end' : 'start' }, m.label)); }
  });
  return { sx, sy };
};
window.onResize = function (el, fn) { const ro = new ResizeObserver(() => fn()); ro.observe(el); return ro; };
window.fmt = (v, d = 0) => Number(v).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
