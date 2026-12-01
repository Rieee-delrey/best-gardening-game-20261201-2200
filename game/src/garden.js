// Verdant Vale — the garden rules: planting, watering, harvesting,
// compost, aphids, and what a night does to every plot. No drawing here,
// only numbers in and numbers out, so the rules can be tested headless.

import {
  CROPS, CROP_ORDER, WATER_PER_CAN, DRY_PER_NIGHT, RAIN_BONUS,
  GROW_MOISTURE, FERTILITY_MAX, COMPOST_COST, APHID_CHANCE,
  TOTAL_DAYS, DAYS_PER_SEASON, SEASONS,
} from './config.js';
import { seasonIndex, rollWeather } from './state.js';

export function isMature(plot) {
  if (!plot.crop) return false;
  return plot.progress >= CROPS[plot.crop].grow;
}

// Visual stage: 0 seed, 1 sprout, 2 growing, 3 mature.
export function growthStage(plot) {
  if (!plot.crop) return -1;
  const crop = CROPS[plot.crop];
  if (plot.progress >= crop.grow) return 3;
  if (plot.progress === 0) return 0;
  if (plot.progress < crop.grow * 0.5) return 1;
  return 2;
}

export function plantSeed(state, index) {
  const plot = state.plots[index];
  const crop = CROPS[state.selectedSeed];
  if (plot.crop) return 'That plot is already planted.';
  if (state.seeds[state.selectedSeed] <= 0) return `No ${crop.name} seeds left. Buy more below.`;
  plot.crop = state.selectedSeed;
  plot.progress = 0;
  plot.aphids = false;
  state.seeds[state.selectedSeed] -= 1;
  state.planted += 1;
  return `Planted ${crop.name}. Water it tonight and it will grow.`;
}

export function waterPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.crop) return 'Nothing to water here. Plant a seed first.';
  if (plot.moisture >= 100) return 'This plot is soaked already.';
  plot.moisture = Math.min(100, plot.moisture + WATER_PER_CAN);
  return `Watered the ${CROPS[plot.crop].name}. Moisture ${plot.moisture}%.`;
}

export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.crop) return 'Nothing to harvest here.';
  if (plot.aphids) {
    plot.aphids = false;
    return 'Cleared the aphids. The crop can grow again.';
  }
  if (!isMature(plot)) {
    const crop = CROPS[plot.crop];
    return `${crop.name} is not ripe yet (${plot.progress}/${crop.grow} nights).`;
  }
  const crop = CROPS[plot.crop];
  state.harvest[plot.crop] += 1;
  state.harvested += 1;
  plot.crop = null;
  plot.progress = 0;
  plot.fertility = Math.max(0, plot.fertility - 1);
  return `Harvested ${crop.name}! One more for the basket.`;
}

export function compostPlot(state, index) {
  const plot = state.plots[index];
  if (plot.fertility >= FERTILITY_MAX) return 'This soil is rich already.';
  if (state.coins < COMPOST_COST) return `Compost costs ${COMPOST_COST} coins.`;
  state.coins -= COMPOST_COST;
  plot.fertility = FERTILITY_MAX;
  return 'Composted. The soil is rich again.';
}

export function clearPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.crop && plot.fertility >= FERTILITY_MAX) return 'Nothing to clear here.';
  plot.crop = null;
  plot.progress = 0;
  plot.aphids = false;
  return 'Cleared the plot.';
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seed) return `A ${crop.name} seed costs ${crop.seed} coins.`;
  state.coins -= crop.seed;
  state.seeds[cropId] += 1;
  state.selectedSeed = cropId;
  return `Bought a ${crop.name} seed.`;
}

// The season's favoured crop sells for half again.
export function sellPrice(state, cropId) {
  const crop = CROPS[cropId];
  const favoured = SEASONS[seasonIndex(state.day)].favoured === cropId;
  return favoured ? Math.round(crop.sell * 1.5) : crop.sell;
}

export function sellHarvest(state) {
  let total = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    const n = state.harvest[id];
    if (n > 0) {
      total += n * sellPrice(state, id);
      count += n;
      state.harvest[id] = 0;
    }
  }
  if (count === 0) return 'The harvest basket is empty.';
  state.coins += total;
  return `Sold ${count} crops for ${total} coins.`;
}

// One night passes: rain waters, watered crops grow on fertile soil,
// aphids may arrive, the soil dries, and the calendar moves on.
export function endDay(state) {
  if (state.over) return 'The season is over. Start a new year.';
  const rainy = state.weather === 'rainy';
  for (const plot of state.plots) {
    if (rainy) plot.moisture = Math.min(100, plot.moisture + RAIN_BONUS);
    if (plot.crop && !plot.aphids && plot.fertility > 0 && plot.moisture >= GROW_MOISTURE) {
      plot.progress += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - DRY_PER_NIGHT);
  }
  // Aphids find one growing crop most nights.
  const growing = state.plots.filter((p) => p.crop && !isMature(p) && !p.aphids);
  if (growing.length > 0 && state.random() < APHID_CHANCE) {
    growing[Math.floor(state.random() * growing.length)].aphids = true;
  }
  state.day += 1;
  state.weather = state.tomorrow;
  state.tomorrow = rollWeather(state.random);
  if (state.day > TOTAL_DAYS) {
    state.over = true;
    return `The year is done. ${state.coins} coins, ${state.harvested} crops harvested.`;
  }
  const season = SEASONS[seasonIndex(state.day)];
  const dayIn = ((state.day - 1) % DAYS_PER_SEASON) + 1;
  return `Day ${state.day} — ${season.name}, day ${dayIn}. ${rainy ? 'Rain watered every bed.' : 'The beds are drying. Water them.'}`;
}

export function grade(coins) {
  if (coins >= 400) return 'S — Master Gardener';
  if (coins >= 300) return 'A — Fine Harvest';
  if (coins >= 200) return 'B — Good Hands';
  if (coins >= 120) return 'C — Learning the Soil';
  return 'D — The slugs won this year';
}
