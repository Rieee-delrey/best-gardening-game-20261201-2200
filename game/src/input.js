// Verdant Vale v2 — mouse and keyboard: which plot or button a click
// lands on, and which tool or seed a key picks. Hit areas come from
// render.js, so a click and its picture always agree. This file only
// translates positions into actions; the garden rules live in garden.js.

import { CROPS, CROP_ORDER, TOOLS, CANVAS_W } from './config.js';
import { plotRect, toolRect, seedRect, sellRect, endDayRect } from './render.js';
import {
  plantSeed, waterPlot, harvestPlot, compostPlot, clearPlot,
  buySeed, sellHarvest, endDay,
  placeSprinkler, placeScarecrow, placeHive,
} from './garden.js';

function inside(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

// What a point on the screen means, or null when it means nothing.
export function hitTest(state, x, y) {
  if (inside(endDayRect(), x, y)) return { kind: 'endday' };
  for (let i = 0; i < TOOLS.length; i++) {
    if (inside(toolRect(i), x, y)) return { kind: 'tool', tool: TOOLS[i].id };
  }
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const r = seedRect(i);
    if (inside(r, x, y)) {
      // The right edge of a seed row is its BUY button.
      return x >= r.x + r.w - 42 ? { kind: 'buy', crop: CROP_ORDER[i] } : { kind: 'seed', crop: CROP_ORDER[i] };
    }
  }
  if (inside(sellRect(), x, y)) return { kind: 'sell' };
  for (let i = 0; i < state.plots.length; i++) {
    if (inside(plotRect(i), x, y)) return { kind: 'plot', index: i };
  }
  return null;
}

export function clickAt(state, x, y, fx) {
  const hit = hitTest(state, x, y);
  if (!hit) return;
  if (hit.kind === 'endday') {
    state.message = endDay(state);
    fx.burst(CANVAS_W - 118, 750, '#e8b64c', 14);
    return;
  }
  if (hit.kind === 'tool') {
    state.tool = hit.tool;
    state.message = TOOLS.find((t) => t.id === hit.tool).hint;
    return;
  }
  if (hit.kind === 'seed') {
    state.selectedSeed = hit.crop;
    state.tool = 'plant';
    state.message = `${CROPS[hit.crop].name} selected. Click an empty plot to plant.`;
    return;
  }
  if (hit.kind === 'buy') {
    state.message = buySeed(state, hit.crop);
    return;
  }
  if (hit.kind === 'sell') {
    state.message = sellHarvest(state);
    return;
  }
  if (hit.kind === 'plot') {
    const r = plotRect(hit.index);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    if (state.tool === 'plant') {
      state.message = plantSeed(state, hit.index);
      fx.burst(cx, cy, '#7fb069', 10);
    } else if (state.tool === 'water') {
      state.message = waterPlot(state, hit.index);
      fx.drops(cx, r.y + 20);
    } else if (state.tool === 'harvest') {
      state.message = harvestPlot(state, hit.index);
      fx.burst(cx, cy, '#e8b64c', 12);
    } else if (state.tool === 'compost') {
      state.message = compostPlot(state, hit.index);
      fx.burst(cx, cy, '#8a6b4f', 10);
    } else if (state.tool === 'shovel') {
      state.message = clearPlot(state, hit.index);
    } else if (state.tool === 'sprinkler') {
      state.message = placeSprinkler(state, hit.index);
      fx.burst(cx, cy, '#6aa8c8', 10);
    } else if (state.tool === 'scarecrow') {
      state.message = placeScarecrow(state, hit.index);
      fx.burst(cx, cy, '#e8b64c', 10);
    } else if (state.tool === 'hive') {
      state.message = placeHive(state, hit.index);
      fx.burst(cx, cy, '#f2c230', 12);
    }
  }
}

// Eight seed keys, one per crop, in shop order.
const SEED_KEYS = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i'];

export function keyDown(state, key, fx) {
  const lower = key.toLowerCase();
  if (lower === ' ') {
    state.message = endDay(state);
    fx.burst(CANVAS_W - 118, 750, '#e8b64c', 14);
    return;
  }
  const tool = TOOLS.find((t) => t.key === lower);
  if (tool) {
    state.tool = tool.id;
    state.message = tool.hint;
    return;
  }
  const seedIndex = SEED_KEYS.indexOf(lower);
  if (seedIndex >= 0) {
    state.selectedSeed = CROP_ORDER[seedIndex];
    state.tool = 'plant';
    state.message = `${CROPS[CROP_ORDER[seedIndex]].name} selected.`;
  }
}
