// Verdant Vale v2 — the game state: one plain object, built fresh for a
// new game or staged for a screenshot. Nothing here touches the screen.
// v2 adds villager orders, garden tools placed on plots, a honey count,
// a harvest streak that pays a bonus for a big day, and a clock for the
// ambient animation (bees, weather, the gardener).

import {
  BEDS, PLOTS_PER_BED, PLOT_COUNT, START_COINS, START_SEEDS,
  FERTILITY_MAX, WEATHER_ODDS,
} from './config.js';
import { newOrder, priceOrder } from './orders.js';

export function newPlot() {
  return {
    crop: null,      // crop id or null when the plot is empty
    progress: 0,     // watered nights of growth so far
    moisture: 40,    // 0-100; a crop only grows above the threshold
    fertility: FERTILITY_MAX,
    aphids: false,   // aphids eat the night's growth until cleared
    sprinkler: false, // waters this plot and its neighbours each night
    scarecrow: false, // guards this plot's bed from aphids
    hive: false,      // pays honey for flowering crops in this bed
  };
}

export function rollWeather(random) {
  let roll = random();
  for (const w of WEATHER_ODDS) {
    roll -= w.weight;
    if (roll <= 0) return w.id;
  }
  return 'sunny';
}

export function newGame(random = Math.random) {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) plots.push(newPlot());
  const state = {
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: {
      pea: 0, tomato: 0, carrot: 0, pumpkin: 0,
      berry: 0, strawberry: 0, corn: 0, sunflower: 0,
    },
    plots,
    weather: 'sunny',
    tomorrow: rollWeather(random),
    tool: 'plant',
    selectedSeed: 'pea',
    message: 'Welcome to Verdant Vale. Plant a seed to begin.',
    harvested: 0,
    planted: 0,
    honey: 0,          // coins earned from beehives so far
    ordersFilled: 0,   // villager orders completed this year
    streak: 0,         // crops harvested today; a big day pays a bonus
    streakBonus: 0,    // bonus coins paid for streaks so far
    orders: [],
    time: 0,           // seconds since the game started; drives bees
    over: false,
    random,
  };
  // Three villagers order from the start, priced from the day's
  // market so the panel shows real rewards from the first screen.
  for (let i = 0; i < 3; i++) {
    state.orders.push(priceOrder(state, newOrder(state, i, random)));
  }
  return state;
}

// Season index 0-3 from the day number; the year is four seasons long.
export function seasonIndex(day) {
  return Math.min(3, Math.floor((day - 1) / 7));
}

export function dayInSeason(day) {
  return ((day - 1) % 7) + 1;
}

// Bed and plot numbers from a flat plot index.
export function bedOf(index) {
  return Math.floor(index / PLOTS_PER_BED);
}

export function bedPlotOf(index) {
  return index % PLOTS_PER_BED;
}

// Neighbour plots in the same bed (left and right), for the sprinkler.
export function bedNeighbours(index) {
  const bed = bedOf(index);
  const col = bedPlotOf(index);
  const out = [];
  if (col > 0) out.push(bed * PLOTS_PER_BED + col - 1);
  if (col < PLOTS_PER_BED - 1) out.push(bed * PLOTS_PER_BED + col + 1);
  return out;
}

// The streak bonus table: harvest this many crops in one day and the
// market pays a bonus on top, so a big harvest morning is worth more
// than the sum of its crops.
export function streakBonusFor(streak) {
  if (streak >= 9) return 20;
  if (streak >= 6) return 12;
  if (streak >= 3) return 5;
  return 0;
}
