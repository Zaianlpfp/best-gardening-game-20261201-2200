// world.js — the garden itself: beds, crops, soil moisture, the season
// calendar, the seed and harvest inventory, and the coins. Pure state and
// rules only: no drawing, no mouse, no DOM, so the rules can be tested on
// their own. Every function that changes the garden returns a short message
// for the message line.

import {
  BED_COUNT,
  CROPS,
  DAYS_PER_SEASON,
  DAILY_DRYING,
  DRY_THRESHOLD,
  MOISTURE_MAX,
  SEASONS,
  STARTING_COINS,
  STARTING_SEEDS,
  WATER_ADDED,
  WITHER_AFTER_DRY_DAYS,
  cropById,
  seasonById,
} from './config.js';

// One bed: what is planted, how far along it is, how wet its soil is.
export function newBed() {
  return {
    cropId: null,
    growth: 0, // 0..1, where 1 means ready to harvest
    moisture: 40, // 0..100
    dryDays: 0, // dry days in a row, for withering
    withered: false,
    justWatered: 0, // frames left for the droplet sparkle
  };
}

export function newWorld() {
  const seeds = {};
  const basket = {};
  for (const crop of CROPS) {
    seeds[crop.id] = STARTING_SEEDS;
    basket[crop.id] = 0;
  }
  return {
    seasonIndex: 1, // start in summer, the friendliest season to show off
    day: 6,
    totalDays: 0,
    coins: STARTING_COINS,
    seeds,
    basket,
    beds: Array.from({ length: BED_COUNT }, () => newBed()),
    selectedCropId: 'lettuce',
    selectedToolId: 'water',
    message: 'Selamat datang di Kebun Empat Musim! Siram bedengan, lalu akhiri hari.',
    daySummary: '',
    soldTotal: 0,
    harvestedTotal: 0,
  };
}

export function currentSeason(world) {
  return SEASONS[world.seasonIndex % SEASONS.length];
}

export function seasonBonusCropIds(world) {
  const season = currentSeason(world);
  return CROPS.filter((crop) => crop.bonusSeason === season.id).map((crop) => crop.id);
}

// How fast a crop grows on a watered day in this season: the season's
// favourite crop grows twice as fast, everything grows half as fast in
// winter, and dry soil halves growth again.
export function growthRateFor(world, crop) {
  let rate = 1 / crop.daysToGrow;
  const season = currentSeason(world);
  if (crop.bonusSeason === season.id) rate *= 2;
  if (season.id === 'winter') rate *= 0.5;
  return rate;
}

export function growthStage(bed) {
  if (!bed.cropId) return 0;
  if (bed.withered) return 0;
  // Stages 1-4 while growing; stage 5 only when fully grown and ready.
  if (bed.growth >= 1) return 5;
  return Math.min(4, Math.floor(bed.growth * 5) + 1);
}

export function isReady(bed) {
  return bed.cropId !== null && !bed.withered && bed.growth >= 1;
}

export function bedCrop(bed) {
  return bed.cropId ? cropById(bed.cropId) : null;
}

// --- actions ---------------------------------------------------------------

export function plantSeed(world, bedIndex) {
  const bed = world.beds[bedIndex];
  if (!bed) return 'Tidak ada bedengan di sana.';
  if (bed.cropId) return 'Bedengan ini sudah ditanami.';
  const crop = cropById(world.selectedCropId);
  if (!crop) return 'Pilih benih dulu.';
  if (world.seeds[crop.id] <= 0) return `${crop.name} habis — beli lagi di toko benih.`;
  world.seeds[crop.id] -= 1;
  bed.cropId = crop.id;
  bed.growth = 0;
  bed.dryDays = 0;
  bed.withered = false;
  world.message = `${crop.name} ditanam. Siram supaya tumbuh!`;
  return world.message;
}

export function waterBed(world, bedIndex) {
  const bed = world.beds[bedIndex];
  if (!bed) return 'Tidak ada bedengan di sana.';
  if (!bed.cropId) return 'Bedengan kosong — tanam benih dulu, baru disiram.';
  bed.moisture = Math.min(MOISTURE_MAX, bed.moisture + WATER_ADDED);
  bed.dryDays = 0;
  bed.justWatered = 24;
  const crop = bedCrop(bed);
  world.message = `${crop.name} disiram — tanah lembap, siap tumbuh besok.`;
  return world.message;
}

export function harvestBed(world, bedIndex) {
  const bed = world.beds[bedIndex];
  if (!bed) return 'Tidak ada bedengan di sana.';
  if (!bed.cropId) return 'Bedengan ini kosong.';
  if (bed.withered) {
    bed.cropId = null;
    bed.growth = 0;
    bed.withered = false;
    world.message = 'Tanaman layu dibersihkan. Tanam lagi!';
    return world.message;
  }
  if (!isReady(bed)) {
    const crop = bedCrop(bed);
    const pct = Math.round(bed.growth * 100);
    return `${crop.name} baru tumbuh ${pct}% — belum bisa dipanen.`;
  }
  const crop = bedCrop(bed);
  let amount = crop.yield;
  if (crop.bonusSeason === currentSeason(world).id) amount *= 2;
  world.basket[crop.id] += amount;
  world.harvestedTotal += amount;
  bed.cropId = null;
  bed.growth = 0;
  bed.moisture = 40;
  bed.dryDays = 0;
  world.message = `Panen ${amount} ${crop.name}! Masuk keranjang — jual dengan tombol Jual Panen.`;
  return world.message;
}

export function clearBed(world, bedIndex) {
  const bed = world.beds[bedIndex];
  if (!bed) return 'Tidak ada bedengan di sana.';
  if (!bed.cropId) return 'Bedengan ini sudah kosong.';
  const crop = bedCrop(bed);
  bed.cropId = null;
  bed.growth = 0;
  bed.withered = false;
  bed.dryDays = 0;
  world.message = `${crop.name} dicabut. Bedengan siap ditanam lagi.`;
  return world.message;
}

export function buySeeds(world, cropId) {
  const crop = cropById(cropId);
  if (!crop) return 'Benih tidak dikenal.';
  if (world.coins < crop.seedPrice) return `Koin kurang — ${crop.name} seharga ${crop.seedPrice} koin.`;
  world.coins -= crop.seedPrice;
  world.seeds[crop.id] += 1;
  world.message = `Beli 1 benih ${crop.name} (${crop.seedPrice} koin).`;
  return world.message;
}

export function basketCount(world) {
  return Object.values(world.basket).reduce((sum, n) => sum + n, 0);
}

export function basketValue(world) {
  let value = 0;
  for (const crop of CROPS) value += world.basket[crop.id] * crop.sellPrice;
  return value;
}

export function sellBasket(world) {
  const value = basketValue(world);
  if (value <= 0) return 'Keranjang masih kosong — panen dulu.';
  world.coins += value;
  world.soldTotal += value;
  for (const crop of CROPS) world.basket[crop.id] = 0;
  world.message = `Panen terjual ${value} koin! Beli benih baru dan tanam lagi.`;
  return world.message;
}

// --- the day passing -------------------------------------------------------

// One day passes: soil dries, watered crops grow, dry crops crawl, a crop
// left dry too long withers, and the season turns every DAYS_PER_SEASON days.
export function endDay(world) {
  let grown = 0;
  let withered = 0;
  let ready = 0;
  for (const bed of world.beds) {
    if (bed.justWatered > 0) bed.justWatered = 0;
    bed.moisture = Math.max(0, bed.moisture - DAILY_DRYING);
    if (!bed.cropId) continue;
    const crop = bedCrop(bed);
    const wet = bed.moisture > DRY_THRESHOLD;
    if (wet) {
      bed.growth = Math.min(1, bed.growth + growthRateFor(world, crop));
      bed.dryDays = 0;
      grown++;
    } else {
      bed.growth = Math.min(1, bed.growth + growthRateFor(world, crop) * 0.5);
      bed.dryDays += 1;
      if (bed.dryDays >= WITHER_AFTER_DRY_DAYS && bed.growth < 1) {
        bed.withered = true;
        withered++;
      }
    }
    if (isReady(bed)) ready++;
  }
  world.day += 1;
  world.totalDays += 1;
  let seasonChanged = false;
  if (world.day > DAYS_PER_SEASON) {
    world.day = 1;
    world.seasonIndex = (world.seasonIndex + 1) % SEASONS.length;
    seasonChanged = true;
  }
  const season = currentSeason(world);
  const parts = [];
  if (grown > 0) parts.push(`${grown} tanaman tumbuh`);
  if (withered > 0) parts.push(`${withered} tanaman layu karena kering`);
  if (ready > 0) parts.push(`${ready} tanaman siap panen`);
  if (parts.length === 0) parts.push('kebun beristirahat');
  world.daySummary = `Hari ${world.day} ${season.name} — ${parts.join(', ')}.`;
  world.message = seasonChanged
    ? `Musim berganti: ${season.name}! ${season.bonusText}.`
    : world.daySummary;
  return world.message;
}

// --- helpers for the screen ------------------------------------------------

export function seasonName(world) {
  return currentSeason(world).name;
}

export function seasonShort(world) {
  return currentSeason(world).short;
}

export function readyCount(world) {
  return world.beds.filter(isReady).length;
}

export function plantedCount(world) {
  return world.beds.filter((bed) => bed.cropId !== null).length;
}
