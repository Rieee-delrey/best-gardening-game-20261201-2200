// Verdant Vale — tuning and data. One place holds every number the game
// balances on, so a balance change never means hunting through the logic.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// The garden: 3 beds, 6 plots each.
export const BEDS = 3;
export const PLOTS_PER_BED = 6;
export const PLOT_COUNT = BEDS * PLOTS_PER_BED;

// A season lasts 7 days; the game runs one full year of four seasons.
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;

export const SEASONS = [
  { name: 'Spring', favoured: 'pea', leaf: '#7fb069', sky: '#dcebd8' },
  { name: 'Summer', favoured: 'tomato', leaf: '#5c8a4d', sky: '#f2e3c2' },
  { name: 'Autumn', favoured: 'pumpkin', leaf: '#c96f4a', sky: '#ecd9bd' },
  { name: 'Winter', favoured: 'berry', leaf: '#6aa8c8', sky: '#dfe7ea' },
];

// Crops: grow is nights of watered growth to maturity, seed is the shop
// price, sell is the harvest price. The season's favoured crop sells +50%.
export const CROPS = {
  pea: {
    id: 'pea', name: 'Sprout Pea', grow: 2, seed: 3, sell: 8,
    sprout: '#8fce6e', leaf: '#5c8a4d', fruit: '#a8d94e',
    blurb: 'Quick and kind. Spring loves it.',
  },
  tomato: {
    id: 'tomato', name: 'Sun Tomato', grow: 3, seed: 5, sell: 14,
    sprout: '#7fb069', leaf: '#4e7a3e', fruit: '#d95b43',
    blurb: 'Slow to ripen, sweet in summer sun.',
  },
  carrot: {
    id: 'carrot', name: 'Moon Carrot', grow: 3, seed: 6, sell: 16,
    sprout: '#6fae5e', leaf: '#3f7038', fruit: '#e08a3c',
    blurb: 'Steady in any season. Dig deep.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Golden Pumpkin', grow: 5, seed: 10, sell: 30,
    sprout: '#7fb069', leaf: '#4e7a3e', fruit: '#e09a2b',
    blurb: 'Five slow nights for the biggest prize.',
  },
  berry: {
    id: 'berry', name: 'Frost Berry', grow: 4, seed: 8, sell: 22,
    sprout: '#7fae9a', leaf: '#4a7a68', fruit: '#5b7fd4',
    blurb: 'Ripens in the cold. Winter pays well.',
  },
};

export const CROP_ORDER = ['pea', 'tomato', 'carrot', 'pumpkin', 'berry'];

// Water: a can adds this much moisture; a plot dries this much a night;
// rain adds this much to every plot. A crop only grows on a night its
// moisture is at or above the growth threshold.
export const WATER_PER_CAN = 60;
export const DRY_PER_NIGHT = 25;
export const RAIN_BONUS = 45;
export const GROW_MOISTURE = 25;

// Soil: a plot starts at full fertility. A harvest costs one fertility.
// At zero fertility a crop will not grow until the plot is composted.
export const FERTILITY_MAX = 3;
export const COMPOST_COST = 3;

// Each night one growing crop may catch aphids (this chance). An aphid
// crop does not grow until cleared by hand.
export const APHID_CHANCE = 0.25;

// Weather odds for the next day, rolled each night.
export const WEATHER_ODDS = [
  { id: 'sunny', weight: 0.6, label: 'Sunny' },
  { id: 'cloudy', weight: 0.25, label: 'Cloudy' },
  { id: 'rainy', weight: 0.15, label: 'Rainy' },
];

export const START_COINS = 20;
export const START_SEEDS = { pea: 4, tomato: 2, carrot: 1, pumpkin: 0, berry: 0 };

// Tools the player picks from the side panel.
export const TOOLS = [
  { id: 'plant', name: 'Plant', key: '1', hint: 'Pick a seed, click a plot' },
  { id: 'water', name: 'Watering Can', key: '2', hint: 'Click a plot to water it' },
  { id: 'harvest', name: 'Hand', key: '3', hint: 'Harvest ripe crops, clear aphids' },
  { id: 'compost', name: 'Compost', key: '4', hint: 'Restore a tired plot (3 coins)' },
  { id: 'shovel', name: 'Shovel', key: '5', hint: 'Clear a plot' },
];
