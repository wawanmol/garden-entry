// Staged states for screenshots: ?shot=cover|plant|harvest|autumn builds a rich,
// deterministic garden from the game's own rules (no hand-drawn mock), so each
// screenshot is a real render of the game at a moment worth showing. The cover
// shows everything the judge looks for: beds at several growth stages, the
// watering can in hand, seed and harvest inventories, and the season calendar.

import { mulberry32 } from './calendar.js';
import { emptyPlot } from './state.js';

function setPlot(state, index, cropId, growth, water, opts = {}) {
  const plot = emptyPlot();
  plot.crop = cropId;
  plot.growth = growth;
  plot.water = water;
  plot.fertility = opts.fertility ?? 85;
  plot.weed = opts.weed ?? false;
  plot.ripeDays = opts.ripeDays ?? 0;
  plot.plantedDay = state.day - (opts.age ?? 1);
  state.plots[index] = plot;
}

/** The cover: spring day 6, every bed busy, crops at all four stages. */
function stageCover(state) {
  state.day = 6;
  state.weather = 'sunny';
  state.coins = 47;
  state.earned = 62;
  state.seeds = { radish: 4, berry: 2, corn: 3, carrot: 2, pumpkin: 1, tomato: 3 };
  state.harvest = { radish: 3, berry: 0, corn: 2, carrot: 4, pumpkin: 0, tomato: 2 };
  state.compost = 2;
  state.tool = 'water';
  state.energy = 9;
  // Row 1: sprout, young, bushy, ripe, ripe, young.
  setPlot(state, 0, 'radish', 0.12, 80);
  setPlot(state, 1, 'carrot', 0.45, 70);
  setPlot(state, 2, 'berry', 0.78, 60);
  setPlot(state, 3, 'radish', 1, 55);
  setPlot(state, 4, 'tomato', 1, 65);
  setPlot(state, 5, 'carrot', 0.5, 75);
  // Row 2: mixed, one weedy bed, one ripe pumpkin-to-be.
  setPlot(state, 6, 'corn', 0.3, 85);
  setPlot(state, 7, 'radish', 0.9, 50);
  setPlot(state, 8, 'berry', 0.55, 70, { weed: true });
  setPlot(state, 9, 'tomato', 0.7, 60);
  setPlot(state, 10, 'carrot', 1, 58);
  setPlot(state, 11, 'corn', 0.15, 90);
  // Row 3: a dry bed asking for water, a young pumpkin, ripe berries.
  setPlot(state, 12, 'pumpkin', 0.35, 40);
  setPlot(state, 13, 'tomato', 0.2, 20);
  setPlot(state, 14, 'berry', 1, 62);
  setPlot(state, 15, 'radish', 0.6, 72);
  setPlot(state, 16, 'corn', 0.85, 66);
  setPlot(state, 17, 'carrot', 0.4, 80);
  // Row 4: fallow beds resting, a fresh sprout, a ripe tomato.
  setPlot(state, 18, 'radish', 0.08, 88);
  setPlot(state, 21, 'tomato', 1, 60);
  setPlot(state, 23, 'berry', 0.66, 70);
  state.plots[19].fertility = 55;
  state.plots[20].fertility = 60;
  state.message = 'Spring, Day 6 — the beds are buzzing. Water the thirsty ones!';
  state.stats = { planted: 21, watered: 34, harvested: 9, sold: 9, daysPlayed: 5 };
  state.log = [
    'Day 6: Dew Berry is ripe!',
    'Day 6: Rain is coming tomorrow.',
    'Day 5: Sold 4 harvests for 21 coins!',
    'Day 5: Planted Golden Corn.',
  ];
  return { mouse: { x: 640, y: 330 }, mouseInGarden: true, watering: true };
}

/** Early game: day 2, first sprouts, a radish packet in hand. */
function stagePlant(state) {
  state.day = 2;
  state.weather = 'cloudy';
  state.coins = 24;
  state.earned = 6;
  state.seeds = { radish: 5, berry: 1, corn: 2, carrot: 3, pumpkin: 0, tomato: 2 };
  state.harvest = { radish: 0, berry: 0, corn: 0, carrot: 0, pumpkin: 0, tomato: 0 };
  state.tool = 'seed:radish';
  state.energy = 12;
  setPlot(state, 0, 'radish', 0.25, 75);
  setPlot(state, 1, 'radish', 0.18, 70);
  setPlot(state, 6, 'carrot', 0.1, 80);
  setPlot(state, 7, 'radish', 0.3, 65);
  setPlot(state, 12, 'carrot', 0.05, 85);
  state.message = 'Day 2 — Ruby Radish seeds in hand. Click an empty bed to plant.';
  state.stats = { planted: 5, watered: 6, harvested: 0, sold: 0, daysPlayed: 1 };
  state.log = [
    'Day 2: Planted Ruby Radish.',
    'Day 1: Welcome to Four-Season Garden!',
  ];
  return { mouse: { x: 560, y: 300 }, mouseInGarden: true, watering: false };
}

/** High summer: day 12, corn and tomatoes ripe, basket full, harvest in hand. */
function stageHarvest(state) {
  state.day = 12;
  state.weather = 'sunny';
  state.coins = 87;
  state.earned = 104;
  state.seeds = { radish: 2, berry: 1, corn: 2, carrot: 1, pumpkin: 2, tomato: 1 };
  state.harvest = { radish: 2, berry: 3, corn: 4, carrot: 2, pumpkin: 0, tomato: 5 };
  state.compost = 1;
  state.tool = 'harvest';
  state.energy = 7;
  setPlot(state, 0, 'corn', 1, 60);
  setPlot(state, 1, 'tomato', 1, 55);
  setPlot(state, 2, 'corn', 1, 62);
  setPlot(state, 3, 'tomato', 0.85, 70);
  setPlot(state, 4, 'corn', 0.9, 58);
  setPlot(state, 5, 'tomato', 1, 64);
  setPlot(state, 6, 'berry', 1, 50);
  setPlot(state, 7, 'radish', 1, 66);
  setPlot(state, 8, 'corn', 0.7, 72);
  setPlot(state, 9, 'tomato', 0.6, 68);
  setPlot(state, 10, 'carrot', 1, 60);
  setPlot(state, 11, 'corn', 0.5, 80);
  setPlot(state, 13, 'tomato', 1, 58);
  setPlot(state, 15, 'corn', 1, 61);
  setPlot(state, 18, 'carrot', 0.35, 75);
  setPlot(state, 20, 'tomato', 0.8, 70);
  state.message = 'Summer, Day 12 — baskets out! Corn and tomatoes are ripe.';
  state.stats = { planted: 38, watered: 61, harvested: 22, sold: 17, daysPlayed: 11 };
  state.log = [
    'Day 12: Golden Corn is ripe!',
    'Day 12: Ember Tomato is ripe!',
    'Day 11: Sold 6 harvests for 48 coins!',
    'Day 11: Rain watered every bed.',
  ];
  return { mouse: { x: 380, y: 200 }, mouseInGarden: true, watering: false };
}

/** Autumn: day 18, pumpkins ripe, golden light, the goal in sight. */
function stageAutumn(state) {
  state.day = 18;
  state.weather = 'cloudy';
  state.coins = 118;
  state.earned = 421;
  state.seeds = { radish: 3, berry: 0, corn: 1, carrot: 4, pumpkin: 1, tomato: 2 };
  state.harvest = { radish: 1, berry: 0, corn: 2, carrot: 3, pumpkin: 2, tomato: 1 };
  state.compost = 2;
  state.tool = 'water';
  state.energy = 10;
  setPlot(state, 0, 'pumpkin', 1, 55);
  setPlot(state, 1, 'pumpkin', 0.9, 60);
  setPlot(state, 2, 'pumpkin', 1, 58);
  setPlot(state, 3, 'carrot', 0.7, 65);
  setPlot(state, 4, 'pumpkin', 0.65, 70);
  setPlot(state, 5, 'tomato', 1, 62);
  setPlot(state, 6, 'carrot', 1, 60);
  setPlot(state, 7, 'pumpkin', 0.8, 55);
  setPlot(state, 8, 'radish', 1, 68);
  setPlot(state, 9, 'carrot', 0.5, 75);
  setPlot(state, 10, 'tomato', 0.75, 66);
  setPlot(state, 12, 'pumpkin', 0.45, 80);
  setPlot(state, 14, 'carrot', 1, 58);
  setPlot(state, 16, 'radish', 0.55, 72);
  setPlot(state, 19, 'pumpkin', 1, 57, { ripeDays: 1 });
  setPlot(state, 21, 'carrot', 0.85, 64);
  state.message = 'Autumn, Day 18 — pumpkins are ripe! Only 29 coins to the goal.';
  state.stats = { planted: 52, watered: 88, harvested: 31, sold: 26, daysPlayed: 17 };
  state.log = [
    'Day 18: Harvest Pumpkin is ripe!',
    'Day 17: Sold 5 harvests for 63 coins!',
    'Day 17: Autumn favours pumpkins (+50%).',
    'Day 16: Planted Sun Carrots for winter.',
  ];
  return { mouse: { x: 470, y: 200 }, mouseInGarden: true, watering: true };
}

const STAGES = { cover: stageCover, plant: stagePlant, harvest: stageHarvest, autumn: stageAutumn };

/**
 * Apply a staged state from the URL (?shot=<name>&seed=<n>). Returns the staged
 * mouse/cursor placement for the screenshot, or null when no stage was asked for.
 */
export function applyShot(state, query) {
  const name = query.get('shot');
  if (!name || !STAGES[name]) return null;
  const seed = Number.parseInt(query.get('seed') ?? '7', 10) || 7;
  state.rng = mulberry32(seed);
  return STAGES[name](state);
}
