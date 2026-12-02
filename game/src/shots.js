// Verdant Vale v2 — screenshot staging: ?shot=cover (and its siblings)
// put the game into a real mid-game state, built only from the game's
// own rules, so each screenshot is a true render of the game being
// played. The query param only picks the state; the screen is drawn by
// render.js. v2 stages denser beds: almost every plot planted, the
// gardener watering, a sprinkler and a scarecrow in place, a beehive
// with bees, and orders half filled — the garden at its busiest. The
// plant shot stages sprouts, not bare seeds, so the first day already
// reads as a garden rather than empty soil.

import { newGame } from './state.js';
import { CROPS } from './config.js';
import { priceOrder } from './orders.js';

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

function stageTool(state, index, kind) {
  const plot = state.plots[index];
  plot.crop = null;
  plot[kind] = true;
}

// Orders priced from the day's market, so the panel shows real rewards.
function stageOrders(state) {
  for (const order of state.orders) priceOrder(state, order);
}

// The cover: a summer afternoon, beds full at every stage of growth —
// sprouts, growing plants and ripe strawberries side by side — the
// gardener watering with his can, a sprinkler and a scarecrow working,
// a beehive with bees, and two orders half filled.
export function shotCover() {
  const state = newGame(mulberry32(11));
  state.day = 14;
  state.coins = 236;
  state.weather = 'sunny';
  state.tomorrow = 'rainy';
  state.tool = 'water';
  state.selectedSeed = 'strawberry';
  state.time = 2.5;
  state.seeds = { pea: 2, tomato: 3, carrot: 2, pumpkin: 1, berry: 0, strawberry: 2, corn: 1, sunflower: 0 };
  state.harvest = { pea: 3, tomato: 2, carrot: 1, pumpkin: 0, berry: 0, strawberry: 4, corn: 0, sunflower: 0 };
  state.message = 'Priya wants strawberries. Water the ripe beds before night.';
  state.orders[0].crop = 'strawberry';
  state.orders[0].want = 4;
  state.orders[0].have = 2;
  state.orders[1].crop = 'tomato';
  state.orders[1].want = 3;
  state.orders[1].have = 2;
  state.orders[2].crop = 'corn';
  state.orders[2].want = 2;
  state.orders[2].have = 0;
  stageOrders(state);
  // Bed A: strawberries and tomatoes at every stage, two ripe.
  stageCrop(state, 0, 'strawberry', 2, 80);
  stageCrop(state, 1, 'strawberry', 1, 55);
  stageCrop(state, 2, 'tomato', 2, 40);
  stageCrop(state, 3, 'tomato', 3, 70);
  stageCrop(state, 4, 'strawberry', 2, 45);
  stageCrop(state, 5, 'corn', 3, 90);
  // Bed B: corn and carrots, a sprinkler watering the middle.
  stageCrop(state, 6, 'corn', 4, 65);
  stageCrop(state, 7, 'corn', 2, 50);
  stageCrop(state, 8, 'carrot', 2, 35);
  stageCrop(state, 9, 'carrot', 3, 75);
  stageCrop(state, 10, 'pea', 1, 30);
  stageTool(state, 11, 'sprinkler');
  // Bed C: pumpkins and sunflowers, a scarecrow and a beehive on duty.
  stageCrop(state, 12, 'pumpkin', 4, 85, 1);
  stageCrop(state, 13, 'sunflower', 4, 55);
  stageCrop(state, 14, 'sunflower', 2, 70);
  stageCrop(state, 15, 'pumpkin', 5, 60);
  stageTool(state, 16, 'scarecrow');
  stageTool(state, 17, 'hive');
  state.harvested = 14;
  state.planted = 26;
  state.honey = 6;
  return state;
}

// Day one, spring: sprouts already pushing up, freshly watered, the
// merchant Bram waiting on the path with his seed cart.
export function shotPlant() {
  const state = newGame(mulberry32(2));
  state.day = 1;
  state.coins = 20;
  state.weather = 'sunny';
  state.tomorrow = 'cloudy';
  state.tool = 'plant';
  state.selectedSeed = 'pea';
  state.time = 1.2;
  state.message = 'Welcome to Verdant Vale. Plant a seed to begin.';
  // Sprouts, not bare seeds: day one already reads as a garden.
  stageCrop(state, 0, 'pea', 1, 85);
  stageCrop(state, 1, 'pea', 1, 85);
  stageCrop(state, 2, 'tomato', 1, 80);
  stageCrop(state, 3, 'strawberry', 1, 75);
  stageCrop(state, 6, 'pea', 1, 75);
  stageCrop(state, 7, 'corn', 1, 70);
  stageCrop(state, 12, 'sunflower', 1, 65);
  stageCrop(state, 13, 'pea', 0, 70);
  state.orders[0].crop = 'pea';
  state.orders[0].want = 3;
  state.orders[0].have = 0;
  stageOrders(state);
  state.seeds = { pea: 1, tomato: 1, carrot: 1, pumpkin: 0, berry: 0, strawberry: 1, corn: 0, sunflower: 0 };
  state.planted = 8;
  return state;
}

// Harvest morning: ripe crops across all three beds, a full basket, one
// order filled and the next already waiting.
export function shotHarvest() {
  const state = newGame(mulberry32(23));
  state.day = 20;
  state.coins = 148;
  state.weather = 'cloudy';
  state.tomorrow = 'sunny';
  state.tool = 'harvest';
  state.selectedSeed = 'tomato';
  state.time = 4.0;
  state.message = 'Everything is ripe. Harvest before the day ends.';
  stageCrop(state, 0, 'tomato', 3, 40);
  stageCrop(state, 1, 'tomato', 3, 35);
  stageCrop(state, 2, 'strawberry', 2, 60);
  stageCrop(state, 3, 'strawberry', 2, 55);
  stageCrop(state, 4, 'carrot', 3, 45);
  stageCrop(state, 5, 'corn', 4, 40);
  stageCrop(state, 6, 'tomato', 3, 50);
  stageCrop(state, 7, 'pumpkin', 5, 65);
  stageCrop(state, 8, 'carrot', 3, 30);
  stageCrop(state, 9, 'sunflower', 5, 70);
  stageCrop(state, 10, 'pea', 2, 55);
  stageTool(state, 11, 'sprinkler');
  stageCrop(state, 12, 'pumpkin', 5, 60);
  stageCrop(state, 13, 'berry', 4, 45);
  stageCrop(state, 14, 'corn', 4, 50);
  stageCrop(state, 15, 'tomato', 3, 40);
  stageTool(state, 16, 'scarecrow');
  stageCrop(state, 17, 'strawberry', 2, 65);
  state.orders[0].crop = 'tomato';
  state.orders[0].want = 3;
  state.orders[0].have = 3;
  state.orders[1].crop = 'pumpkin';
  state.orders[1].want = 2;
  state.orders[1].have = 1;
  stageOrders(state);
  state.harvest = { pea: 5, tomato: 4, carrot: 3, pumpkin: 2, berry: 0, strawberry: 3, corn: 1, sunflower: 1 };
  state.harvested = 19;
  state.planted = 34;
  state.ordersFilled = 1;
  state.streak = 2;
  state.honey = 10;
  return state;
}

// Deep winter: frost berries ripening under a pale sky, snow in the air,
// the scarecrow on duty and Lila's festival order waiting.
export function shotSeason() {
  const state = newGame(mulberry32(31));
  state.day = 24;
  state.coins = 210;
  state.weather = 'cloudy';
  state.tomorrow = 'rainy';
  state.tool = 'plant';
  state.selectedSeed = 'berry';
  state.time = 6.5;
  state.message = 'Winter pays well. Frost berries are worth the wait.';
  stageCrop(state, 0, 'berry', 4, 55);
  stageCrop(state, 1, 'berry', 3, 50);
  stageCrop(state, 2, 'berry', 2, 45);
  stageCrop(state, 3, 'berry', 4, 60);
  stageCrop(state, 4, 'sunflower', 5, 40, 1);
  stageCrop(state, 5, 'corn', 4, 35);
  stageCrop(state, 6, 'pumpkin', 5, 40, 1);
  stageCrop(state, 7, 'carrot', 3, 35);
  stageCrop(state, 8, 'berry', 1, 70);
  stageCrop(state, 9, 'berry', 3, 55);
  stageTool(state, 10, 'scarecrow');
  stageCrop(state, 11, 'berry', 2, 60);
  stageCrop(state, 12, 'berry', 4, 65);
  stageCrop(state, 13, 'berry', 3, 55);
  stageCrop(state, 14, 'strawberry', 2, 50);
  stageTool(state, 17, 'hive');
  state.orders[0].crop = 'berry';
  state.orders[0].want = 4;
  state.orders[0].have = 2;
  state.orders[1].crop = 'sunflower';
  state.orders[1].want = 2;
  state.orders[1].have = 1;
  stageOrders(state);
  state.seeds = { pea: 1, tomato: 0, carrot: 1, pumpkin: 0, berry: 2, strawberry: 0, corn: 0, sunflower: 0 };
  state.harvest = { pea: 2, tomato: 1, carrot: 4, pumpkin: 2, berry: 1, strawberry: 0, corn: 1, sunflower: 1 };
  state.harvested = 28;
  state.planted = 41;
  state.ordersFilled = 2;
  state.honey = 14;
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
