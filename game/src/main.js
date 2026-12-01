// main.js — the game loop: open the page, build a fresh garden (or one of
// the four screenshot moments from ?shot=), draw it, and keep redrawing
// whenever the player does something. One animation frame, one draw.

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { attachInput } from './input.js';
import { drawGarden } from './render.js';
import { applyShot, newWorld, shotFromLocation } from './shots.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');

const world = newWorld();
const shot = shotFromLocation(window.location.search);
if (shot) applyShot(world, shot);

const ui = {
  hoverBed: -1,
  mouseX: null,
  mouseY: null,
};

function fitCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS_WIDTH, window.innerHeight / CANVAS_HEIGHT);
  canvas.style.width = `${Math.floor(CANVAS_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS_HEIGHT * scale)}px`;
}

function describeWorld() {
  const seasonName = document.querySelector('[data-season]')?.textContent ?? '';
  return `Kebun Empat Musim — ${seasonName} hari ${world.day}, ${world.coins} koin, ` +
    `${world.beds.filter((bed) => bed.cropId).length} bedeng ditanam, ` +
    `${world.beds.filter((bed) => bed.cropId && bed.growth >= 1).length} siap panen. ${world.message}`;
}

function redraw() {
  const ctx = canvas.getContext('2d');
  drawGarden(ctx, world, ui);
  if (statusLine) statusLine.textContent = describeWorld();
}

canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
fitCanvas();
window.addEventListener('resize', fitCanvas);
attachInput(canvas, world, ui, redraw);
redraw();

// A gentle pulse: the ready-to-harvest glow breathes so growth is visible.
let frame = 0;
function loop() {
  frame += 1;
  for (const bed of world.beds) {
    if (bed.justWatered > 0) bed.justWatered -= 1;
  }
  if (frame % 30 === 0) redraw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
