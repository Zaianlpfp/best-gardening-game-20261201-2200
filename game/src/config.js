// config.js — every number the garden runs on: the crops, the seasons and
// the palette. Nothing here touches the screen or the mouse; change a value
// here and the whole game follows it.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

// Eight beds: two rows of four. Each bed holds one crop at a time.
export const BED_COLUMNS = 4;
export const BED_ROWS = 2;
export const BED_COUNT = BED_COLUMNS * BED_ROWS;

// A season lasts this many days; the calendar on screen counts them down.
export const DAYS_PER_SEASON = 10;

// Growth stages every crop passes through, in order. Stage 0 is an empty
// bed; the last stage is ready to harvest.
export const STAGE_NAMES = ['Kosong', 'Kecambah', 'Daun Muda', 'Dewasa', 'Berbunga', 'Siap Panen'];
export const STAGE_COUNT = STAGE_NAMES.length;

// One crop definition. daysToGrow is how many watered days it needs;
// yield is how many pieces one bed gives; seedPrice and sellPrice are coins;
// bonusSeason is the season that doubles its harvest.
export const CROPS = [
  {
    id: 'lettuce',
    name: 'Selada',
    short: 'Selada',
    key: '1',
    daysToGrow: 2,
    yield: 2,
    seedPrice: 3,
    sellPrice: 6,
    bonusSeason: 'spring',
    leaf: '#7ec850',
    leafDark: '#4e9b2e',
    fruit: '#a8e063',
    blurb: 'Cepat panen, hasil kecil',
  },
  {
    id: 'carrot',
    name: 'Wortel',
    short: 'Wortel',
    key: '2',
    daysToGrow: 3,
    yield: 3,
    seedPrice: 5,
    sellPrice: 9,
    bonusSeason: 'autumn',
    leaf: '#5fae3f',
    leafDark: '#3c7d24',
    fruit: '#ff8c2e',
    blurb: 'Setia di segala musim',
  },
  {
    id: 'tomato',
    name: 'Tomat',
    short: 'Tomat',
    key: '3',
    daysToGrow: 4,
    yield: 4,
    seedPrice: 8,
    sellPrice: 16,
    bonusSeason: 'summer',
    leaf: '#3f9e4d',
    leafDark: '#2a6e33',
    fruit: '#e23b2e',
    blurb: 'Suka panas, panen besar',
  },
  {
    id: 'sunflower',
    name: 'Bunga Matahari',
    short: 'Matahari',
    key: '4',
    daysToGrow: 3,
    yield: 2,
    seedPrice: 6,
    sellPrice: 12,
    bonusSeason: 'summer',
    leaf: '#4e9b2e',
    leafDark: '#356b1d',
    fruit: '#ffc93c',
    blurb: 'Bonus besar di musim panas',
  },
  {
    id: 'pumpkin',
    name: 'Labu',
    short: 'Labu',
    key: '5',
    daysToGrow: 5,
    yield: 1,
    seedPrice: 12,
    sellPrice: 30,
    bonusSeason: 'autumn',
    leaf: '#3f8f3a',
    leafDark: '#2a6125',
    fruit: '#ff7a1a',
    blurb: 'Lama tumbuh, harga tertinggi',
  },
];

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) ?? null;
}

export function cropByKey(key) {
  return CROPS.find((crop) => crop.key === key) ?? null;
}

// The four seasons, in order. bonusText is the hint the calendar shows;
// sky, grass and soil tints repaint the garden as the year turns.
export const SEASONS = [
  {
    id: 'spring',
    name: 'Musim Semi',
    short: 'SEMI',
    bonusText: 'Selada tumbuh 2x lebih cepat',
    sky: '#bfe8c9',
    grass: '#8fce6e',
    grassDark: '#6db34e',
    soil: '#7a5230',
    soilWet: '#5a3a20',
    accent: '#ff8fb3',
  },
  {
    id: 'summer',
    name: 'Musim Panas',
    short: 'PANAS',
    bonusText: 'Tomat & Matahari panen 2x lipat',
    sky: '#ffe9a8',
    grass: '#a5d84f',
    grassDark: '#86bd35',
    soil: '#8a5a33',
    soilWet: '#63401f',
    accent: '#ff9d2e',
  },
  {
    id: 'autumn',
    name: 'Musim Gugur',
    short: 'GUGUR',
    bonusText: 'Wortel & Labu panen 2x lipat',
    sky: '#f6cf9a',
    grass: '#c9a94e',
    grassDark: '#a8873a',
    soil: '#7d4f2c',
    soilWet: '#5c3719',
    accent: '#e2601a',
  },
  {
    id: 'winter',
    name: 'Musim Dingin',
    short: 'DINGIN',
    bonusText: 'Semua tanaman tumbuh setengah',
    sky: '#cfe4f2',
    grass: '#9db8a4',
    grassDark: '#7d9a86',
    soil: '#6b4a34',
    soilWet: '#4e3323',
    accent: '#7fb3e0',
  },
];

export function seasonById(id) {
  return SEASONS.find((season) => season.id === id) ?? SEASONS[0];
}

// The four tools on the belt. The watering can is the one the gardener
// carries in hand; the glove harvests; the shovel clears a bed.
export const TOOLS = [
  { id: 'seed', name: 'Benih', key: 'Q', hint: 'Klik bedengan untuk menanam' },
  { id: 'water', name: 'Gayung Siram', key: 'W', hint: 'Klik bedengan untuk menyiram' },
  { id: 'harvest', name: 'Sarung Panen', key: 'H', hint: 'Klik tanaman siap panen' },
  { id: 'shovel', name: 'Sekop', key: 'X', hint: 'Klik bedengan untuk membersihkan' },
];

export function toolById(id) {
  return TOOLS.find((tool) => tool.id === id) ?? TOOLS[0];
}

export const STARTING_COINS = 40;
export const STARTING_SEEDS = 4;

// Soil moisture: watering adds this much, each day dries the bed by
// DAILY_DRYING. A bed drier than DRY_THRESHOLD grows at half speed.
export const WATER_ADDED = 60;
export const DAILY_DRYING = 35;
export const DRY_THRESHOLD = 20;
export const MOISTURE_MAX = 100;

// A bed left dry for this many days in a row withers its crop.
export const WITHER_AFTER_DRY_DAYS = 2;
