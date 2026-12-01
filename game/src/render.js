// Rendering: everything the player sees, drawn on one canvas. The layout is fixed
// at 1280x720 so screenshots are identical every run: a top bar, the seed shop
// on the left, the beds in the middle, the season calendar and harvest basket
// on the right, and the message line with the End Day button at the bottom.

import { CROPS, SEASONS, cropById, seasonSalePrice } from './crops.js';
import { seasonOf, seasonDayOf, DAYS_PER_SEASON, WEATHERS } from './calendar.js';
import { plotStage, isRipe, isWithered, growthFraction } from './garden.js';
import { basketValue } from './economy.js';
import { drawPlant, drawWithered, drawWeeds, drawWateringCan, drawDroplets, drawSeedPacket } from './plants.js';
import { GOAL_COINS, GRID_COLS, GRID_ROWS } from './state.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

const GARDEN_X = 264;
const GARDEN_Y = 96;
const PLOT_W = 118;
const PLOT_H = 128;
const PLOT_GAP_X = 6;
const PLOT_GAP_Y = 8;

/** Every clickable rectangle, computed once per frame and shared with input. */
export function computeLayout() {
  const layout = { plots: [], seedRows: [], toolButtons: [], sellButton: null, endDayButton: null, muteButton: null, againButton: null };
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      layout.plots.push({
        x: GARDEN_X + c * (PLOT_W + PLOT_GAP_X),
        y: GARDEN_Y + r * (PLOT_H + PLOT_GAP_Y),
        w: PLOT_W,
        h: PLOT_H,
      });
    }
  }
  const seedY0 = 108;
  CROPS.forEach((crop, i) => {
    layout.seedRows.push({ id: crop.id, x: 22, y: seedY0 + i * 70, w: 220, h: 64 });
  });
  const toolNames = ['water', 'harvest', 'shovel', 'compost'];
  toolNames.forEach((tool, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    layout.toolButtons.push({ tool, x: 22 + col * 112, y: 556 + row * 46, w: 106, h: 40 });
  });
  layout.sellButton = { x: 1026, y: 438, w: 232, h: 42 };
  layout.endDayButton = { x: 1016, y: 660, w: 252, h: 48 };
  layout.muteButton = { x: 1232, y: 14, w: 36, h: 36 };
  layout.againButton = { x: 540, y: 430, w: 200, h: 48 };
  return layout;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function panel(ctx, x, y, w, h, fill = 'rgba(255, 253, 245, 0.94)') {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90, 70, 40, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function text(ctx, s, x, y, size, color, weight = '600', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function drawSky(ctx, state, t) {
  const season = SEASONS[seasonOf(state.day)];
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, season.skyTop);
  grad.addColorStop(0.55, season.skyBottom);
  grad.addColorStop(1, '#dfe8c8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Sun (or pale winter sun) and drifting clouds.
  const sunX = 1180 - (t / 90000 % 1) * 40;
  ctx.fillStyle = state.day % 2 === 0 ? '#ffd94d' : '#ffe98a';
  ctx.beginPath();
  ctx.arc(sunX, 52, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((t / 26000 + i * 0.37) % 1.3 - 0.15) * VIEW_W;
    const cy = 40 + i * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 42, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 26, cy + 4, 30, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rolling hills behind the garden.
  ctx.fillStyle = season.hill;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.quadraticCurveTo(320, 560, 640, 620);
  ctx.quadraticCurveTo(960, 680, 1280, 600);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawTopBar(ctx, state) {
  panel(ctx, 12, 10, 1256, 52, 'rgba(255, 253, 245, 0.96)');
  text(ctx, '🌱 FOUR-SEASON GARDEN', 28, 44, 22, '#2e4a22', '800');
  text(ctx, `🪙 ${state.coins} coins`, 330, 43, 18, '#8a6d00', '800');
  text(ctx, `⚡ ${state.energy}/14`, 452, 43, 15, state.energy <= 3 ? '#b3261e' : '#2e6b34', '800');
  const season = SEASONS[seasonOf(state.day)];
  const weather = WEATHERS[state.weather];
  text(ctx, `${season.name} · Day ${seasonDayOf(state.day)} of ${DAYS_PER_SEASON}  ${weather.icon} ${weather.label}`, 575, 43, 17, '#33506b', '700', 'left');
  // Goal progress.
  const gx = 900;
  text(ctx, `Goal: earn ${GOAL_COINS}c`, gx, 30, 12, '#5a4632', '700');
  ctx.fillStyle = '#e5dcc4';
  roundRect(ctx, gx, 36, 260, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#4caf50';
  roundRect(ctx, gx, 36, Math.max(4, 260 * Math.min(1, state.earned / GOAL_COINS)), 12, 6);
  ctx.fill();
  text(ctx, `${state.earned}/${GOAL_COINS}c`, gx + 268, 47, 12, '#33506b', '700');
  // Mute button.
  ctx.fillStyle = '#e8e0cc';
  roundRect(ctx, 1232, 14, 36, 36, 8);
  ctx.fill();
  text(ctx, '♪', 1250, 41, 20, '#5a4632', '700', 'center');
}

function drawSeedShop(ctx, state, layout, ui) {
  panel(ctx, 12, 76, 240, 572);
  text(ctx, 'SEED SHOP', 22, 100, 14, '#2e4a22', '800');
  text(ctx, 'tap packet, then bed', 128, 100, 10.5, '#7a6a4d', '600');
  const season = seasonOf(state.day);
  CROPS.forEach((crop, i) => {
    const row = layout.seedRows[i];
    const selected = state.tool === `seed:${crop.id}`;
    const owned = state.seeds[crop.id] ?? 0;
    const fav = crop.season === season;
    ctx.fillStyle = selected ? '#dcefc2' : i % 2 === 0 ? '#f7f2e2' : '#fbf8ee';
    roundRect(ctx, row.x, row.y, row.w, row.h, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#4caf50';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    drawSeedPacket(ctx, crop, row.x + 8, row.y + 12, 26, 40);
    text(ctx, crop.name, row.x + 44, row.y + 22, 13.5, '#2e2a1e', '700');
    text(ctx, `${crop.seedCost}c · ${crop.days}d${fav ? ' ★ season' : ''}`, row.x + 44, row.y + 40, 11.5, fav ? '#b25e00' : '#6b5d43', '600');
    text(ctx, `x${owned}`, row.x + row.w - 12, row.y + 24, 15, owned > 0 ? '#2e7d32' : '#a08c6a', '800', 'right');
    text(ctx, `sells ${crop.sell}c`, row.x + row.w - 12, row.y + 42, 11, '#7a6a4d', '600', 'right');
  });
  text(ctx, 'TOOLS', 22, 548, 14, '#2e4a22', '800');
  const toolLabels = { water: '💧 Water', harvest: '🧺 Pick', shovel: '⛏ Shovel', compost: `🌿 Compost x${state.compost}` };
  layout.toolButtons.forEach((b) => {
    const active = state.tool === b.tool;
    ctx.fillStyle = active ? '#4a90b8' : '#efe8d2';
    roundRect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#2f5d7a';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    text(ctx, toolLabels[b.tool], b.x + b.w / 2, b.y + 26, 12.5, active ? '#ffffff' : '#3d3423', '700', 'center');
  });
}

function drawBed(ctx, state, index, rect, ui, t) {
  const plot = state.plots[index];
  const hovered = ui.hoverPlot === index;
  // Soil: darker and richer when damp, pale when dry.
  const damp = plot.water / 100;
  const soilTop = plot.fertility < 40 ? '#a08a68' : '#7a5a38';
  const soilBottom = plot.fertility < 40 ? '#8a7452' : '#5d4126';
  const grad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  grad.addColorStop(0, soilTop);
  grad.addColorStop(1, soilBottom);
  ctx.fillStyle = grad;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    const fy = rect.y + (rect.h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(rect.x + 8, fy);
    ctx.lineTo(rect.x + rect.w - 8, fy);
    ctx.stroke();
  }
  // Moisture sheen.
  if (damp > 0.55) {
    ctx.fillStyle = `rgba(70, 130, 180, ${0.12 + damp * 0.12})`;
    roundRect(ctx, rect.x + 3, rect.y + 3, rect.w - 6, rect.h - 6, 8);
    ctx.fill();
  }
  const cx = rect.x + rect.w / 2;
  const baseY = rect.y + rect.h - 26;
  if (plot.crop) {
    const crop = cropById(plot.crop);
    const stage = plotStage(plot);
    if (isWithered(plot)) {
      drawWithered(ctx, cx, baseY, 1.1);
      text(ctx, 'WITHERED', cx, rect.y + 16, 10, '#e8dcc0', '800', 'center');
    } else {
      drawPlant(ctx, crop, stage, cx, baseY, 1.05, t);
      if (stage === 3) {
        // Ripe glow + bobbing "ready" tag.
        ctx.fillStyle = '#fff3b0';
        roundRect(ctx, cx - 26, rect.y + 8, 52, 18, 9);
        ctx.fill();
        text(ctx, 'READY!', cx, rect.y + 21, 11, '#8a6d00', '800', 'center');
      }
    }
  } else {
    // Empty bed: a faint seed hint.
    text(ctx, '· · ·', cx, baseY - 8, 16, 'rgba(255,255,255,0.35)', '700', 'center');
  }
  if (plot.weed) drawWeeds(ctx, cx, rect.y + rect.h - 12, 1);
  // Water meter (blue) and growth meter (green) along the bottom edge.
  const barY = rect.y + rect.h - 12;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  roundRect(ctx, rect.x + 8, barY, rect.w - 16, 6, 3);
  ctx.fill();
  ctx.fillStyle = '#5aa9e6';
  roundRect(ctx, rect.x + 8, barY, (rect.w - 16) * (plot.water / 100), 6, 3);
  ctx.fill();
  if (plot.crop && !isRipe(plot)) {
    ctx.fillStyle = '#7ed957';
    roundRect(ctx, rect.x + 8, barY, (rect.w - 16) * growthFraction(plot), 6, 3);
    ctx.fill();
  }
  if (hovered) {
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    roundRect(ctx, rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4, 12);
    ctx.stroke();
  }
}

function drawCalendar(ctx, state) {
  panel(ctx, 1016, 76, 252, 200);
  const season = SEASONS[seasonOf(state.day)];
  text(ctx, 'SEASON CALENDAR', 1026, 100, 14, '#2e4a22', '800');
  text(ctx, season.name, 1026, 128, 20, '#2e4a22', '800');
  const fav = cropById(season.bonus);
  text(ctx, `★ Favourite: ${fav.name} (+50%)`, 1026, 148, 11.5, '#b25e00', '700');
  // Seven day boxes.
  const today = seasonDayOf(state.day);
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const bx = 1026 + (d - 1) * 34;
    const by = 158;
    const past = d < today;
    const isToday = d === today;
    ctx.fillStyle = isToday ? '#ffd94d' : past ? '#dcefc2' : '#f2ecda';
    roundRect(ctx, bx, by, 30, 34, 6);
    ctx.fill();
    if (isToday) {
      ctx.strokeStyle = '#b25e00';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    text(ctx, `D${d}`, bx + 15, by + 14, 10, '#5a4632', '700', 'center');
    text(ctx, past ? '✓' : isToday ? '●' : '·', bx + 15, by + 29, 11, past ? '#2e7d32' : '#8a7a5a', '800', 'center');
  }
  const weather = WEATHERS[state.weather];
  text(ctx, `${weather.icon} Today: ${weather.label}${weather.water ? ' — rain waters every bed!' : ''}`, 1026, 212, 12.5, '#33506b', '700');
  text(ctx, 'Winter growth is slower. Ripe crops', 1026, 230, 11.5, '#6b5d43', '600');
  text(ctx, 'wither after 3 mornings — pick in time!', 1026, 246, 11.5, '#6b5d43', '600');
  text(ctx, `Year: Day ${state.day} of 28`, 1026, 266, 12, '#33506b', '700');
}

function drawBasket(ctx, state, layout) {
  panel(ctx, 1016, 288, 252, 200);
  text(ctx, 'HARVEST BASKET', 1026, 312, 14, '#2e4a22', '800');
  const season = seasonOf(state.day);
  let y = 336;
  let any = false;
  let shown = 0;
  const stocked = CROPS.filter((c) => (state.harvest[c.id] ?? 0) > 0);
  for (const crop of stocked) {
    if (shown >= 4) break;
    any = true;
    shown++;
    const n = state.harvest[crop.id] ?? 0;
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(1036, y - 4, 6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${crop.name}`, 1050, y, 13, '#2e2a1e', '700');
    text(ctx, `x${n} · ${seasonSalePrice(crop, season)}c each`, 1258, y, 12, '#6b5d43', '600', 'right');
    y += 22;
  }
  if (stocked.length > 4) {
    text(ctx, `…and ${stocked.length - 4} more kinds`, 1026, y, 11.5, '#6b5d43', '600');
  }
  if (!any) {
    text(ctx, 'Empty — pick something ripe!', 1026, 340, 12.5, '#8a7a5a', '600');
  }
  const value = basketValue(state);
  const sb = layout.sellButton;
  ctx.fillStyle = value > 0 ? '#2e7d32' : '#c9bfa4';
  roundRect(ctx, sb.x, sb.y, sb.w, sb.h, 10);
  ctx.fill();
  text(ctx, value > 0 ? `SELL ALL — ${value} coins` : 'SELL ALL', sb.x + sb.w / 2, sb.y + 27, 15, '#ffffff', '800', 'center');
}

function drawFieldNotes(ctx, state) {
  panel(ctx, 1016, 500, 252, 148);
  text(ctx, 'FIELD NOTES', 1026, 524, 14, '#2e4a22', '800');
  const lines = state.log.slice(0, 4);
  let y = 546;
  for (const line of lines) {
    text(ctx, line.length > 42 ? line.slice(0, 40) + '…' : line, 1026, y, 11.5, '#4a4030', '600');
    y += 20;
  }
  if (lines.length === 0) text(ctx, 'The garden waits.', 1026, 546, 11.5, '#4a4030', '600');
  text(ctx, `Planted ${state.stats.planted} · Watered ${state.stats.watered} · Picked ${state.stats.harvested}`, 1026, 632, 11, '#7a6a4d', '600');
}

function drawBottomBar(ctx, state, layout, ui) {
  panel(ctx, 12, 656, 992, 54, 'rgba(255, 253, 245, 0.96)');
  text(ctx, state.message, 28, 690, 14.5, '#3d3423', '600');
  const b = layout.endDayButton;
  ctx.fillStyle = state.over ? '#9a938a' : '#2e7d32';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  text(ctx, state.over ? 'SEASON OVER' : 'END DAY  ⏎  (Space)', b.x + b.w / 2, b.y + 31, 16, '#ffffff', '800', 'center');
}

function drawParticles(ctx, state, dt) {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, f.life);
    text(ctx, f.text, f.x, f.y, 15, f.color, '800', 'center');
  }
  ctx.globalAlpha = 1;
}

function drawEndOverlay(ctx, state, layout) {
  ctx.fillStyle = 'rgba(20, 30, 15, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 390, 190, 500, 300, 'rgba(255, 253, 245, 0.98)');
  const won = state.over === 'won';
  text(ctx, won ? '🌻 HARVEST TRIUMPH!' : '🍂 SEASON COMPLETE', 640, 250, 28, won ? '#2e7d32' : '#7a5a2a', '800', 'center');
  text(ctx, `You earned ${state.earned} coins in 28 days.`, 640, 292, 17, '#3d3423', '700', 'center');
  text(ctx, won
    ? `Goal reached — ${GOAL_COINS} coins! The garden provided.`
    : `The goal was ${GOAL_COINS} coins. Plant seasonal favourites,`,
    640, 320, 14, '#5a4632', '600', 'center');
  if (!won) text(ctx, 'keep beds watered, and sell in the right season.', 640, 342, 14, '#5a4632', '600', 'center');
  text(ctx, `Planted ${state.stats.planted} · Watered ${state.stats.watered} · Picked ${state.stats.harvested} · Sold ${state.stats.sold}`, 640, 382, 13, '#6b5d43', '600', 'center');
  const b = layout.againButton;
  ctx.fillStyle = '#2e7d32';
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  text(ctx, 'PLAY AGAIN', b.x + b.w / 2, b.y + 31, 16, '#ffffff', '800', 'center');
}

/** Draw one frame. `ui` carries the live mouse position and hover state. */
export function drawGame(ctx, state, ui, t) {
  drawSky(ctx, state, t);
  drawTopBar(ctx, state);
  drawSeedShop(ctx, state, ui.layout, ui);
  // Garden ground.
  panel(ctx, 256, 76, 748, 572, 'rgba(122, 158, 86, 0.35)');
  for (let i = 0; i < state.plots.length; i++) {
    drawBed(ctx, state, i, ui.layout.plots[i], ui, t);
  }
  drawCalendar(ctx, state);
  drawBasket(ctx, state, ui.layout);
  drawFieldNotes(ctx, state);
  drawBottomBar(ctx, state, ui.layout, ui);
  drawParticles(ctx, state, 0);
  // The watering can in hand, following the cursor over the beds.
  if (state.tool === 'water' && ui.mouse && ui.mouseInGarden) {
    drawWateringCan(ctx, ui.mouse.x, ui.mouse.y, 1);
    if (ui.watering) drawDroplets(ctx, ui.mouse.x, ui.mouse.y, t, 1);
  }
  if (state.over) drawEndOverlay(ctx, state, ui.layout);
}
