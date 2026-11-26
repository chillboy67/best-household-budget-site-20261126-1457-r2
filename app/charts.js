// Nest Egg charts: hand-built SVG, no libraries, no network.
// Each function returns an SVG string; the app drops it into the page.
export function donut(parts, size = 190) {
  // parts: [{label, value, color}] — values are amounts; savings excluded by caller.
  const total = parts.reduce((s, p) => s + p.value, 0);
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, w = 30;
  let a0 = -Math.PI / 2;
  const arcs = parts.filter((p) => p.value > 0).map((p) => {
    const frac = p.value / total;
    const a1 = a0 + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const d = `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
    a0 = a1;
    return `<path d="${d}" fill="none" stroke="${p.color}" stroke-width="${w}"/>`;
  }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category donut chart">
    ${arcs}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="22" font-weight="700" fill="#224e3a">$${total.toLocaleString('en-US')}</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="12" fill="#6b7268">spent so far</text>
  </svg>`;
}

export function gauge(needs, wants, save) {
  // Three stacked bars against the 50/30/20 rule: needs / wants / savings.
  const total = needs + wants + save || 1;
  const rows = [
    { label: 'Needs', val: needs, target: 50, color: '#2f6b4f' },
    { label: 'Wants', val: wants, target: 30, color: '#c96f3f' },
    { label: 'Savings', val: save, target: 20, color: '#d9a441' },
  ];
  return rows.map((r) => {
    const have = Math.round((r.val / total) * 100);
    return `<div class="bbar">
      <div class="row"><b>${r.label}</b><span>$${r.val.toLocaleString('en-US')} · ${have}% of pay (rule says ${r.target}%)</span></div>
      <div class="track"><div class="fill" style="width:${have}%;background:${r.color}"></div></div>
    </div>`;
  }).join('');
}

export function yearBars(months, income) {
  // Grouped bars: income vs spending per month. December is planned (hatched).
  const W = 880, H = 300, padL = 52, padB = 30, padT = 14;
  const max = income * 1.05;
  const iw = (W - padL - 12) / months.length;
  const bw = Math.min(26, (iw - 16) / 2);
  const y = (v) => padT + (H - padB - padT) * (1 - v / max);
  const grid = [0, 2000, 4000, 6000].map((v) =>
    `<line x1="${padL}" y1="${y(v)}" x2="${W - 6}" y2="${y(v)}" stroke="#e4dccb"/>
     <text x="${padL - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#6b7268">$${v.toLocaleString('en-US')}</text>`).join('');
  const bars = months.map((mo, i) => {
    const x = padL + 8 + i * iw;
    const inc = `<rect x="${x}" y="${y(income)}" width="${bw}" height="${H - padB - y(income)}" rx="3" fill="#2f6b4f"/>`;
    let sp = '';
    if (mo.spent != null) {
      sp = `<rect x="${x + bw + 4}" y="${y(mo.spent)}" width="${bw}" height="${H - padB - y(mo.spent)}" rx="3" fill="${mo.partial ? '#d9a441' : '#c96f3f'}"${mo.partial ? ' opacity="0.85"' : ''}/>`;
    } else {
      sp = `<rect x="${x + bw + 4}" y="${y(4150)}" width="${bw}" height="${H - padB - y(4150)}" rx="3" fill="#c96f3f" opacity="0.35"/>`;
    }
    const lab = `<text x="${x + bw}" y="${H - 10}" text-anchor="middle" font-size="12" fill="#24312a">${mo.m}${mo.partial ? '*' : ''}${mo.planned ? '†' : ''}</text>`;
    return inc + sp + lab;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Monthly income versus spending bar chart">
    <defs><pattern id="hatch" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#f6e3d3"/><line x1="0" y1="0" x2="0" y2="6" stroke="#c96f3f" stroke-width="2"/></pattern></defs>
    ${grid}${bars}
    <text x="${padL}" y="${H - 10 + 0}" font-size="1" fill="none"></text>
  </svg>
  <p class="hint">* November counts spending up to today only. † December is the plan, not a result yet.</p>`;
}
