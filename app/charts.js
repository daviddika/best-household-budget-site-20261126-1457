// Pembangun grafik SVG DompetKeluarga — tanpa pustaka, tanpa jaringan.
import { formatRp } from './data.js';

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

// Donat: [{label, value, color}]
export function donutChart(parts, size = 220) {
  const total = parts.reduce((a, p) => a + p.value, 0);
  if (total <= 0) return '<p class="muted">Belum ada pengeluaran bulan ini.</p>';
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, inner = r - 34;
  let angle = -Math.PI / 2;
  let paths = '';
  for (const p of parts) {
    const frac = p.value / total;
    const a0 = angle, a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1), yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0), yi0 = cy + inner * Math.sin(a0);
    paths += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${p.color}"><title>${escapeHtml(p.label)}: ${formatRp(p.value)}</title></path>`;
  }
  const legend = parts.map((p) => `<li><span class="dot" style="background:${p.color}"></span>${escapeHtml(p.label)} — <strong>${formatRp(p.value)}</strong> (${Math.round(p.value / total * 100)}%)</li>`).join('');
  return `<div class="donut-wrap"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Donat kategori pengeluaran">${paths}<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${formatRp(total)}</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-label">Total keluar</text></svg><ul class="legend">${legend}</ul></div>`;
}

// Grafik batang berkelompok: months = [{label, income, expense}]
export function barChart(months) {
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.expense]));
  const W = 640, H = 300, padL = 70, padB = 34, padT = 16;
  const plotW = W - padL - 16, plotH = H - padT - padB;
  const groupW = plotW / months.length;
  const barW = Math.min(34, (groupW - 24) / 2);
  let bars = '', labels = '', grid = '';
  const steps = 4;
  for (let i = 0; i <= steps; i++) {
    const v = (max * i) / steps;
    const y = padT + plotH - (plotH * i) / steps;
    grid += `<line x1="${padL}" y1="${y}" x2="${W - 16}" y2="${y}" class="grid-line"/><text x="${padL - 8}" y="${y + 4}" text-anchor="end" class="axis">${(v / 1000000).toFixed(1)} jt</text>`;
  }
  months.forEach((m, i) => {
    const gx = padL + i * groupW + groupW / 2;
    const hi = (m.income / max) * plotH, he = (m.expense / max) * plotH;
    bars += `<rect x="${(gx - barW - 3).toFixed(1)}" y="${(padT + plotH - hi).toFixed(1)}" width="${barW}" height="${hi.toFixed(1)}" fill="#0f766e" rx="3"><title>${m.label} pemasukan ${formatRp(m.income)}</title></rect>`;
    bars += `<rect x="${(gx + 3).toFixed(1)}" y="${(padT + plotH - he).toFixed(1)}" width="${barW}" height="${he.toFixed(1)}" fill="#d97706" rx="3"><title>${m.label} pengeluaran ${formatRp(m.expense)}</title></rect>`;
    labels += `<text x="${gx.toFixed(1)}" y="${H - 12}" text-anchor="middle" class="axis">${escapeHtml(m.label)}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Grafik batang pemasukan dan pengeluaran 6 bulan">${grid}${bars}${labels}</svg>
  <p class="chart-key"><span class="dot" style="background:#0f766e"></span> Pemasukan &nbsp; <span class="dot" style="background:#d97706"></span> Pengeluaran</p>`;
}

// Bilah progres anggaran: pct boleh melebihi 100.
export function progressBar(pct, color) {
  const shown = Math.min(100, Math.max(0, pct));
  const cls = pct > 100 ? 'bar-over' : pct >= 80 ? 'bar-warn' : 'bar-ok';
  return `<div class="bar" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><div class="${cls}" style="width:${shown.toFixed(1)}%;${color ? 'background:' + color : ''}"></div></div>`;
}
