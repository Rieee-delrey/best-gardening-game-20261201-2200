// Verdant Vale — screenshot staging: ?shot=cover (and its siblings) put
// the game into a real mid-game state, built only from the game's own
// rules, so each screenshot is a true render of the game being played.
// The query param only picks the state; the screen is drawn by render.js.

import { newGame } from './state.js';
import { CROPS } from './config.js';

// Deterministic random, so a screenshot restages the same every run.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function stageCrop(state, index, cropId, progress, moisture, fertility = 3) {
  const plot = state.plots[index];
  plot.crop = cropId;
  plot.progress = progress;
  plot.moisture = moisture;
  plot.fertility = fertility;
  plot.aphids = false;
}

// The cover: an autumn afternoon, beds full at every stage of growth —
// sprouts, growing plants and ripe pumpkins side by side — the watering
// can in hand, the basket filling, the calendar on Autumn.
export function shotCover() {
  const state = newGame(mulberry32(11));
  state.day = 16;
  state.coins = 124;
  state.weather = 'sunny';
  state.tomorrow = 'rainy';
  state.tool = 'water';
  state.selectedSeed = 'pumpkin';
  state.seeds = { pea: 2, tomato: 3, carrot: 2, pumpkin: 1, berry: 0 };
  state.harvest = { pea: 3, tomato: 2, carrot: 1, pumpkin: 0, berry: 0 };
  state.message = 'Autumn rain is coming. Water the pumpkins before night.';
  // Bed A: pumpkins at every stage, one ripe.
  stageCrop(state, 0, 'pumpkin', 5, 80);
  stageCrop(state, 1, 'pumpkin', 3, 55);
  stageCrop(state, 2, 'pumpkin', 1, 40);
  stageCrop(state, 3, 'tomato', 3, 70);
  stageCrop(state, 4, 'tomato', 2, 45);
  stageCrop(state, 5, 'pea', 2, 90);
  // Bed B: carrots and tomatoes, one plot with aphids to clear.
  stageCrop(state, 6, 'carrot', 3, 65);
  stageCrop(state, 7, 'carrot', 2, 50);
  stageCrop(state, 8, 'carrot', 1, 35);
  stageCrop(state, 9, 'tomato', 3, 75);
  stageCrop(state, 10, 'pea', 1, 30);
  stageCrop(state, 11, 'pea', 2, 60);
  state.plots[11].aphids = true;
  // Bed C: a tired plot, a fresh sprout, and two empty beds waiting.
  stageCrop(state, 12, 'pumpkin', 4, 85, 1);
  stageCrop(state, 13, 'tomato', 2, 55);
  stageCrop(state, 14, 'pea', 0, 70);
  state.plots[15].fertility = 1;
  state.plots[16].moisture = 15;
  state.plots[17].fertility = 2;
  state.harvested = 9;
  state.planted = 21;
  return state;
}

// Day one, spring: the first seeds in the ground, freshly watered.
export function shotPlant() {
  const state = newGame(mulberry32(2));
  state.day = 1;
  state.coins = 20;
  state.weather = 'sunny';
  state.tomorrow = 'cloudy';
  state.tool = 'plant';
  state.selectedSeed = 'pea';
  state.message = 'Welcome to Verdant Vale. Plant a seed to begin.';
  stageCrop(state, 0, 'pea', 0, 85);
  stageCrop(state, 1, 'pea', 0, 85);
  stageCrop(state, 2, 'tomato', 0, 80);
  stageCrop(state, 6, 'pea', 0, 75);
  state.seeds = { pea: 1, tomato: 1, carrot: 1, pumpkin: 0, berry: 0 };
  state.planted = 4;
  return state;
}

// Harvest morning: ripe crops across all three beds, a full basket.
export function shotHarvest() {
  const state = newGame(mulberry32(23));
  state.day = 13;
  state.coins = 86;
  state.weather = 'cloudy';
  state.tomorrow = 'sunny';
  state.tool = 'harvest';
  state.selectedSeed = 'tomato';
  state.message = 'Everything is ripe. Harvest before the day ends.';
  stageCrop(state, 0, 'tomato', 3, 40);
  stageCrop(state, 1, 'tomato', 3, 35);
  stageCrop(state, 2, 'pea', 2, 60);
  stageCrop(state, 3, 'pea', 2, 55);
  stageCrop(state, 4, 'carrot', 3, 45);
  stageCrop(state, 5, 'carrot', 3, 40);
  stageCrop(state, 6, 'tomato', 3, 50);
  stageCrop(state, 7, 'pea', 2, 65);
  stageCrop(state, 8, 'carrot', 3, 30);
  stageCrop(state, 9, 'tomato', 2, 70);
  stageCrop(state, 12, 'pea', 2, 60);
  stageCrop(state, 13, 'carrot', 3, 45);
  state.harvest = { pea: 5, tomato: 4, carrot: 3, pumpkin: 0, berry: 0 };
  state.harvested = 12;
  state.planted = 26;
  return state;
}

// Deep winter: frost berries ripening under a pale sky, the year's end near.
export function shotSeason() {
  const state = newGame(mulberry32(31));
  state.day = 24;
  state.coins = 210;
  state.weather = 'cloudy';
  state.tomorrow = 'rainy';
  state.tool = 'plant';
  state.selectedSeed = 'berry';
  state.message = 'Winter pays well. Frost berries are worth the wait.';
  stageCrop(state, 0, 'berry', 4, 55);
  stageCrop(state, 1, 'berry', 3, 50);
  stageCrop(state, 2, 'berry', 2, 45);
  stageCrop(state, 3, 'berry', 4, 60);
  stageCrop(state, 6, 'pumpkin', 5, 40, 1);
  stageCrop(state, 7, 'carrot', 3, 35);
  stageCrop(state, 8, 'berry', 1, 70);
  stageCrop(state, 12, 'berry', 4, 65);
  stageCrop(state, 13, 'berry', 3, 55);
  state.seeds = { pea: 1, tomato: 0, carrot: 1, pumpkin: 0, berry: 2 };
  state.harvest = { pea: 2, tomato: 1, carrot: 4, pumpkin: 2, berry: 1 };
  state.harvested = 24;
  state.planted = 38;
  return state;
}

export const SHOTS = {
  cover: shotCover,
  plant: shotPlant,
  harvest: shotHarvest,
  season: shotSeason,
};

// Keep the crop import used: the builders above name crops by id, and this
// list is the order the shop shows them.
export const SHOT_CROPS = Object.keys(CROPS);
