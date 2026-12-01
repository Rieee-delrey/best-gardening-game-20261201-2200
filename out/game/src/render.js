// Verdant Vale — everything the player sees, drawn on one canvas: the
// top bar with the season calendar, the side panel with tools, seeds and
// harvest, the three beds, and the bottom bar with the day's message.
// The cover screenshot is this same screen, so legibility here is the
// entry's first impression.

import {
  CANVAS_W, CANVAS_H, CROPS, CROP_ORDER, SEASONS, TOOLS,
  BEDS, PLOTS_PER_BED, FERTILITY_MAX,
} from './config.js';
import { seasonIndex, dayInSeason, bedOf, bedPlotOf } from './state.js';
import { isMature, growthStage, sellPrice } from './garden.js';
import { drawPlant, drawCropBadge } from './plants.js';

const INK = '#2f3a2d';
const CREAM = '#f7f3e8';
const PANEL = '#efe7d3';
const SOIL = '#7a5c40';
const SOIL_WET = '#5d4632';
const BED_NAMES = ['Bed A', 'Bed B', 'Bed C'];

const GARDEN_X = 262;
const GARDEN_W = CANVAS_W - GARDEN_X - 12;
const PLOT_W = 150;
const PLOT_H = 168;
const BED_GAP = 22;

// Side-panel geometry, shared with input.js so a click and its picture
// always agree. One source of truth for every hit area.
export const TOOL_Y0 = 114;
export const TOOL_STEP = 32;
export const TOOL_H = 28;
export const SEED_Y0 = 312;
export const SEED_STEP = 46;
export const SEED_H = 42;
export const SELL_Y = 606;
export const SELL_H = 34;

export function toolRect(i) {
  return { x: 12, y: TOOL_Y0 + i * TOOL_STEP, w: 226, h: TOOL_H };
}
export function seedRect(i) {
  return { x: 12, y: SEED_Y0 + i * SEED_STEP, w: 226, h: SEED_H };
}
export function sellRect() {
  return { x: 12, y: SELL_Y, w: 226, h: SELL_H };
}
export function endDayRect() {
  return { x: CANVAS_W - 218, y: 716, w: 200, h: 68 };
}

export function plotRect(index) {
  const bed = bedOf(index);
  const col = bedPlotOf(index);
  const bedW = PLOTS_PER_BED * PLOT_W + (PLOTS_PER_BED - 1) * 14;
  const bedX = GARDEN_X + (GARDEN_W - bedW) / 2;
  const bedY = 96 + bed * (PLOT_H + BED_GAP + 26);
  return {
    x: bedX + col * (PLOT_W + 14),
    y: bedY + 26,
    w: PLOT_W,
    h: PLOT_H,
    bedX, bedY, bedW,
  };
}

export function drawScreen(ctx, state, ui) {
  const season = SEASONS[seasonIndex(state.day)];
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawTopBar(ctx, state, season);
  drawSidePanel(ctx, state, ui);
  drawGarden(ctx, state, ui);
  drawBottomBar(ctx, state, ui);
  drawParticles(ctx, ui.particles);
  if (state.over) drawEndScreen(ctx, state);
  if (ui.mouse && state.tool === 'water') drawWateringCan(ctx, ui.mouse.x, ui.mouse.y);
}

function drawTopBar(ctx, state, season) {
  ctx.fillStyle = '#2f3a2d';
  ctx.fillRect(0, 0, CANVAS_W, 70);
  // Title.
  ctx.fillStyle = '#f7f3e8';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('VERDANT VALE', 16, 36);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#c9d6b8';
  ctx.fillText('a gardening game', 238, 38);
  // Season calendar: the season, the day, and the week's dots.
  const cx = 480;
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillStyle = '#f7f3e8';
  ctx.fillText(`${season.name} — Day ${dayInSeason(state.day)} of 7`, cx, 26);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#c9d6b8';
  ctx.fillText(`Year day ${state.day} / 28  ·  favoured: ${CROPS[season.favoured].name}`, cx, 52);
  // Weather today and tomorrow.
  ctx.textAlign = 'left';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillStyle = '#f7f3e8';
  const wLabel = state.weather === 'rainy' ? 'Rain today' : state.weather === 'cloudy' ? 'Cloudy today' : 'Sunny today';
  ctx.fillText(wLabel, 830, 28);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#c9d6b8';
  const tLabel = state.tomorrow === 'rainy' ? 'Rain' : state.tomorrow === 'cloudy' ? 'Cloud' : 'Sun';
  ctx.fillText(`Tomorrow: ${tLabel}`, 830, 52);
  // Coins.
  ctx.textAlign = 'right';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = '#e8b64c';
  ctx.fillText(`${state.coins} coins`, CANVAS_W - 18, 36);
}

function drawSidePanel(ctx, state, ui) {
  ctx.fillStyle = PANEL;
  ctx.fillRect(0, 70, 250, 630);
  ctx.fillStyle = '#d9cdb2';
  ctx.fillRect(250, 70, 2, 630);
  // Tools.
  sectionTitle(ctx, 'TOOLS', 16, 90);
  TOOLS.forEach((tool, i) => {
    const r = toolRect(i);
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? '#2f3a2d' : CREAM;
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.fillStyle = active ? '#f7f3e8' : INK;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${tool.key}  ${tool.name}`, 22, r.y + r.h / 2 + 1);
  });
  // Seeds.
  sectionTitle(ctx, 'SEEDS — click to plant, BUY for +1', 16, 288);
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const r = seedRect(i);
    const selected = state.tool === 'plant' && state.selectedSeed === id;
    ctx.fillStyle = selected ? '#dfe8c8' : CREAM;
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    drawCropBadge(ctx, id, 34, r.y + r.h / 2);
    ctx.fillStyle = INK;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, 56, r.y + 13);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = '#5a6b52';
    ctx.fillText(`${crop.grow} nights · ${crop.seed}c · have ${state.seeds[id]}`, 56, r.y + 31);
    ctx.fillStyle = '#8a6b4f';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('BUY', 228, r.y + r.h / 2 + 1);
    ctx.textAlign = 'left';
  });
  // Harvest basket: one compact line per crop, then Sell All.
  sectionTitle(ctx, 'HARVEST BASKET', 16, 556);
  const basket = CROP_ORDER.map((id) => `${CROPS[id].name.split(' ')[1]} ${state.harvest[id]}`).join(' · ');
  ctx.fillStyle = INK;
  ctx.font = '14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(basket, 16, 580);
  const r = sellRect();
  ctx.fillStyle = '#2f3a2d';
  roundRect(ctx, r.x, r.y, r.w, r.h, 6);
  ctx.fill();
  ctx.fillStyle = '#f7f3e8';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SELL ALL', 125, r.y + r.h / 2 + 1);
  ctx.textAlign = 'left';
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
    ctx.fillStyle = '#6b5a44';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(BED_NAMES[bed], first.bedX, first.bedY + 11);
    ctx.fillStyle = '#8a6b4f';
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
  // Soil: darker when wet.
  ctx.fillStyle = plot.moisture >= 25 ? SOIL_WET : SOIL;
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  if (hover) {
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 8);
    ctx.stroke();
  }
  // Moisture bar along the bottom of the plot.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(r.x + 10, r.y + r.h - 16, r.w - 20, 7);
  ctx.fillStyle = '#6aa8c8';
  ctx.fillRect(r.x + 10, r.y + r.h - 16, (r.w - 20) * (plot.moisture / 100), 7);
  // Fertility as small dots, top right.
  for (let f = 0; f < FERTILITY_MAX; f++) {
    ctx.fillStyle = f < plot.fertility ? '#e8b64c' : 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.arc(r.x + r.w - 14 - f * 12, r.y + 12, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (plot.crop) {
    const crop = CROPS[plot.crop];
    const stage = growthStage(plot);
    drawPlant(ctx, plot.crop, stage, r.x + r.w / 2, r.y + r.h - 34, 84);
    // Growth progress under the plant.
    ctx.fillStyle = 'rgba(247,243,232,0.9)';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = isMature(plot) ? 'RIPE — click to harvest' : `${crop.name} ${plot.progress}/${crop.grow}`;
    ctx.fillText(label, r.x + r.w / 2, r.y + 22);
    if (plot.aphids) {
      ctx.fillStyle = '#3a2e22';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText('APHIDS! click to clear', r.x + r.w / 2, r.y + 40);
      for (const [dx, dy] of [[-24, -6], [18, -2], [0, 4]]) {
        ctx.beginPath();
        ctx.arc(r.x + r.w / 2 + dx, r.y + r.h - 70 + dy, 3, 0, Math.PI * 2);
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

function drawBottomBar(ctx, state, ui) {
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 700, CANVAS_W, 100);
  ctx.fillStyle = '#d9cdb2';
  ctx.fillRect(0, 700, CANVAS_W, 2);
  ctx.fillStyle = INK;
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.message, 16, 730);
  ctx.fillStyle = '#5a6b52';
  ctx.font = '14px system-ui, sans-serif';
  const hint = TOOLS.find((t) => t.id === state.tool).hint;
  ctx.fillText(hint, 16, 762);
  // End Day button.
  const r = endDayRect();
  ctx.fillStyle = state.over ? '#8a8a7a' : '#2f3a2d';
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.fillStyle = '#f7f3e8';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.over ? 'YEAR OVER' : 'END DAY →', CANVAS_W - 118, 744);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#c9d6b8';
  ctx.fillText(state.over ? 'thanks for playing' : 'grow the night away', CANVAS_W - 118, 768);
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
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = '#8a6b4f';
  ctx.fillText('Verdant Vale thanks you', 640, 370);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#5a6b52';
  ctx.fillText('Refresh the page to plant a new year.', 640, 420);
  ctx.textAlign = 'left';
}

function drawParticles(ctx, particles) {
  for (const p of particles || []) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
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
