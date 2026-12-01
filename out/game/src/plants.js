// Verdant Vale — how each crop looks at each stage of growth. Flat
// vector shapes on canvas, no images: a plant must read at a glance,
// from a seed dot to a fruiting plant, at every size the sheet shows.

import { CROPS } from './config.js';

// Draw one plant centred at (x, y) — y is the soil line — at the given
// stage (0 seed, 1 sprout, 2 growing, 3 mature) and pixel height.
export function drawPlant(ctx, cropId, stage, x, y, h) {
  const crop = CROPS[cropId];
  ctx.save();
  ctx.lineCap = 'round';
  if (stage === 0) {
    // A seed: three dots pressed into the soil.
    ctx.fillStyle = '#5d4632';
    for (const [dx, dy] of [[-7, -2], [0, -4], [7, -2]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  // Stem, taller with the stage.
  const stemH = h * (stage === 1 ? 0.35 : stage === 2 ? 0.62 : 0.8);
  const top = y - stemH;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = Math.max(3, h * 0.06);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 4, y - stemH * 0.6, x, top);
  ctx.stroke();
  // Leaves, more of them as the plant grows.
  const leaves = stage === 1 ? 2 : stage === 2 ? 4 : 6;
  for (let i = 0; i < leaves; i++) {
    const t = 0.25 + (i / leaves) * 0.6;
    const lx = x + (i % 2 === 0 ? -1 : 1) * h * 0.16;
    const ly = y - stemH * t;
    const s = h * 0.13;
    ctx.fillStyle = i % 2 === 0 ? crop.leaf : crop.sprout;
    ctx.beginPath();
    ctx.ellipse(lx, ly, s, s * 0.45, (i % 2 === 0 ? -1 : 1) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fruit only when mature, drawn in the crop's own shape.
  if (stage === 3) drawFruit(ctx, cropId, crop, x, top, h);
  ctx.restore();
}

function drawFruit(ctx, cropId, crop, x, top, h) {
  ctx.fillStyle = crop.fruit;
  if (cropId === 'pea') {
    // Pods hanging from the vine.
    for (const [dx, dy] of [[-12, 6], [10, 2], [0, 14]]) {
      ctx.save();
      ctx.translate(x + dx, top + dy);
      ctx.rotate(dx > 0 ? 0.5 : -0.5);
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (cropId === 'tomato') {
    for (const [dx, dy, r] of [[-11, 4, 8], [11, 8, 8], [0, -6, 9]]) {
      ctx.beginPath();
      ctx.arc(x + dx, top + dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3f7038';
      ctx.beginPath();
      ctx.arc(x + dx, top + dy - r + 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
    }
  } else if (cropId === 'carrot') {
    // Orange shoulders poking out of the soil.
    for (const [dx, w] of [[-10, 9], [9, 9], [0, 10]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx, top + 26, w, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'pumpkin') {
    ctx.beginPath();
    ctx.ellipse(x, top + 12, 17, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b87a1a';
    ctx.lineWidth = 2;
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.ellipse(x + dx, top + 12, 4, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (cropId === 'berry') {
    for (const [dx, dy] of [[-12, 0], [12, 4], [-4, -8], [6, -10], [0, 8]]) {
      ctx.beginPath();
      ctx.arc(x + dx, top + dy, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// A small crop badge for the shop and inventory rows: the mature plant,
// shrunk into a 28-pixel circle of soil.
export function drawCropBadge(ctx, cropId, x, y) {
  ctx.save();
  ctx.fillStyle = '#7a5c40';
  ctx.beginPath();
  ctx.arc(x, y, 15, 0, Math.PI * 2);
  ctx.fill();
  drawPlant(ctx, cropId, 3, x, y + 8, 26);
  ctx.restore();
}
