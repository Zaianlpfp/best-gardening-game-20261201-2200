// input.js — mouse and keyboard: clicking beds, the seed shop, the tool
// belt and the buttons, plus the shortcut keys. It translates a screen
// position into the garden thing under it and calls the world rules.

import { TOOLS, cropByKey } from './config.js';
import {
  LAYOUT,
  bedRect,
  endDayRect,
  seedBuyRect,
  sellRect,
  toolRect,
} from './render.js';
import {
  buySeeds,
  clearBed,
  endDay,
  harvestBed,
  plantSeed,
  sellBasket,
  waterBed,
} from './world.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function bedIndexAt(x, y) {
  for (let i = 0; i < 8; i++) {
    if (inside(x, y, bedRect(i))) return i;
  }
  return -1;
}

function toolIndexAt(x, y) {
  for (let i = 0; i < TOOLS.length; i++) {
    if (inside(x, y, toolRect(i))) return i;
  }
  return -1;
}

function seedRowIndexAt(x, y) {
  const p = LAYOUT.panel;
  for (let i = 0; i < 5; i++) {
    const row = { x: p.x + 12, y: p.y + 70 + i * 60, w: p.w - 24, h: 54 };
    if (inside(x, y, row)) return i;
  }
  return -1;
}

// One click anywhere on the canvas. Returns true when the click did
// something in the garden.
export function handleClick(world, x, y) {
  const bed = bedIndexAt(x, y);
  if (bed >= 0) {
    if (world.selectedToolId === 'seed') plantSeed(world, bed);
    else if (world.selectedToolId === 'water') waterBed(world, bed);
    else if (world.selectedToolId === 'harvest') harvestBed(world, bed);
    else if (world.selectedToolId === 'shovel') clearBed(world, bed);
    return true;
  }
  const tool = toolIndexAt(x, y);
  if (tool >= 0) {
    world.selectedToolId = TOOLS[tool].id;
    world.message = `${TOOLS[tool].name} di tangan — ${TOOLS[tool].hint}.`;
    return true;
  }
  if (inside(x, y, endDayRect())) {
    endDay(world);
    return true;
  }
  if (inside(x, y, sellRect())) {
    sellBasket(world);
    return true;
  }
  for (let i = 0; i < 5; i++) {
    if (inside(x, y, seedBuyRect(i))) {
      buySeeds(world, ['lettuce', 'carrot', 'tomato', 'sunflower', 'pumpkin'][i]);
      return true;
    }
  }
  const row = seedRowIndexAt(x, y);
  if (row >= 0) {
    const cropId = ['lettuce', 'carrot', 'tomato', 'sunflower', 'pumpkin'][row];
    world.selectedCropId = cropId;
    world.selectedToolId = 'seed';
    world.message = `Benih ${cropId} dipilih — klik bedengan kosong untuk menanam.`;
    return true;
  }
  return false;
}

// One key press. Number keys pick a seed, letters pick a tool, Space ends
// the day, S sells the basket.
export function handleKey(world, key) {
  const lower = key.toLowerCase();
  const crop = cropByKey(lower);
  if (crop) {
    world.selectedCropId = crop.id;
    world.selectedToolId = 'seed';
    world.message = `Benih ${crop.name} dipilih — klik bedengan kosong untuk menanam.`;
    return true;
  }
  if (lower === 'q') {
    world.selectedToolId = 'seed';
    world.message = 'Benih di tangan — klik bedengan kosong untuk menanam.';
    return true;
  }
  if (lower === 'w') {
    world.selectedToolId = 'water';
    world.message = 'Gayung siram di tangan — klik bedengan untuk menyiram.';
    return true;
  }
  if (lower === 'h') {
    world.selectedToolId = 'harvest';
    world.message = 'Sarung panen di tangan — klik tanaman siap panen.';
    return true;
  }
  if (lower === 'x') {
    world.selectedToolId = 'shovel';
    world.message = 'Sekop di tangan — klik bedengan untuk membersihkan.';
    return true;
  }
  if (key === ' ' || key === 'Enter') {
    endDay(world);
    return true;
  }
  if (lower === 's') {
    sellBasket(world);
    return true;
  }
  return false;
}

// Wire the canvas and the keyboard up to a world. `redraw` is called after
// every action so the screen answers at once.
export function attachInput(canvas, world, ui, redraw) {
  function toGarden(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 800,
    };
  }
  canvas.addEventListener('mousemove', (event) => {
    const pos = toGarden(event);
    ui.mouseX = pos.x;
    ui.mouseY = pos.y;
    ui.hoverBed = bedIndexAt(pos.x, pos.y);
  });
  canvas.addEventListener('mouseleave', () => {
    ui.mouseX = null;
    ui.mouseY = null;
    ui.hoverBed = -1;
  });
  canvas.addEventListener('click', (event) => {
    const pos = toGarden(event);
    handleClick(world, pos.x, pos.y);
    redraw();
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') event.preventDefault();
    if (handleKey(world, event.key)) redraw();
  });
}
