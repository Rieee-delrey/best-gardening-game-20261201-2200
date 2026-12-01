// Verdant Vale — the game state: one plain object, built fresh for a new
// game or staged for a screenshot. Nothing here touches the screen.

import {
  BEDS, PLOTS_PER_BED, PLOT_COUNT, START_COINS, START_SEEDS,
  FERTILITY_MAX, WEATHER_ODDS,
} from './config.js';

export function newPlot() {
  return {
    crop: null,      // crop id or null when the plot is empty
    progress: 0,     // watered nights of growth so far
    moisture: 40,    // 0-100; a crop only grows above the threshold
    fertility: FERTILITY_MAX,
    aphids: false,   // aphids eat the night's growth until cleared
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
  return {
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { pea: 0, tomato: 0, carrot: 0, pumpkin: 0, berry: 0 },
    plots,
    weather: 'sunny',
    tomorrow: rollWeather(random),
    tool: 'plant',
    selectedSeed: 'pea',
    message: 'Welcome to Verdant Vale. Plant a seed to begin.',
    harvested: 0,
    planted: 0,
    over: false,
    random,
  };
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
