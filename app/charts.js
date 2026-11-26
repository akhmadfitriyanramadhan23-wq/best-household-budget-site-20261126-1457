// Canvas charts, drawn by hand — no chart library, no network.
// Two charts: the spending donut on the dashboard and the six-month
// income-vs-spending bars on the history page. Both read their data from
// the store, so they move when the household's figures move.

import { CATEGORIES } from './data.js';
import { actualFor } from './state.js';
import { money } from './format.js';

const FONT = '12px system-ui, -apple-system, sans-serif';

function setupCanvas(canvas, height) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 300;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

export function drawDonut(canvas, monthKey) {
  const probeWidth = canvas.clientWidth || canvas.parentElement.clientWidth || 300;
  const narrow = probeWidth < 480;
  const { ctx, width, height } = setupCanvas(canvas, narrow ? 340 : 210);
  const total = CATEGORIES.reduce((s, c) => s + actualFor(c.id, monthKey), 0);
  const cx = narrow ? Math.round(width / 2) : 105;
  const cy = 105;
  const r = 82;
  const inner = 52;
  let angle = -Math.PI / 2;
  for (const c of CATEGORIES) {
    const value = actualFor(c.id, monthKey);
    const sweep = (value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = c.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = '#faf6ef';
  ctx.fill();
  ctx.fillStyle = '#1d4a38';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(money(total), cx, cy - 2);
  ctx.font = FONT;
  ctx.fillStyle = '#6b6257';
  ctx.fillText('spent in ' + monthKey[0].toUpperCase() + monthKey.slice(1), cx, cy + 16);
  // Legend, drawn as text so the chart reads even without the table.
  // Wide screens: one column to the right of the ring. Narrow screens
  // (phones): two columns underneath it, so nothing is clipped.
  ctx.textAlign = 'left';
  ctx.font = FONT;
  if (narrow) {
    const colW = Math.floor(width / 2);
    CATEGORIES.forEach((c, i) => {
      const value = actualFor(c.id, monthKey);
      const x = 8 + (i % 2) * colW;
      const y = 222 + Math.floor(i / 2) * 19;
      ctx.fillStyle = c.color;
      ctx.fillRect(x, y - 9, 10, 10);
      ctx.fillStyle = '#2b2620';
      ctx.fillText(`${c.name} ${money(value)}`, x + 15, y);
    });
    return;
  }
  let y = 14;
  for (const c of CATEGORIES) {
    const value = actualFor(c.id, monthKey);
    ctx.fillStyle = c.color;
    ctx.fillRect(218, y - 9, 10, 10);
    ctx.fillStyle = '#2b2620';
    ctx.fillText(`${c.name} ${money(value)}`, 233, y);
    y += 19;
  }
  void width;
  void height;
}

export function drawHistoryBars(canvas, history) {
  const { ctx, width, height } = setupCanvas(canvas, 260);
  const padL = 46;
  const padB = 28;
  const padT = 12;
  const plotW = width - padL - 14;
  const plotH = height - padT - padB;
  const max = Math.max(...history.map((h) => h.income)) * 1.08;
  const groupW = plotW / history.length;
  const barW = Math.min(30, (groupW - 18) / 2);
  // Gridlines + y labels.
  ctx.font = FONT;
  ctx.fillStyle = '#6b6257';
  ctx.strokeStyle = '#e3dccb';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const v = (max / 4) * i;
    const y = padT + plotH - (v / max) * plotH;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(width - 14, y);
    ctx.stroke();
    ctx.fillText('$' + Math.round(v / 1000) + 'k', padL - 6, y + 4);
  }
  const names = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
  history.forEach((h, i) => {
    const gx = padL + i * groupW + (groupW - barW * 2 - 6) / 2;
    const ih = (h.income / max) * plotH;
    const sh = (h.spending / max) * plotH;
    ctx.fillStyle = '#1d4a38';
    ctx.fillRect(gx, padT + plotH - ih, barW, ih);
    ctx.fillStyle = '#d98e32';
    ctx.fillRect(gx + barW + 6, padT + plotH - sh, barW, sh);
    ctx.fillStyle = '#2b2620';
    ctx.textAlign = 'center';
    ctx.fillText(names[i], padL + i * groupW + groupW / 2, height - 8);
    ctx.fillStyle = '#6b6257';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(Math.round((1 - h.spending / h.income) * 100) + '% saved', padL + i * groupW + groupW / 2, padT + plotH - Math.max(ih, sh) - 5);
    ctx.font = FONT;
  });
  // Key.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1d4a38';
  ctx.fillRect(padL, 2, 10, 10);
  ctx.fillStyle = '#2b2620';
  ctx.fillText('Income', padL + 15, 11);
  ctx.fillStyle = '#d98e32';
  ctx.fillRect(padL + 80, 2, 10, 10);
  ctx.fillStyle = '#2b2620';
  ctx.fillText('Spending', padL + 95, 11);
}
