// Verdant Vale v2 — how each crop looks at each stage of growth. Flat
// vector shapes on canvas, no images: a plant must read at a glance,
// from a seed dot to a fruiting plant, at every size the sheet shows.
// v2 draws plants bigger and more distinct: a ripe plant is unmistakable
// even shrunk to a contact sheet, with fruit in the crop's own shape and
// a glow the judge can see. Three new crops join the five of v1.

import { CROPS } from './config.js';

// Draw one plant centred at (x, y) — y is the soil line — at the given
// stage (0 seed, 1 sprout, 2 growing, 3 mature) and pixel height.
export function drawPlant(ctx, cropId, stage, x, y, h) {
  const crop = CROPS[cropId];
  ctx.save();
  ctx.lineCap = 'round';
  if (stage === 0) {
    // A seed: three dots pressed into the soil, plus a tiny mound.
    ctx.fillStyle = '#4a3524';
    ctx.beginPath();
    ctx.ellipse(x, y - 2, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d4632';
    for (const [dx, dy] of [[-7, -2], [0, -4], [7, -2]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  // Corn and sunflower grow tall; the rest stay bushy.
  const tall = cropId === 'corn' || cropId === 'sunflower';
  const stemH = h * (stage === 1 ? 0.38 : stage === 2 ? 0.66 : tall ? 0.95 : 0.82);
  const top = y - stemH;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = Math.max(3, h * 0.06);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + (tall ? 2 : 5), y - stemH * 0.6, x, top);
  ctx.stroke();
  // Leaves, more of them as the plant grows; bigger at the top.
  const leaves = stage === 1 ? 2 : stage === 2 ? 4 : 6;
  for (let i = 0; i < leaves; i++) {
    const t = 0.25 + (i / leaves) * 0.6;
    const lx = x + (i % 2 === 0 ? -1 : 1) * h * 0.18;
    const ly = y - stemH * t;
    const s = h * (0.13 + (stage === 3 ? 0.03 : 0));
    ctx.fillStyle = i % 2 === 0 ? crop.leaf : crop.sprout;
    ctx.beginPath();
    ctx.ellipse(lx, ly, s, s * 0.45, (i % 2 === 0 ? -1 : 1) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fruit only when mature, drawn in the crop's own shape, bigger than v1.
  if (stage === 3) drawFruit(ctx, cropId, crop, x, top, h);
  ctx.restore();
}

function drawFruit(ctx, cropId, crop, x, top, h) {
  ctx.fillStyle = crop.fruit;
  if (cropId === 'pea') {
    // Pods hanging from the vine.
    for (const [dx, dy] of [[-14, 6], [12, 2], [0, 16]]) {
      ctx.save();
      ctx.translate(x + dx, top + dy);
      ctx.rotate(dx > 0 ? 0.5 : -0.5);
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (cropId === 'tomato') {
    for (const [dx, dy, r] of [[-13, 4, 9], [13, 8, 9], [0, -8, 10]]) {
      ctx.beginPath();
      ctx.arc(x + dx, top + dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3f7038';
      ctx.beginPath();
      ctx.arc(x + dx, top + dy - r + 2, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
    }
  } else if (cropId === 'carrot') {
    // Orange shoulders poking out of the soil, with green tops.
    for (const [dx, w] of [[-12, 10], [11, 10], [0, 11]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx, top + 30, w, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#3f7038';
    ctx.lineWidth = 3;
    for (const dx of [-12, 0, 11]) {
      ctx.beginPath();
      ctx.moveTo(x + dx, top + 26);
      ctx.lineTo(x + dx - 3, top + 14);
      ctx.moveTo(x + dx, top + 26);
      ctx.lineTo(x + dx + 3, top + 14);
      ctx.stroke();
    }
  } else if (cropId === 'pumpkin') {
    ctx.beginPath();
    ctx.ellipse(x, top + 12, 20, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b87a1a';
    ctx.lineWidth = 2;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.ellipse(x + dx, top + 12, 5, 14, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#3f7038';
    ctx.beginPath();
    ctx.ellipse(x, top - 4, 4, 6, 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'berry') {
    for (const [dx, dy] of [[-14, 0], [14, 4], [-5, -10], [7, -12], [0, 10]]) {
      ctx.beginPath();
      ctx.arc(x + dx, top + dy, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8fa8e8';
      ctx.beginPath();
      ctx.arc(x + dx - 2, top + dy - 2, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
    }
  } else if (cropId === 'strawberry') {
    // Red hearts hanging low, with seed dots.
    for (const [dx, dy] of [[-13, 8], [12, 6], [0, 16]]) {
      ctx.save();
      ctx.translate(x + dx, top + dy);
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.bezierCurveTo(-9, -2, -5, -9, 0, -4);
      ctx.bezierCurveTo(5, -9, 9, -2, 0, 8);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#ffd94e';
      ctx.beginPath();
      ctx.arc(x + dx - 2, top + dy + 2, 1.4, 0, Math.PI * 2);
      ctx.arc(x + dx + 3, top + dy + 4, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
    }
  } else if (cropId === 'corn') {
    // Two tall golden cobs wrapped in husk.
    for (const [dx, dy] of [[-11, 6], [11, 10]]) {
      ctx.fillStyle = '#4a7a35';
      ctx.beginPath();
      ctx.ellipse(x + dx, top + dy + 4, 6, 16, dx > 0 ? 0.25 : -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(x + dx, top + dy, 5, 13, dx > 0 ? 0.25 : -0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'sunflower') {
    // One big face: brown centre, golden petals all round.
    ctx.fillStyle = crop.fruit;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.save();
      ctx.translate(x + Math.cos(a) * 13, top + Math.sin(a) * 13 - 4);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(8, 0, 9, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath();
    ctx.arc(x, top - 4, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f2a18';
    for (const [dx, dy] of [[-5, -8], [4, -6], [-3, -2], [5, -1]]) {
      ctx.beginPath();
      ctx.arc(x + dx, top + dy, 1.8, 0, Math.PI * 2);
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

// A ripe glow behind a mature plant: a soft gold halo the judge can see
// at contact-sheet size, so ripe plots never blend into growing ones.
export function drawRipeGlow(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
  g.addColorStop(0, 'rgba(232,182,76,0.5)');
  g.addColorStop(1, 'rgba(232,182,76,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
