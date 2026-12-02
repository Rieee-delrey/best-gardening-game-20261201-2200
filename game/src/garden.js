// Verdant Vale v2 — the garden rules: planting, watering, harvesting,
// compost, aphids, and what a night does to every plot. v2 adds the
// garden tools (sprinkler, scarecrow, beehive), villager orders that pay
// when a harvest fills them, honey from flowering crops, and a harvest
// streak: three, six or nine crops in one day pays a market bonus on
// top. No drawing here, only numbers in and numbers out, so the rules
// can be tested headless.

import {
  CROPS, CROP_ORDER, WATER_PER_CAN, DRY_PER_NIGHT, RAIN_BONUS,
  GROW_MOISTURE, FERTILITY_MAX, COMPOST_COST, APHID_CHANCE,
  TOTAL_DAYS, DAYS_PER_SEASON, SEASONS,
  SPRINKLER_COST, SPRINKLER_WATER, SPRINKLER_NEIGHBOUR_WATER,
  SCARECROW_COST, HIVE_COST, HONEY_PER_FLOWER,
} from './config.js';
import { seasonIndex, rollWeather, bedNeighbours, bedOf, streakBonusFor } from './state.js';
import { fillOrders, bedGuarded } from './orders.js';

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

// A flowering crop: stage 2 or 3 of a crop that shows flowers. Bees
// pay honey for these, and the render draws bees over them.
export function isFlowering(plot) {
  if (!plot.crop) return false;
  const stage = growthStage(plot);
  return stage >= 2 && ['pea', 'strawberry', 'sunflower', 'tomato'].includes(plot.crop);
}

export function plantSeed(state, index) {
  const plot = state.plots[index];
  const crop = CROPS[state.selectedSeed];
  if (plot.crop) return 'That plot is already planted.';
  if (plot.sprinkler || plot.scarecrow || plot.hive) {
    return 'A garden tool stands here. Shovel it away first.';
  }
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
  const cropId = plot.crop;
  state.harvest[cropId] += 1;
  state.harvested += 1;
  state.streak += 1;
  plot.crop = null;
  plot.progress = 0;
  plot.fertility = Math.max(0, plot.fertility - 1);
  // A harvest can fill a villager's order: pay at once when it does.
  const done = fillOrders(state, cropId);
  // A big harvest day pays a streak bonus at 3, 6 and 9 crops.
  const bonus = streakBonusFor(state.streak);
  const paid = state.streakBonus;
  let bonusNote = '';
  if (bonus > paid) {
    const extra = bonus - paid;
    state.coins += extra;
    state.streakBonus = bonus;
    bonusNote = ` Harvest streak ${state.streak} — market bonus +${extra} coins.`;
  }
  if (done.length > 0) {
    const o = done[0];
    return `Harvested ${crop.name}! ${o.villager}'s order is filled — ${o.reward} coins.${bonusNote}`;
  }
  return `Harvested ${crop.name}! One more for the basket.${bonusNote}`;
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
  if (!plot.crop && !plot.sprinkler && !plot.scarecrow && !plot.hive && plot.fertility >= FERTILITY_MAX) {
    return 'Nothing to clear here.';
  }
  plot.crop = null;
  plot.progress = 0;
  plot.aphids = false;
  plot.sprinkler = false;
  plot.scarecrow = false;
  plot.hive = false;
  return 'Cleared the plot.';
}

// Garden tools go on an empty plot and stay there, working every night.
export function placeSprinkler(state, index) {
  const plot = state.plots[index];
  if (plot.crop || plot.sprinkler || plot.scarecrow || plot.hive) {
    return 'A sprinkler needs an empty plot.';
  }
  if (state.coins < SPRINKLER_COST) return `A sprinkler costs ${SPRINKLER_COST} coins.`;
  state.coins -= SPRINKLER_COST;
  plot.sprinkler = true;
  return 'Sprinkler placed. It waters this plot and its neighbours nightly.';
}

export function placeScarecrow(state, index) {
  const plot = state.plots[index];
  if (plot.crop || plot.sprinkler || plot.scarecrow || plot.hive) {
    return 'A scarecrow needs an empty plot.';
  }
  if (state.coins < SCARECROW_COST) return `A scarecrow costs ${SCARECROW_COST} coins.`;
  state.coins -= SCARECROW_COST;
  plot.scarecrow = true;
  return 'Scarecrow placed. Aphids will not touch this bed.';
}

export function placeHive(state, index) {
  const plot = state.plots[index];
  if (plot.crop || plot.sprinkler || plot.scarecrow || plot.hive) {
    return 'A beehive needs an empty plot.';
  }
  if (state.coins < HIVE_COST) return `A beehive costs ${HIVE_COST} coins.`;
  state.coins -= HIVE_COST;
  plot.hive = true;
  return 'Beehive placed. Bees pay honey for flowering crops in this bed.';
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

// One night passes: sprinklers water, rain waters, watered crops grow on
// fertile soil, hives pay honey, aphids may arrive on unguarded beds,
// the soil dries, the streak resets, and the calendar moves on.
export function endDay(state) {
  if (state.over) return 'The season is over. Start a new year.';
  const rainy = state.weather === 'rainy';
  // Sprinklers work first, so their water counts for tonight's growth.
  for (let i = 0; i < state.plots.length; i++) {
    if (!state.plots[i].sprinkler) continue;
    state.plots[i].moisture = Math.min(100, state.plots[i].moisture + SPRINKLER_WATER);
    for (const n of bedNeighbours(i)) {
      state.plots[n].moisture = Math.min(100, state.plots[n].moisture + SPRINKLER_NEIGHBOUR_WATER);
    }
  }
  for (const plot of state.plots) {
    if (rainy) plot.moisture = Math.min(100, plot.moisture + RAIN_BONUS);
    if (plot.crop && !plot.aphids && plot.fertility > 0 && plot.moisture >= GROW_MOISTURE) {
      plot.progress += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - DRY_PER_NIGHT);
  }
  // Beehives pay honey for every flowering crop in their bed.
  let honey = 0;
  for (let i = 0; i < state.plots.length; i++) {
    if (!state.plots[i].hive) continue;
    const bed = bedOf(i);
    const flowers = state.plots.filter((p, j) => bedOf(j) === bed && isFlowering(p)).length;
    honey += flowers * HONEY_PER_FLOWER;
  }
  if (honey > 0) {
    state.coins += honey;
    state.honey += honey;
  }
  // Aphids find one growing crop most nights, never on a guarded bed.
  const growing = state.plots.filter((p, i) => p.crop && !isMature(p) && !p.aphids && !bedGuarded(state, bedOf(i)));
  if (growing.length > 0 && state.random() < APHID_CHANCE) {
    growing[Math.floor(state.random() * growing.length)].aphids = true;
  }
  // The harvest streak is a day's thing: a new day starts it over.
  const streakNote = state.streak >= 3 ? ` Streak of ${state.streak} paid ${state.streakBonus} bonus.` : '';
  state.streak = 0;
  state.streakBonus = 0;
  state.day += 1;
  state.weather = state.tomorrow;
  state.tomorrow = rollWeather(state.random);
  if (state.day > TOTAL_DAYS) {
    state.over = true;
    return `The year is done. ${state.coins} coins, ${state.harvested} crops harvested, ${state.ordersFilled} orders filled, ${state.honey} honey.`;
  }
  const season = SEASONS[seasonIndex(state.day)];
  const dayIn = ((state.day - 1) % DAYS_PER_SEASON) + 1;
  const honeyNote = honey > 0 ? ` Bees paid ${honey} honey.` : '';
  return `Day ${state.day} — ${season.name}, day ${dayIn}. ${rainy ? 'Rain watered every bed.' : 'The beds are drying. Water them.'}${honeyNote}${streakNote}`;
}

export function grade(coins) {
  if (coins >= 400) return 'S — Master Gardener';
  if (coins >= 300) return 'A — Fine Harvest';
  if (coins >= 200) return 'B — Good Hands';
  if (coins >= 120) return 'C — Learning the Soil';
  return 'D — The slugs won this year';
}
