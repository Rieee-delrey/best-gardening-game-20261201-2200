// Verdant Vale v2 — everything the player sees, drawn on one canvas:
// the top bar with a 28-day season calendar, the side panel with tools,
// seeds, harvest and the market's prices, three beds, a garden path
// where the gardener, the seed merchant and the market customer stand,
// and the bottom bar with the day's message and the villager orders.
// The cover screenshot is this same screen, so legibility here is the
// entry's first impression. v2 is denser and more alive than v1: bigger
// plants, a gardener watering in the open, NPCs, weather, bees and
// butterflies — and a winter tint that pales the whole garden in the
// cold season, so the seasons read even before the calendar does.

import {
  CANVAS_W, CANVAS_H, CROPS, CROP_ORDER, SEASONS, TOOLS,
  BEDS, PLOTS_PER_BED, FERTILITY_MAX, TOTAL_DAYS,
} from './config.js';
import { seasonIndex, dayInSeason, bedOf, bedPlotOf } from './state.js';
import { isMature, growthStage, sellPrice, isFlowering } from './garden.js';
import { drawPlant, drawCropBadge, drawRipeGlow } from './plants.js';

const INK = '#2f3a2d';
const CREAM = '#f7f3e8';
const PANEL = '#efe7d3';
const SOIL = '#7a5c40';
const SOIL_WET = '#5d4632';
const GRASS = '#69a84f';
const GRASS_DARK = '#5c9445';
const BED_NAMES = ['Bed A', 'Bed B', 'Bed C'];

const GARDEN_X = 262;
const GARDEN_W = CANVAS_W - GARDEN_X - 12;
const PLOT_W = 150;
const PLOT_H = 150;
const BED_GAP = 18;

// Side-panel geometry, shared with input.js so a click and its picture
// always agree. One source of truth for every hit area.
export const TOOL_Y0 = 108;
export const TOOL_STEP = 32;
export const TOOL_H = 28;
export const SEED_Y0 = 272;
export const SEED_STEP = 40;
export const SEED_H = 36;
export const SELL_Y = 652;
export const SELL_H = 30;

export function toolRect(i) {
  const col = i % 2;
  const row = Math.floor(i / 2);
  return { x: 12 + col * 114, y: TOOL_Y0 + row * TOOL_STEP, w: 110, h: TOOL_H };
}
export function seedRect(i) {
  return { x: 12, y: SEED_Y0 + i * SEED_STEP, w: 226, h: SEED_H };
}
export function sellRect() {
  return { x: 12, y: SELL_Y, w: 226, h: SELL_H };
}
export function endDayRect() {
  return { x: CANVAS_W - 218, y: 712, w: 200, h: 72 };
}
export function orderChipRect(i) {
  return { x: 16 + i * 316, y: 746, w: 300, h: 34 };
}

export function plotRect(index) {
  const bed = bedOf(index);
  const col = bedPlotOf(index);
  const bedW = PLOTS_PER_BED * PLOT_W + (PLOTS_PER_BED - 1) * 14;
  const bedX = GARDEN_X + (GARDEN_W - bedW) / 2;
  const bedY = 92 + bed * (PLOT_H + BED_GAP + 24);
  return {
    x: bedX + col * (PLOT_W + 14),
    y: bedY + 24,
    w: PLOT_W,
    h: PLOT_H,
    bedX, bedY, bedW,
  };
}

// The gardener's spot on the garden path, and the two NPCs beside him.
export function gardenerPos() {
  return { x: 700, y: 678 };
}
export function npcPos(kind) {
  if (kind === 'bram') return { x: 330, y: 678 };
  return { x: 1020, y: 678 }; // lila
}

// A crop's short name for tight places: the second word of its name.
export function shortName(cropId) {
  return CROPS[cropId].name.split(' ')[1] || CROPS[cropId].name;
}

export function drawScreen(ctx, state, ui) {
  const season = SEASONS[seasonIndex(state.day)];
  drawGrass(ctx, season);
  drawTopBar(ctx, state, season);
  drawSidePanel(ctx, state, ui);
  drawGarden(ctx, state, ui);
  drawPath(ctx, state, ui);
  // Winter pales the garden: a cold tint over the beds and path, so the
  // season reads at a glance even before the calendar does.
  if (seasonIndex(state.day) === 3) {
    ctx.fillStyle = 'rgba(190,210,225,0.16)';
    ctx.fillRect(262, 70, CANVAS_W - 262, 630);
  }
  drawBottomBar(ctx, state, ui);
  drawParticles(ctx, ui.particles);
  if (state.over) drawEndScreen(ctx, state);
  if (ui.mouse && state.tool === 'water') drawWateringCan(ctx, ui.mouse.x, ui.mouse.y);
}

// Grass with deterministic speckles and flowers, so the frame is stable
// and the beds sit on a garden, not on flat beige.
function drawGrass(ctx, season) {
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 70, CANVAS_W, 630);
  ctx.fillStyle = GRASS;
  ctx.fillRect(262, 70, CANVAS_W - 262, 630);
  for (let i = 0; i < 90; i++) {
    const x = 270 + ((i * 137) % 990);
    const y = 78 + ((i * 211) % 610);
    ctx.fillStyle = i % 3 === 0 ? GRASS_DARK : '#79b95c';
    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // A few flowers along the grass, always in the same places.
  for (let i = 0; i < 14; i++) {
    const x = 280 + ((i * 173) % 960);
    const y = 84 + ((i * 97) % 600);
    ctx.fillStyle = ['#f2a81d', '#e0455a', '#f7f3e8'][i % 3];
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTopBar(ctx, state, season) {
  ctx.fillStyle = '#2f3a2d';
  ctx.fillRect(0, 0, CANVAS_W, 70);
  ctx.fillStyle = '#f7f3e8';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('VERDANT VALE', 16, 36);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#c9d6b8';
  ctx.fillText('a gardening game', 238, 38);
  // The season calendar: a 28-day grid, the current day in gold, past
  // days dimmed, each season's week in its own tint.
  const gx = 452;
  const gy = 8;
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const col = (d - 1) % 7;
    const row = Math.floor((d - 1) / 7);
    const x = gx + col * 14;
    const y = gy + row * 14;
    const past = d < state.day;
    const current = d === state.day;
    ctx.fillStyle = current ? '#e8b64c' : past ? '#5a6b52' : SEASONS[row].leaf;
    ctx.fillRect(x, y, 12, 12);
    if (current) {
      ctx.strokeStyle = '#f7f3e8';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 1, y - 1, 14, 14);
    }
  }
  ctx.fillStyle = '#f7f3e8';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${season.name} — Day ${dayInSeason(state.day)} of 7`, 566, 24);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#c9d6b8';
  ctx.fillText(`Year day ${state.day} / 28  ·  favoured: ${CROPS[season.favoured].name}`, 566, 50);
  // Weather today and tomorrow.
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillStyle = '#f7f3e8';
  const wLabel = state.weather === 'rainy' ? 'Rain today' : state.weather === 'cloudy' ? 'Cloudy today' : 'Sunny today';
  ctx.fillText(wLabel, 900, 26);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#c9d6b8';
  const tLabel = state.tomorrow === 'rainy' ? 'Rain' : state.tomorrow === 'cloudy' ? 'Cloud' : 'Sun';
  ctx.fillText(`Tomorrow: ${tLabel}`, 900, 50);
  // Coins, with honey beside them when the bees have paid.
  ctx.textAlign = 'right';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = '#e8b64c';
  ctx.fillText(`${state.coins} coins`, CANVAS_W - 18, 30);
  if (state.honey > 0) {
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillStyle = '#f2c230';
    ctx.fillText(`honey ${state.honey}`, CANVAS_W - 18, 56);
  }
}

function drawSidePanel(ctx, state, ui) {
  ctx.fillStyle = PANEL;
  ctx.fillRect(0, 70, 250, 630);
  ctx.fillStyle = '#d9cdb2';
  ctx.fillRect(250, 70, 2, 630);
  // Tools: eight, in two columns of four.
  sectionTitle(ctx, 'TOOLS', 16, 90);
  TOOLS.forEach((tool, i) => {
    const r = toolRect(i);
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? '#2f3a2d' : CREAM;
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.fillStyle = active ? '#f7f3e8' : INK;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${tool.key}  ${tool.name}`, r.x + 8, r.y + r.h / 2 + 1);
  });
  // Seeds: eight crops, one compact row each.
  sectionTitle(ctx, 'SEEDS — click to plant, BUY for +1', 16, 254);
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const r = seedRect(i);
    const selected = state.tool === 'plant' && state.selectedSeed === id;
    ctx.fillStyle = selected ? '#dfe8c8' : CREAM;
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    drawCropBadge(ctx, id, 32, r.y + r.h / 2);
    ctx.fillStyle = INK;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, 52, r.y + 12);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#5a6b52';
    ctx.fillText(`${crop.grow} nights · ${crop.seed}c · have ${state.seeds[id]}`, 52, r.y + 27);
    ctx.fillStyle = '#8a6b4f';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('BUY', 228, r.y + r.h / 2 + 1);
    ctx.textAlign = 'left';
  });
  // Harvest basket: two compact lines for eight crops, then Sell All.
  sectionTitle(ctx, 'HARVEST BASKET', 16, 600);
  const first = CROP_ORDER.slice(0, 4).map((id) => `${shortName(id)} ${state.harvest[id]}`).join(' · ');
  const second = CROP_ORDER.slice(4).map((id) => `${shortName(id)} ${state.harvest[id]}`).join(' · ');
  ctx.fillStyle = INK;
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(first, 16, 618);
  ctx.fillText(second, 16, 634);
  const r = sellRect();
  ctx.fillStyle = '#2f3a2d';
  roundRect(ctx, r.x, r.y, r.w, r.h, 6);
  ctx.fill();
  ctx.fillStyle = '#f7f3e8';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SELL ALL', 125, r.y + r.h / 2 + 1);
  ctx.textAlign = 'left';
  // Today's market: the season's favourite and what it pays, so the
  // planting choice on the panel is a priced choice, not a guess.
  const fav = SEASONS[seasonIndex(state.day)].favoured;
  ctx.fillStyle = '#6b5a44';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Today: ${shortName(fav)} ${sellPrice(state, fav)}c — season favourite`, 16, 694);
}

function sectionTitle(ctx, text, x, y) {
  ctx.fillStyle = '#6b5a44';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function drawGarden(ctx, state, ui) {
  for (let bed = 0; bed < BEDS; bed++) {
    const first = plotRect(bed * PLOTS_PER_BED);
    const planted = state.plots
      .slice(bed * PLOTS_PER_BED, (bed + 1) * PLOTS_PER_BED)
      .filter((p) => p.crop).length;
    ctx.fillStyle = '#f7f3e8';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(BED_NAMES[bed], first.bedX, first.bedY + 11);
    ctx.fillStyle = '#e8f0dc';
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${planted}/${PLOTS_PER_BED} planted`, first.bedX + first.bedW, first.bedY + 11);
    ctx.textAlign = 'left';
  }
  for (let i = 0; i < state.plots.length; i++) {
    drawPlot(ctx, state, i, ui);
  }
}

function drawPlot(ctx, state, index, ui) {
  const plot = state.plots[index];
  const r = plotRect(index);
  const hover = ui.hoverPlot === index;
  // Soil: darker when wet, with speckles for texture.
  ctx.fillStyle = plot.moisture >= 25 ? SOIL_WET : SOIL;
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath();
    ctx.arc(r.x + 14 + ((i * 53 + index * 29) % 122), r.y + 12 + ((i * 31) % 126), 2, 0, Math.PI * 2);
    ctx.fill();
  }
  if (hover) {
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 8);
    ctx.stroke();
  }
  // Moisture bar along the bottom of the plot.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(r.x + 10, r.y + r.h - 14, r.w - 20, 6);
  ctx.fillStyle = '#6aa8c8';
  ctx.fillRect(r.x + 10, r.y + r.h - 14, (r.w - 20) * (plot.moisture / 100), 6);
  // Fertility as small dots, top right.
  for (let f = 0; f < FERTILITY_MAX; f++) {
    ctx.fillStyle = f < plot.fertility ? '#e8b64c' : 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.arc(r.x + r.w - 14 - f * 12, r.y + 12, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (plot.sprinkler) {
    drawSprinkler(ctx, r);
  } else if (plot.scarecrow) {
    drawScarecrow(ctx, r);
  } else if (plot.hive) {
    drawHive(ctx, r, state);
  } else if (plot.crop) {
    const crop = CROPS[plot.crop];
    const stage = growthStage(plot);
    if (isMature(plot)) drawRipeGlow(ctx, r.x + r.w / 2, r.y + r.h - 60, 62);
    drawPlant(ctx, plot.crop, stage, r.x + r.w / 2, r.y + r.h - 30, 96);
    // Growth progress under the plant, big enough to read at a glance.
    ctx.fillStyle = 'rgba(247,243,232,0.92)';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = isMature(plot) ? 'RIPE — click to harvest' : `${crop.name} ${plot.progress}/${crop.grow}`;
    ctx.fillText(label, r.x + r.w / 2, r.y + 20);
    if (plot.aphids) {
      ctx.fillStyle = '#3a2e22';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText('APHIDS! click to clear', r.x + r.w / 2, r.y + 38);
      for (const [dx, dy] of [[-24, -6], [18, -2], [0, 4]]) {
        ctx.beginPath();
        ctx.arc(r.x + r.w / 2 + dx, r.y + r.h - 62 + dy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = 'rgba(247,243,232,0.55)';
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('empty plot', r.x + r.w / 2, r.y + r.h / 2);
    ctx.textAlign = 'left';
  }
}

function drawSprinkler(ctx, r) {
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  ctx.strokeStyle = '#4a7a98';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 34);
  ctx.lineTo(cx, cy - 10);
  ctx.stroke();
  ctx.fillStyle = '#6aa8c8';
  ctx.beginPath();
  ctx.arc(cx, cy - 14, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8fc4dd';
  ctx.lineWidth = 2;
  for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 14);
    ctx.lineTo(cx + Math.sin(a) * 34, cy - 14 - Math.cos(a) * 22);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(247,243,232,0.92)';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SPRINKLER', cx, r.y + 20);
  ctx.textAlign = 'left';
}

function drawScarecrow(ctx, r) {
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  ctx.strokeStyle = '#8a6b4f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 34);
  ctx.lineTo(cx, cy + 34);
  ctx.moveTo(cx - 30, cy - 12);
  ctx.lineTo(cx + 30, cy - 12);
  ctx.stroke();
  ctx.fillStyle = '#c96f4a';
  ctx.beginPath();
  ctx.arc(cx, cy - 40, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 48, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(247,243,232,0.92)';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SCARECROW', cx, r.y + 20);
  ctx.textAlign = 'left';
}

function drawHive(ctx, r, state) {
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  ctx.fillStyle = '#8a6b4f';
  ctx.fillRect(cx - 4, cy + 10, 8, 26);
  const bands = ['#f2c230', '#e09a2b', '#f2c230', '#e09a2b'];
  bands.forEach((c, i) => {
    ctx.fillStyle = c;
    roundRect(ctx, cx - 26, cy - 26 + i * 13, 52, 13, 4);
    ctx.fill();
  });
  ctx.fillStyle = '#2f3a2d';
  ctx.beginPath();
  ctx.arc(cx, cy + 2, 3, 0, Math.PI * 2);
  ctx.fill();
  // Bees orbit the hive.
  for (let i = 0; i < 3; i++) {
    const a = state.time * 1.4 + (i * Math.PI * 2) / 3;
    const bx = cx + Math.cos(a) * 34;
    const by = cy - 10 + Math.sin(a * 1.7) * 16;
    drawBee(ctx, bx, by);
  }
  ctx.fillStyle = 'rgba(247,243,232,0.92)';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BEEHIVE', cx, r.y + 20);
  ctx.textAlign = 'left';
}

export function drawBee(ctx, x, y) {
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.ellipse(x, y, 5, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2f3a2d';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 1, y - 3);
  ctx.lineTo(x - 1, y + 3);
  ctx.stroke();
  ctx.fillStyle = 'rgba(247,243,232,0.8)';
  ctx.beginPath();
  ctx.ellipse(x - 1, y - 5, 3, 2, -0.5, 0, Math.PI * 2);
  ctx.fill();
}

// The garden path: the gardener with his watering can, the seed
// merchant Bram, the market customer Lila, and the stone well. This is
// the strip that makes the garden feel tended rather than gridded.
// Names sit beside each figure, inside the path, never over the beds.
function drawPath(ctx, state, ui) {
  ctx.fillStyle = '#d9cdb2';
  ctx.fillRect(262, 660, CANVAS_W - 262, 40);
  ctx.fillStyle = '#c9b896';
  for (let i = 0; i < 24; i++) {
    ctx.beginPath();
    ctx.ellipse(280 + i * 42, 680, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawWell(ctx, 1215, 680);
  drawNpc(ctx, npcPos('bram'), 'Bram', 'seeds', '#8a6b4f');
  drawNpc(ctx, npcPos('lila'), 'Lila', 'orders', '#8a5fc0');
  drawGardener(ctx, state, gardenerPos());
  // Two butterflies drift over the beds when nothing is flowering yet.
  const t = state.time;
  for (let i = 0; i < 2; i++) {
    const bx = 420 + i * 320 + Math.sin(t * 0.5 + i * 2) * 60;
    const by = 150 + i * 180 + Math.cos(t * 0.7 + i) * 24;
    drawButterfly(ctx, bx, by, i === 0 ? '#e0455a' : '#f2a81d', t + i);
  }
}

function drawWell(ctx, x, y) {
  ctx.fillStyle = '#8a8a7a';
  ctx.beginPath();
  ctx.arc(x, y, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a3a32';
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6b5a44';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 4);
  ctx.lineTo(x - 13, y - 18);
  ctx.moveTo(x + 13, y - 4);
  ctx.lineTo(x + 13, y - 18);
  ctx.stroke();
  ctx.fillStyle = '#c96f4a';
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 16);
  ctx.lineTo(x + 16, y - 16);
  ctx.lineTo(x, y - 26);
  ctx.closePath();
  ctx.fill();
}

function drawNpc(ctx, pos, name, role, hat) {
  ctx.fillStyle = '#4a7a35';
  ctx.beginPath();
  ctx.ellipse(pos.x, pos.y + 16, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  ctx.fillRect(pos.x - 7, pos.y - 6, 14, 18);
  ctx.fillStyle = hat;
  ctx.beginPath();
  ctx.arc(pos.x, pos.y - 12, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.ellipse(pos.x, pos.y - 18, 12, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Name and role sit to the figure's right, inside the path strip.
  ctx.fillStyle = INK;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, pos.x + 16, pos.y - 8);
  ctx.fillStyle = '#5a6b52';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText(role, pos.x + 16, pos.y + 8);
}

function drawGardener(ctx, state, pos) {
  // Straw hat, green apron, and the watering can in his hand, tilted
  // at the beds. When the water tool is active, droplets fall from it.
  ctx.fillStyle = '#4a7a35';
  ctx.beginPath();
  ctx.ellipse(pos.x, pos.y + 16, 11, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5c8a4d';
  ctx.fillRect(pos.x - 8, pos.y - 4, 16, 18);
  ctx.fillStyle = '#f2e3c2';
  ctx.fillRect(pos.x - 8, pos.y - 4, 16, 6);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(pos.x, pos.y - 10, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(pos.x, pos.y - 16, 13, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // The watering can, held out toward the beds.
  ctx.fillStyle = '#6aa8c8';
  ctx.beginPath();
  ctx.roundRect(pos.x + 12, pos.y - 6, 22, 13, 4);
  ctx.fill();
  ctx.strokeStyle = '#4a7a98';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(pos.x + 32, pos.y - 2);
  ctx.lineTo(pos.x + 42, pos.y - 12);
  ctx.stroke();
  if (state.tool === 'water') {
    ctx.fillStyle = '#6aa8c8';
    for (let i = 0; i < 4; i++) {
      const dy = ((state.time * 90 + i * 14) % 34);
      ctx.beginPath();
      ctx.arc(pos.x + 40 + i * 3, pos.y - 10 + dy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // The gardener's label sits to his right, inside the path strip.
  ctx.fillStyle = INK;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('You', pos.x + 48, pos.y - 8);
  ctx.fillStyle = '#5a6b52';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('gardener', pos.x + 48, pos.y + 8);
}

function drawButterfly(ctx, x, y, colour, t) {
  const flap = Math.sin(t * 8) * 0.5;
  ctx.fillStyle = colour;
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(s * flap * 0.4);
    ctx.beginPath();
    ctx.ellipse(s * 5, -2, 5, 3, s * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawBottomBar(ctx, state, ui) {
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 700, CANVAS_W, 100);
  ctx.fillStyle = '#d9cdb2';
  ctx.fillRect(0, 700, CANVAS_W, 2);
  ctx.fillStyle = INK;
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.message, 16, 726);
  // Villager orders: three chips with progress bars, always visible.
  // Short labels keep the reward from running into the progress text.
  state.orders.forEach((order, i) => {
    const r = orderChipRect(i);
    ctx.fillStyle = '#efe7d3';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.fillStyle = order.colour;
    ctx.beginPath();
    ctx.arc(r.x + 16, r.y + r.h / 2, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${order.villager}: ${order.want} ${shortName(order.crop)} ${order.have}/${order.want}`, r.x + 30, r.y + 12);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(r.x + 30, r.y + 22, 180, 6);
    ctx.fillStyle = order.colour;
    ctx.fillRect(r.x + 30, r.y + 22, 180 * (order.have / order.want), 6);
    ctx.fillStyle = '#8a6b4f';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`pays ${order.reward || '?'}c`, r.x + r.w - 10, r.y + r.h / 2 + 1);
    ctx.textAlign = 'left';
  });
  // End Day button.
  const r = endDayRect();
  ctx.fillStyle = state.over ? '#8a8a7a' : '#2f3a2d';
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.fillStyle = '#f7f3e8';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.over ? 'YEAR OVER' : 'END DAY →', CANVAS_W - 118, 742);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#c9d6b8';
  ctx.fillText(state.over ? 'thanks for playing' : 'grow the night away', CANVAS_W - 118, 766);
  ctx.textAlign = 'left';
}

function drawEndScreen(ctx, state) {
  ctx.fillStyle = 'rgba(47,58,45,0.82)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = CREAM;
  roundRect(ctx, 340, 190, 600, 420, 14);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText("The year's harvest is in", 640, 250);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText(`${state.coins} coins  ·  ${state.harvested} crops harvested  ·  ${state.planted} planted`, 640, 310);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#8a6b4f';
  ctx.fillText(`${state.ordersFilled} villager orders filled  ·  ${state.honey} honey from the bees`, 640, 350);
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Verdant Vale thanks you', 640, 400);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#5a6b52';
  ctx.fillText('Refresh the page to plant a new year.', 640, 450);
  ctx.textAlign = 'left';
}

function drawParticles(ctx, particles) {
  for (const p of particles || []) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    if (p.kind === 'rain') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - 3, p.y + 12);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function drawWateringCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#6aa8c8';
  ctx.beginPath();
  ctx.roundRect(-16, -8, 32, 20, 5);
  ctx.fill();
  ctx.strokeStyle = '#4a7a98';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(30, -12);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-16, -2);
  ctx.lineTo(-28, -10);
  ctx.stroke();
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
