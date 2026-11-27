// Rumah Tangga — charts: plain canvas, no library. Both draw from data only,
// so the same figures always draw the same picture.

const PALETTE = ['#0e7a4d', '#d97706', '#2563eb', '#7c3aed', '#db2777', '#0891b2', '#65a30d', '#94a3b8'];

function fitCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width * dpr));
  const h = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: rect.width, h: rect.height };
}

function shortMonth(iso) {
  // Rows only ever span June..November 2026; index from June (month 6).
  const names = ['Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov'];
  const m = Number(iso.split('-')[1]);
  return names[m - 6] || iso;
}

function billions(n) {
  return (n / 1000000).toFixed(1).replace('.', ',') + ' jt';
}

// Grouped bars: income (green) vs spending (amber) per month.
export function drawMonthBars(canvas, rows) {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const padL = 44;
  const padB = 26;
  const padT = 12;
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spent)), 1);
  const plotW = w - padL - 8;
  const plotH = h - padT - padB;
  const slot = plotW / rows.length;
  const barW = Math.min(26, (slot - 14) / 2);

  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#5f6f66';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const v = (max / 4) * i;
    const y = padT + plotH - (plotH * i) / 4;
    ctx.fillText(billions(v), padL - 6, y + 4);
    ctx.strokeStyle = '#e8ece7';
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - 8, y);
    ctx.stroke();
  }

  rows.forEach((r, i) => {
    const cx = padL + slot * i + slot / 2;
    const inH = (r.income / max) * plotH;
    const outH = (r.spent / max) * plotH;
    ctx.fillStyle = '#0e7a4d';
    ctx.fillRect(cx - barW - 2, padT + plotH - inH, barW, inH);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(cx + 2, padT + plotH - outH, barW, outH);
    ctx.fillStyle = '#1e2a24';
    ctx.textAlign = 'center';
    ctx.fillText(shortMonth(r.month), cx, h - 8);
  });
}

// Donut: share of spending per category, with a centre total.
export function drawCategoryDonut(canvas, slices, total) {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;
  const outer = Math.min(w, h) / 2 - 10;
  const inner = outer * 0.62;
  const sum = slices.reduce((a, s) => a + s.spent, 0) || 1;
  let angle = -Math.PI / 2;
  slices.forEach((s, i) => {
    const sweep = (s.spent / sum) * Math.PI * 2;
    if (sweep <= 0) return;
    ctx.beginPath();
    ctx.fillStyle = PALETTE[i % PALETTE.length];
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fill();
    angle += sweep;
  });
  // Punch the hole.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1e2a24';
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(billions(total), cx, cy - 2);
  ctx.fillStyle = '#5f6f66';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('belanja bulan ini', cx, cy + 15);
}

export { PALETTE };
