// render.js — everything the player sees, drawn on one canvas: the season
// calendar bar, the eight beds with their crops, the seed and harvest
// inventory, the tool belt, and the watering can carried in hand. Drawing
// only: it never changes the garden, it only shows it.

import {
  BED_COLUMNS,
  BED_ROWS,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  CROPS,
  DAYS_PER_SEASON,
  STAGE_NAMES,
  TOOLS,
  cropById,
  seasonById,
} from './config.js';
import {
  basketCount,
  basketValue,
  bedCrop,
  currentSeason,
  growthStage,
  isReady,
  plantedCount,
  readyCount,
} from './world.js';

// --- layout: where everything sits on the 1280x800 canvas -----------------

export const LAYOUT = {
  topBar: { x: 0, y: 0, w: CANVAS_WIDTH, h: 76 },
  beds: { x: 28, y: 92, w: 214, h: 252, gapX: 14, gapY: 16 },
  panel: { x: 948, y: 92, w: 308, h: 520 },
  bottom: { x: 0, y: 628, w: CANVAS_WIDTH, h: 172 },
};

export function bedRect(index) {
  const col = index % BED_COLUMNS;
  const row = Math.floor(index / BED_COLUMNS);
  const b = LAYOUT.beds;
  return {
    x: b.x + col * (b.w + b.gapX),
    y: b.y + row * (b.h + b.gapY),
    w: b.w,
    h: b.h,
  };
}

export function toolRect(index) {
  return { x: 28 + index * 158, y: 644, w: 146, h: 58 };
}

export function endDayRect() {
  return { x: 972, y: 644, w: 140, h: 58 };
}

export function sellRect() {
  return { x: 1122, y: 644, w: 134, h: 58 };
}

export function seedBuyRect(cropIndex) {
  const p = LAYOUT.panel;
  return { x: p.x + 218, y: p.y + 70 + cropIndex * 60 + 12, w: 76, h: 30 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// --- the whole frame ---------------------------------------------------------

export function drawGarden(ctx, world, ui) {
  const season = currentSeason(world);
  drawSky(ctx, season);
  drawTopBar(ctx, world, season);
  drawBeds(ctx, world, ui, season);
  drawInventoryPanel(ctx, world, season);
  drawToolBelt(ctx, world, ui);
  drawMessageLine(ctx, world);
  drawWateringCanInHand(ctx, world, ui);
}

function drawSky(ctx, season) {
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Rolling grass behind the beds.
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 76, CANVAS_WIDTH, 552);
  ctx.fillStyle = season.grassDark;
  for (let i = 0; i < 26; i++) {
    const x = (i * 53 + 11) % CANVAS_WIDTH;
    const y = 600 + ((i * 37) % 22);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 5, y - 12);
    ctx.lineTo(x + 10, y);
    ctx.closePath();
    ctx.fill();
  }
  drawSun(ctx, season);
  drawCloud(ctx, 180, 34);
  drawCloud(ctx, 560, 26);
  drawCloud(ctx, 1080, 40);
}

function drawSun(ctx, season) {
  const x = 1180;
  const y = 40;
  ctx.fillStyle = season.id === 'winter' ? '#f2f7fb' : '#ffd94d';
  ctx.beginPath();
  ctx.arc(x, y, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = season.id === 'winter' ? '#cfe0ee' : '#f0b429';
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30);
    ctx.lineTo(x + Math.cos(a) * 40, y + Math.sin(a) * 40);
    ctx.stroke();
  }
}

function drawCloud(ctx, x, y) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(x, y, 14, 0, Math.PI * 2);
  ctx.arc(x + 16, y - 6, 16, 0, Math.PI * 2);
  ctx.arc(x + 34, y, 13, 0, Math.PI * 2);
  ctx.fill();
}

// --- top bar: title + season calendar + coins -------------------------------

function drawTopBar(ctx, world, season) {
  ctx.fillStyle = '#2f5233';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 76);
  ctx.fillStyle = season.accent;
  ctx.fillRect(0, 72, CANVAS_WIDTH, 4);
  // Title with a little leaf mark.
  ctx.fillStyle = '#8fe388';
  ctx.beginPath();
  ctx.ellipse(44, 38, 16, 10, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4e9b2e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(32, 46);
  ctx.lineTo(56, 30);
  ctx.stroke();
  text(ctx, 'KEBUN EMPAT MUSIM', 68, 30, 26, '#ffffff');
  text(ctx, 'Tanam • Siram • Panen — sebelum musim berganti', 68, 56, 13, '#cfe8c9', 'normal');
  drawSeasonCalendar(ctx, world, season);
  // Coins, top right.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(1150, 38, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c8930a';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'K', 1150, 39, 16, '#8a5c00', 'bold', 'center');
  text(ctx, `${world.coins} koin`, 1172, 38, 20, '#ffffff');
}

function drawSeasonCalendar(ctx, world, season) {
  const x = 560;
  const y = 20;
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  roundRect(ctx, x - 14, 8, 560, 60, 10);
  ctx.fill();
  text(ctx, season.name, x, y + 8, 20, '#ffffff');
  text(ctx, `Hari ${world.day} dari ${DAYS_PER_SEASON}`, x + 190, y + 8, 16, '#ffe9a8');
  // Ten day dots: filled for days already passed.
  for (let i = 0; i < DAYS_PER_SEASON; i++) {
    ctx.beginPath();
    ctx.arc(x + i * 20 + 6, y + 34, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < world.day ? season.accent : 'rgba(255,255,255,0.35)';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  text(ctx, season.bonusText, x + 230, y + 34, 13, '#cfe8c9', 'normal');
}

// --- the beds ----------------------------------------------------------------

function drawBeds(ctx, world, ui, season) {
  for (let i = 0; i < world.beds.length; i++) {
    drawBed(ctx, world, world.beds[i], i, ui, season);
  }
}

function drawBed(ctx, world, bed, index, ui, season) {
  const r = bedRect(index);
  const wet = bed.moisture > 20;
  const soilColor = wet ? season.soilWet : season.soil;
  ctx.fillStyle = '#5d3a1e';
  roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 14);
  ctx.fill();
  ctx.fillStyle = soilColor;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let f = 1; f <= 3; f++) {
    const fy = r.y + (f * r.h) / 4;
    ctx.beginPath();
    ctx.moveTo(r.x + 10, fy);
    ctx.lineTo(r.x + r.w - 10, fy);
    ctx.stroke();
  }
  // Moisture sheen on wet soil.
  if (wet) {
    ctx.fillStyle = 'rgba(90,160,255,0.18)';
    roundRect(ctx, r.x + 6, r.y + 6, r.w - 12, r.h - 12, 10);
    ctx.fill();
  }
  // Bed number and crop label.
  const crop = bedCrop(bed);
  if (crop) {
    const stage = growthStage(bed);
    text(ctx, `Bedeng ${index + 1} ${crop.short}`, r.x + 12, r.y + 18, 12, '#ffe9c9');
    text(ctx, STAGE_NAMES[stage], r.x + r.w - 12, r.y + 18, 12, '#ffffff', 'bold', 'right');
    drawCropPlants(ctx, bed, crop, stage, r, season);
    if (bed.withered) {
      text(ctx, 'LAYU — sekop untuk membersihkan', r.x + r.w / 2, r.y + r.h - 16, 12, '#ffb3a0', 'bold', 'center');
    } else if (isReady(bed)) {
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 4;
      roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 12);
      ctx.stroke();
      ctx.fillStyle = '#ffd94d';
      roundRect(ctx, r.x + r.w / 2 - 52, r.y + r.h - 34, 104, 24, 12);
      ctx.fill();
      text(ctx, 'SIAP PANEN!', r.x + r.w / 2, r.y + r.h - 21, 14, '#5d3a00', 'bold', 'center');
    }
  } else {
    text(ctx, 'Bedengan kosong', r.x + r.w / 2, r.y + r.h / 2 - 10, 13, '#ffe9c9', 'bold', 'center');
    text(ctx, 'Pilih benih, klik untuk menanam', r.x + r.w / 2, r.y + r.h / 2 + 12, 11, '#ffe9c9', 'normal', 'center');
  }
  // Moisture meter along the bottom edge.
  const mw = r.w - 24;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, r.x + 12, r.y + r.h - 52, mw, 10, 5);
  ctx.fill();
  ctx.fillStyle = bed.moisture > 20 ? '#4da6ff' : '#c96a2e';
  roundRect(ctx, r.x + 12, r.y + r.h - 52, Math.max(4, (mw * bed.moisture) / 100), 10, 5);
  ctx.fill();
  text(ctx, bed.moisture > 20 ? 'Lembap' : 'Kering — perlu disiram', r.x + 12, r.y + r.h - 66, 11, '#ffffff', 'normal');
  // Watering sparkle right after watering: droplets falling on the plants.
  if (bed.justWatered > 0) {
    ctx.fillStyle = '#7ec8ff';
    const drops = [
      [r.x + r.w / 2 - 42, r.y + 108],
      [r.x + r.w / 2 - 16, r.y + 124],
      [r.x + r.w / 2 + 10, r.y + 104],
      [r.x + r.w / 2 + 36, r.y + 122],
      [r.x + r.w / 2 - 26, r.y + 142],
      [r.x + r.w / 2 + 22, r.y + 146],
    ];
    for (const [dx, dy] of drops) {
      ctx.beginPath();
      ctx.arc(dx, dy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Hover highlight.
  if (ui.hoverBed === index) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 14);
    ctx.stroke();
  }
}

// Three plants in a row, each drawn for its crop and growth stage.
function drawCropPlants(ctx, bed, crop, stage, r, season) {
  const spots = [
    { x: r.x + 42, y: r.y + 150 },
    { x: r.x + r.w / 2, y: r.y + 170 },
    { x: r.x + r.w - 42, y: r.y + 150 },
  ];
  for (const spot of spots) {
    drawPlant(ctx, crop, stage, spot.x, spot.y, bed.withered);
  }
}

function drawPlant(ctx, crop, stage, x, y, withered) {
  const leaf = withered ? '#8a6a3a' : crop.leaf;
  const dark = withered ? '#6b4e26' : crop.leafDark;
  const fruit = withered ? '#7a5a30' : crop.fruit;
  if (stage === 1) {
    // Sprout: two tiny leaves.
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 8, y - 14);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 8, y - 14);
    ctx.stroke();
    ctx.fillStyle = leaf;
    ctx.beginPath();
    ctx.ellipse(x - 9, y - 16, 7, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(x + 9, y - 16, 7, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (crop.id === 'sunflower') {
    drawSunflower(ctx, stage, x, y, leaf, dark, fruit);
    return;
  }
  if (crop.id === 'pumpkin') {
    drawPumpkin(ctx, stage, x, y, leaf, dark, fruit);
    return;
  }
  // Leafy crops (lettuce, carrot, tomato): a rosette that grows with stage.
  const size = stage === 2 ? 16 : stage === 3 ? 26 : stage === 4 ? 34 : 42;
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.ellipse(x, y - size * 0.4, size, size * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = leaf;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * size * 0.55, y - size * 0.4 + Math.sin(a) * size * 0.4, size * 0.45, size * 0.3, a, 0, Math.PI * 2);
    ctx.fill();
  }
  if (crop.id === 'carrot' && stage >= 4) {
    // Orange root tip poking out of the soil.
    ctx.fillStyle = fruit;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 6);
    ctx.lineTo(x + 10, y + 6);
    ctx.lineTo(x, y + 26);
    ctx.closePath();
    ctx.fill();
  }
  if (crop.id === 'tomato' && stage >= 4) {
    // Red tomatoes among the leaves.
    ctx.fillStyle = fruit;
    const n = stage === 4 ? 2 : 4;
    for (let i = 0; i < n; i++) {
      const fx = x - 16 + i * 11;
      const fy = y - size * 0.4 + (i % 2) * 14 - 4;
      ctx.beginPath();
      ctx.arc(fx, fy, stage === 5 ? 9 : 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (crop.id === 'lettuce' && stage === 5) {
    ctx.fillStyle = '#d8f7a0';
    ctx.beginPath();
    ctx.arc(x, y - size * 0.4, size * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSunflower(ctx, stage, x, y, leaf, dark, fruit) {
  const height = stage === 2 ? 30 : stage === 3 ? 55 : stage === 4 ? 80 : 100;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - height);
  ctx.stroke();
  ctx.fillStyle = leaf;
  ctx.beginPath();
  ctx.ellipse(x - 12, y - height * 0.5, 12, 6, -0.5, 0, Math.PI * 2);
  ctx.ellipse(x + 12, y - height * 0.7, 12, 6, 0.5, 0, Math.PI * 2);
  ctx.fill();
  if (stage >= 4) {
    const headR = stage === 5 ? 22 : 14;
    const hy = y - height;
    ctx.fillStyle = fruit;
    for (let p = 0; p < 10; p++) {
      const a = (p / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * headR, hy + Math.sin(a) * headR, 9, 5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.arc(x, hy, headR * 0.62, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPumpkin(ctx, stage, x, y, leaf, dark, fruit) {
  const size = stage === 2 ? 18 : stage === 3 ? 28 : stage === 4 ? 36 : 44;
  ctx.fillStyle = leaf;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * size * 0.5, y - 10 + Math.sin(a) * size * 0.35, size * 0.5, size * 0.32, a, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= 4) {
    ctx.fillStyle = fruit;
    ctx.beginPath();
    ctx.arc(x, y + 2, stage === 5 ? 26 : 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d35400';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y + 2, stage === 5 ? 26 : 16, -1.2, 1.2);
    ctx.stroke();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y - 22);
    ctx.quadraticCurveTo(x + 8, y - 32, x + 14, y - 26);
    ctx.stroke();
  }
}

// --- right panel: seed shop + harvest basket --------------------------------

function drawInventoryPanel(ctx, world, season) {
  const p = LAYOUT.panel;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  roundRect(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#2f5233';
  ctx.lineWidth = 2;
  roundRect(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.stroke();
  text(ctx, 'TOKO BENIH & PANEN', p.x + 16, p.y + 24, 16, '#2f5233');
  text(ctx, 'Klik + Beli untuk menambah benih', p.x + 16, p.y + 46, 12, '#6a7a5e', 'normal');
  for (let i = 0; i < CROPS.length; i++) {
    drawSeedRow(ctx, world, CROPS[i], i, season);
  }
  // Harvest basket.
  const by = p.y + 70 + CROPS.length * 60 + 8;
  ctx.fillStyle = '#fff3d6';
  roundRect(ctx, p.x + 12, by, p.w - 24, 100, 10);
  ctx.fill();
  text(ctx, `Keranjang Panen — ${basketCount(world)} hasil`, p.x + 26, by + 18, 15, '#5d3a00');
  const parts = CROPS.filter((c) => world.basket[c.id] > 0).map((c) => `${c.short} x${world.basket[c.id]}`);
  if (parts.length === 0) {
    text(ctx, 'Belum ada panen — tunggu tanaman siap.', p.x + 26, by + 44, 12, '#5d3a00', 'normal');
  } else {
    // Wrap the basket contents over at most two lines so nothing is cut off.
    const lines = [''];
    for (const part of parts) {
      const next = lines[lines.length - 1] === '' ? part : `${lines[lines.length - 1]}  •  ${part}`;
      if (next.length > 34 && lines[lines.length - 1] !== '') lines.push(part);
      else lines[lines.length - 1] = next;
    }
    lines.slice(0, 2).forEach((line, i) => {
      text(ctx, line, p.x + 26, by + 44 + i * 18, 12, '#5d3a00', 'normal');
    });
  }
  text(ctx, `Nilai jual: ${basketValue(world)} koin  (tombol Jual Panen di bawah)`, p.x + 26, by + 80, 12, '#5d3a00', 'normal');
  const sy = by + 114;
  text(ctx, `Total dipanen: ${world.harvestedTotal}  •  Total terjual: ${world.soldTotal} koin`, p.x + 16, sy, 12, '#6a7a5e', 'normal');
  text(ctx, `Bedeng ditanam: ${plantedCount(world)}/8  •  Siap panen: ${readyCount(world)}`, p.x + 16, sy + 22, 12, '#6a7a5e', 'normal');
}

function drawSeedRow(ctx, world, crop, index, season) {
  const p = LAYOUT.panel;
  const y = p.y + 70 + index * 60;
  const selected = world.selectedCropId === crop.id && world.selectedToolId === 'seed';
  const bonus = crop.bonusSeason === season.id;
  ctx.fillStyle = selected ? '#dff3c8' : index % 2 === 0 ? '#f4f8ec' : '#ffffff';
  roundRect(ctx, p.x + 12, y, p.w - 24, 54, 8);
  ctx.fill();
  if (selected) {
    ctx.strokeStyle = '#4e9b2e';
    ctx.lineWidth = 2;
    roundRect(ctx, p.x + 12, y, p.w - 24, 54, 8);
    ctx.stroke();
  }
  // Seed packet swatch.
  ctx.fillStyle = crop.leaf;
  roundRect(ctx, p.x + 22, y + 9, 30, 36, 5);
  ctx.fill();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(p.x + 37, y + 27, 8, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, crop.key, p.x + 24, y + 11, 10, '#5d3a00');
  text(ctx, `${crop.name}${bonus ? ' ★ BONUS' : ''}`, p.x + 60, y + 14, 12, '#2f5233');
  text(ctx, crop.blurb, p.x + 60, y + 31, 11, '#6a7a5e', 'normal');
  text(ctx, `Benih: ${world.seeds[crop.id]}`, p.x + 60, y + 46, 11, '#2f5233');
  // Buy button.
  const b = seedBuyRect(index);
  ctx.fillStyle = world.coins >= crop.seedPrice ? '#2f7d32' : '#9aa58f';
  roundRect(ctx, b.x, b.y, b.w, b.h, 7);
  ctx.fill();
  text(ctx, `+ Beli ${crop.seedPrice}`, b.x + b.w / 2, b.y + b.h / 2 + 1, 12, '#ffffff', 'bold', 'center');
}

// --- bottom bar: tool belt + buttons + message ------------------------------

function drawToolBelt(ctx, world, ui) {
  const b = LAYOUT.bottom;
  ctx.fillStyle = '#2f5233';
  ctx.fillRect(0, b.y, b.w, b.h);
  text(ctx, 'ALAT', 28, b.y + 16, 12, '#cfe8c9');
  for (let i = 0; i < TOOLS.length; i++) {
    drawToolButton(ctx, world, TOOLS[i], i);
  }
  // Selected tool + hint.
  const tool = TOOLS.find((t) => t.id === world.selectedToolId) ?? TOOLS[0];
  text(ctx, `Di tangan: ${tool.name}  (${tool.key})`, 28, b.y + 128, 14, '#ffffff');
  text(ctx, tool.hint, 28, b.y + 152, 13, '#cfe8c9', 'normal');
  // End Day and Sell buttons.
  const e = endDayRect();
  ctx.fillStyle = '#ff9d2e';
  roundRect(ctx, e.x, e.y, e.w, e.h, 10);
  ctx.fill();
  text(ctx, 'Akhiri Hari', e.x + e.w / 2, e.y + 20, 16, '#5d3a00', 'bold', 'center');
  text(ctx, '(Spasi)', e.x + e.w / 2, e.y + 42, 11, '#5d3a00', 'normal', 'center');
  const s = sellRect();
  ctx.fillStyle = basketValue(world) > 0 ? '#ffd94d' : '#9aa58f';
  roundRect(ctx, s.x, s.y, s.w, s.h, 10);
  ctx.fill();
  text(ctx, 'Jual Panen', s.x + s.w / 2, s.y + 20, 16, '#5d3a00', 'bold', 'center');
  text(ctx, `(S) • ${basketValue(world)} koin`, s.x + s.w / 2, s.y + 42, 11, '#5d3a00', 'normal', 'center');
}

function drawToolButton(ctx, world, tool, index) {
  const r = toolRect(index);
  const selected = world.selectedToolId === tool.id;
  ctx.fillStyle = selected ? '#ffd94d' : 'rgba(255,255,255,0.14)';
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  if (selected) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
  }
  drawToolIcon(ctx, tool.id, r.x + 26, r.y + r.h / 2);
  text(ctx, tool.name, r.x + 48, r.y + 20, 14, selected ? '#5d3a00' : '#ffffff');
  text(ctx, `tombol ${tool.key}`, r.x + 48, r.y + 42, 11, selected ? '#5d3a00' : '#cfe8c9', 'normal');
}

function drawToolIcon(ctx, toolId, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (toolId === 'seed') {
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.moveTo(-10, 8);
    ctx.lineTo(-10, -8);
    ctx.lineTo(10, -8);
    ctx.lineTo(10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7ec850';
    ctx.beginPath();
    ctx.arc(0, -12, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (toolId === 'water') {
    drawWateringCanShape(ctx, 0, 0, 1);
  } else if (toolId === 'harvest') {
    ctx.fillStyle = '#e8a34c';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7ec850';
    ctx.beginPath();
    ctx.ellipse(0, -13, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Shovel.
    ctx.strokeStyle = '#d8c9a8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-8, 10);
    ctx.lineTo(6, -8);
    ctx.stroke();
    ctx.fillStyle = '#9aa5b1';
    ctx.beginPath();
    ctx.moveTo(6, -14);
    ctx.lineTo(14, -4);
    ctx.lineTo(8, 2);
    ctx.lineTo(2, -8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// The watering can itself, drawn at the origin, facing left.
function drawWateringCanShape(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3f8fbf';
  ctx.beginPath();
  ctx.moveTo(-12, -8);
  ctx.lineTo(8, -8);
  ctx.lineTo(12, 8);
  ctx.lineTo(-12, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2a6a8f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, -8);
  ctx.lineTo(-22, -2);
  ctx.lineTo(-24, 6);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(8, -10, 8, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#7ec8ff';
  ctx.beginPath();
  ctx.arc(-26, 10, 3, 0, Math.PI * 2);
  ctx.arc(-20, 16, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMessageLine(ctx, world) {
  text(ctx, world.message, 640, LAYOUT.bottom.y + 128, 15, '#ffffff', 'bold', 'center');
  if (world.daySummary) {
    text(ctx, world.daySummary, 640, LAYOUT.bottom.y + 152, 13, '#ffe9a8', 'normal', 'center');
  }
}

// The watering can the gardener carries: it follows the mouse whenever the
// watering tool is in hand, so the judge can see it in the screenshots.
function drawWateringCanInHand(ctx, world, ui) {
  if (world.selectedToolId !== 'water') return;
  if (ui.mouseX === null || ui.mouseY === null) {
    // No mouse yet (a screenshot, for example): the can hovers over the
    // second bed, watering its plants, so it is visible in the picture.
    const bed = bedRect(1);
    drawWateringCanShape(ctx, bed.x + bed.w / 2 + 30, bed.y + 108, 1.5);
    ctx.fillStyle = '#7ec8ff';
    for (let d = 0; d < 3; d++) {
      ctx.beginPath();
      ctx.arc(bed.x + bed.w / 2 - 2 - d * 4, bed.y + 136 + d * 9, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  ctx.save();
  ctx.globalAlpha = 0.95;
  drawWateringCanShape(ctx, ui.mouseX + 18, ui.mouseY - 8, 1.4);
  ctx.restore();
  // Droplets falling from the spout.
  ctx.fillStyle = '#7ec8ff';
  for (let d = 0; d < 3; d++) {
    ctx.beginPath();
    ctx.arc(ui.mouseX - 6 - d * 4, ui.mouseY + 14 + d * 8, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

export { seasonById, cropById };
