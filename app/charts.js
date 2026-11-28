// Hand-drawn canvas charts: a grouped bar chart for the six-month trend
// and a donut for this month's spending by category. No chart library —
// the site's first load stays small and every pixel is ours.

import { rpShort } from './format.js';

// Size a canvas to its box and scale for sharp rendering on retina screens.
function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width));
  const height = Math.max(1, Math.round(rect.height));
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

function font(size, weight = 600) {
  return `${weight} ${size}px -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`;
}

// Grouped bars: income (teal) vs spending (terracotta) for six months.
export function drawTrendChart(canvas, monthly) {
  const { ctx, width, height } = setupCanvas(canvas);
  const padLeft = 52;
  const padRight = 8;
  const padTop = 26;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const max = Math.max(...monthly.flatMap((m) => [m.income, m.spending])) * 1.08;

  ctx.clearRect(0, 0, width, height);
  ctx.font = font(11, 500);
  ctx.fillStyle = '#8a8378';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  // Gridlines + y labels, 4 steps.
  for (let i = 0; i <= 4; i++) {
    const value = (max / 1.08) * (i / 4);
    const y = padTop + plotH - (plotH * i) / 4;
    ctx.strokeStyle = i === 0 ? '#d8d2c4' : '#ece7db';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - padRight, y);
    ctx.stroke();
    ctx.fillText(rpShort(value), padLeft - 8, y);
  }

  const groupW = plotW / monthly.length;
  const barW = Math.min(26, groupW * 0.26);
  monthly.forEach((m, i) => {
    const cx = padLeft + groupW * i + groupW / 2;
    const incomeH = (m.income / max) * plotH;
    const spendH = (m.spending / max) * plotH;
    // Income bar (teal).
    ctx.fillStyle = '#0f766e';
    roundBar(ctx, cx - barW - 3, padTop + plotH - incomeH, barW, incomeH);
    // Spending bar (terracotta).
    ctx.fillStyle = '#c2410c';
    roundBar(ctx, cx + 3, padTop + plotH - spendH, barW, spendH);
    // Month label.
    ctx.fillStyle = '#57534a';
    ctx.font = font(12, 600);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(m.month, cx, padTop + plotH + 8);
  });
}

function roundBar(ctx, x, y, w, h) {
  const r = Math.min(4, w / 2, h);
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
}

// Donut: share of this month's spending per category, with a total in the
// middle. `slices` is [{ label, value, color }].
export function drawDonut(canvas, slices) {
  const { ctx, width, height } = setupCanvas(canvas);
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 6;
  const inner = outer * 0.62;
  ctx.clearRect(0, 0, width, height);

  let angle = -Math.PI / 2;
  slices.forEach((s) => {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    // Thin white gap between slices.
    ctx.strokeStyle = '#fdfbf6';
    ctx.lineWidth = 2;
    ctx.stroke();
    angle += sweep;
  });

  // Punch the hole.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  // Total in the middle.
  ctx.fillStyle = '#292524';
  ctx.font = font(15, 700);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Total', cx, cy - 13);
  ctx.font = font(13, 700);
  ctx.fillText(rpShort(total), cx, cy + 7);
}
