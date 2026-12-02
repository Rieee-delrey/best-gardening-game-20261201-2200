// Verdant Vale v2 — tuning and data. One place holds every number the
// game balances on, so a balance change never means hunting through the
// logic. v2 adds three crops, three garden tools, villager orders and a
// beehive, all priced so a year still comes down to planting choices.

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
  { name: 'Spring', favoured: 'pea', leaf: '#7fb069', sky: '#cfe8c0' },
  { name: 'Summer', favoured: 'tomato', leaf: '#5c8a4d', sky: '#f6e7bd' },
  { name: 'Autumn', favoured: 'pumpkin', leaf: '#c96f4a', sky: '#f0dcb8' },
  { name: 'Winter', favoured: 'berry', leaf: '#6aa8c8', sky: '#dbe7ec' },
];

// Crops: grow is nights of watered growth to maturity, seed is the shop
// price, sell is the harvest price. The season's favoured crop sells +50%.
// Eight crops now: the five of v1 plus strawberry, corn and sunflower,
// each with its own shape, colour and schedule so a bed reads at a glance.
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
  strawberry: {
    id: 'strawberry', name: 'Red Strawberry', grow: 2, seed: 4, sell: 10,
    sprout: '#86c06a', leaf: '#3e7a44', fruit: '#e0455a',
    blurb: 'Fast, red, and the bees love it.',
  },
  corn: {
    id: 'corn', name: 'Tall Corn', grow: 4, seed: 7, sell: 20,
    sprout: '#7fb069', leaf: '#4a7a35', fruit: '#f2c230',
    blurb: 'Grows taller than the gardener.',
  },
  sunflower: {
    id: 'sunflower', name: 'Big Sunflower', grow: 5, seed: 9, sell: 28,
    sprout: '#8fce6e', leaf: '#4e7a3e', fruit: '#f2a81d',
    blurb: 'Five nights of sun in one flower.',
  },
};

export const CROP_ORDER = [
  'pea', 'tomato', 'carrot', 'pumpkin',
  'berry', 'strawberry', 'corn', 'sunflower',
];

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
// crop does not grow until cleared by hand. A scarecrow in the bed
// keeps the aphids off that bed entirely.
export const APHID_CHANCE = 0.25;

// Garden tools you can place on an empty plot. A sprinkler waters its
// own plot and its neighbours every night; a scarecrow guards its bed
// from aphids; a beehive pays honey for every flowering crop in its bed.
export const SPRINKLER_COST = 25;
export const SPRINKLER_WATER = 40;
export const SPRINKLER_NEIGHBOUR_WATER = 20;
export const SCARECROW_COST = 20;
export const HIVE_COST = 30;
export const HONEY_PER_FLOWER = 2;

// Weather odds for the next day, rolled each night.
export const WEATHER_ODDS = [
  { id: 'sunny', weight: 0.6, label: 'Sunny' },
  { id: 'cloudy', weight: 0.25, label: 'Cloudy' },
  { id: 'rainy', weight: 0.15, label: 'Rainy' },
];

export const START_COINS = 20;
export const START_SEEDS = {
  pea: 4, tomato: 2, carrot: 1, pumpkin: 0,
  berry: 0, strawberry: 2, corn: 0, sunflower: 0,
};

// Tools the player picks from the side panel: the five of v1 plus the
// three garden tools. Keys 1-8, two columns of four.
export const TOOLS = [
  { id: 'plant', name: 'Plant', key: '1', hint: 'Pick a seed, click a plot' },
  { id: 'water', name: 'Watering Can', key: '2', hint: 'Click a plot to water it' },
  { id: 'harvest', name: 'Hand', key: '3', hint: 'Harvest ripe crops, clear aphids' },
  { id: 'compost', name: 'Compost', key: '4', hint: 'Restore a tired plot (3 coins)' },
  { id: 'shovel', name: 'Shovel', key: '5', hint: 'Clear a plot' },
  { id: 'sprinkler', name: 'Sprinkler', key: '6', hint: 'Place on an empty plot (25 coins)' },
  { id: 'scarecrow', name: 'Scarecrow', key: '7', hint: 'Guards its bed from aphids (20 coins)' },
  { id: 'hive', name: 'Beehive', key: '8', hint: 'Honey for flowering crops (30 coins)' },
];

// The villagers who order crops from the garden. Each order wants a few
// of one crop and pays half again the market price when it is filled.
export const VILLAGERS = [
  { name: 'Priya', colour: '#c96f4a', wants: ['tomato', 'strawberry', 'pea'] },
  { name: 'Tomas', colour: '#5b7fd4', wants: ['carrot', 'corn', 'pumpkin'] },
  { name: 'Lila', colour: '#8a5fc0', wants: ['berry', 'sunflower', 'tomato'] },
];
export const ORDER_MIN = 2;
export const ORDER_MAX = 4;
export const ORDER_PAY_MULT = 1.5;
