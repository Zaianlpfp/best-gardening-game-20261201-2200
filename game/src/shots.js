// shots.js — the four moments the screenshots show. Each one sets the
// garden to a fixed, hand-chosen state (no randomness, no clock), so a
// screenshot taken today shows exactly the same garden tomorrow. The cover
// shows everything at once: beds at several growth stages, the watering can
// in hand, the seed and harvest inventory, and the season calendar.
//
// ?shot=cover | planting | growth | harvest

import { newWorld } from './world.js';

// Plant one bed directly, without spending seeds: a screenshot is a picture
// of the garden, not a game played from the start.
function setBed(world, index, cropId, growth, moisture) {
  const bed = world.beds[index];
  bed.cropId = cropId;
  bed.growth = growth;
  bed.moisture = moisture;
  bed.dryDays = 0;
  bed.withered = false;
  bed.justWatered = 0;
}

function setBasket(world, entries) {
  for (const [cropId, amount] of Object.entries(entries)) {
    world.basket[cropId] = amount;
    world.harvestedTotal += amount;
  }
}

export const SHOT_NAMES = ['cover', 'planting', 'growth', 'harvest'];

export function applyShot(world, name) {
  if (name === 'planting') return applyPlantingShot(world);
  if (name === 'growth') return applyGrowthShot(world);
  if (name === 'harvest') return applyHarvestShot(world);
  return applyCoverShot(world);
}

// Cover: summer day 6, every bed planted at a different stage, two beds
// ready to harvest, the watering can in hand, a basket already half full.
function applyCoverShot(world) {
  world.seasonIndex = 1; // summer
  world.day = 6;
  world.coins = 128;
  world.selectedToolId = 'water';
  world.selectedCropId = 'tomato';
  setBed(world, 0, 'lettuce', 1.0, 65); // ready
  setBed(world, 1, 'carrot', 0.55, 50); // mature
  setBed(world, 2, 'tomato', 0.78, 70); // flowering
  setBed(world, 3, 'pumpkin', 0.3, 45); // young
  setBed(world, 4, 'sunflower', 1.0, 60); // ready
  setBed(world, 5, 'lettuce', 0.4, 15); // young, dry
  setBed(world, 6, 'carrot', 1.0, 55); // ready
  setBed(world, 7, 'tomato', 0.45, 80); // mature, just watered
  world.beds[7].justWatered = 24;
  setBasket(world, { lettuce: 4, carrot: 3, tomato: 2 });
  world.message = 'Musim Panas — Tomat & Matahari panen 2x lipat! Siram bedeng yang kering.';
  world.daySummary = 'Hari 6 Musim Panas — 3 tanaman siap panen.';
  return world;
}

// Planting: spring day 2, the gardener has just sown the first seeds.
function applyPlantingShot(world) {
  world.seasonIndex = 0; // spring
  world.day = 2;
  world.coins = 34;
  world.selectedToolId = 'seed';
  world.selectedCropId = 'carrot';
  setBed(world, 0, 'lettuce', 0.05, 70); // fresh sprout
  setBed(world, 1, 'carrot', 0.05, 70); // fresh sprout
  setBed(world, 2, 'tomato', 0.05, 65); // fresh sprout
  setBed(world, 5, 'sunflower', 0.12, 60); // tiny sprout
  world.message = 'Musim Semi — benih baru ditanam. Siram tiap bedeng supaya tumbuh!';
  world.daySummary = 'Hari 2 Musim Semi — 4 bedeng baru ditanam.';
  return world;
}

// Growth: summer day 5, everything mid-growth, leaves and flowers everywhere.
function applyGrowthShot(world) {
  world.seasonIndex = 1; // summer
  world.day = 5;
  world.coins = 61;
  world.selectedToolId = 'water';
  world.selectedCropId = 'sunflower';
  setBed(world, 0, 'lettuce', 0.62, 55);
  setBed(world, 1, 'carrot', 0.5, 48);
  setBed(world, 2, 'tomato', 0.7, 75);
  setBed(world, 3, 'pumpkin', 0.45, 40);
  setBed(world, 4, 'sunflower', 0.82, 66);
  setBed(world, 5, 'lettuce', 0.35, 30);
  setBed(world, 6, 'carrot', 0.68, 58);
  setBed(world, 7, 'tomato', 0.55, 72);
  world.beds[2].justWatered = 24;
  world.message = 'Semua tanaman tumbuh subur — siram yang mulai kering sebelum hari berakhir.';
  world.daySummary = 'Hari 5 Musim Panas — 8 tanaman tumbuh.';
  return world;
}

// Harvest: autumn day 8, half the garden ready, the basket full.
function applyHarvestShot(world) {
  world.seasonIndex = 2; // autumn
  world.day = 8;
  world.coins = 96;
  world.selectedToolId = 'harvest';
  world.selectedCropId = 'pumpkin';
  setBed(world, 0, 'lettuce', 1.0, 50);
  setBed(world, 1, 'carrot', 1.0, 45);
  setBed(world, 2, 'tomato', 0.9, 60);
  setBed(world, 3, 'pumpkin', 1.0, 40);
  setBed(world, 4, 'sunflower', 1.0, 55);
  setBed(world, 5, 'lettuce', 0.7, 35);
  setBed(world, 6, 'carrot', 1.0, 50);
  setBed(world, 7, 'pumpkin', 0.6, 42);
  setBasket(world, { lettuce: 6, carrot: 6, tomato: 4, sunflower: 2, pumpkin: 1 });
  world.message = 'Musim Gugur — Wortel & Labu panen 2x lipat! Panen yang berkilau emas.';
  world.daySummary = 'Hari 8 Musim Gugur — 5 tanaman siap panen.';
  return world;
}

// Read ?shot= from the page address; unknown values fall back to the cover.
export function shotFromLocation(search) {
  const params = new URLSearchParams(search);
  const name = params.get('shot');
  return SHOT_NAMES.includes(name) ? name : null;
}

export { newWorld };
