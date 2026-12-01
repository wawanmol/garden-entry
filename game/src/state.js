// Game state: one plain object the whole game reads and writes. Nothing is kept
// in browser storage: the game is a fresh 28-day season every load, and the
// staged screenshot states are built on top of this same shape.

import { CROPS } from './crops.js';
import { TOTAL_DAYS, rollWeather, seasonOf } from './calendar.js';

export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const PLOT_COUNT = GRID_COLS * GRID_ROWS;
export const GOAL_COINS = 450;
export const START_COINS = 30;
export const COMPOST_COST = 6;
export const WATER_PER_CAN = 55;
export const ENERGY_MAX = 14; // actions a day: planting, watering, picking, clearing each cost 1

/** An empty plot: damp soil, full fertility, nothing planted. */
export function emptyPlot() {
  return {
    crop: null, // crop id or null
    growth: 0, // 0..1 toward ripe (1 = ripe)
    water: 45, // soil moisture 0..100, carries between days
    fertility: 100, // 0..100, spent by harvests, regained by fallow days and compost
    weed: false,
    ripeDays: 0, // mornings spent ripe and unharvested (withers at 3)
    plantedDay: 0,
  };
}

export function createGameState(seed = 20261201) {
  let s = seed >>> 0;
  const rng = () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const state = {
    coins: START_COINS,
    earned: 0, // coins earned from sales (the goal counts this)
    day: 1,
    energy: ENERGY_MAX, // refilled every morning; every garden action costs 1
    weather: 'sunny',
    plots: Array.from({ length: PLOT_COUNT }, () => emptyPlot()),
    seeds: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    harvest: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    compost: 1,
    tool: 'water', // 'water' | 'harvest' | 'shovel' | 'compost' | 'seed:<id>'
    hoverPlot: -1,
    message: 'Welcome to Four-Season Garden! Buy seeds, plant them, keep them watered.',
    log: [],
    particles: [],
    floaters: [],
    stats: { planted: 0, watered: 0, harvested: 0, sold: 0, daysPlayed: 0 },
    over: null, // null | 'won' | 'done'
    rng,
    // A starter gift so the first morning is playable at once.
    _seeded: false,
  };
  state.seeds.radish = 3;
  state.seeds.carrot = 2;
  state._seeded = true;
  return state;
}

/** Roll the weather for the state's current day (used once at load). */
export function rollTodayWeather(state) {
  state.weather = rollWeather(state.rng, seasonOf(state.day));
}

/** Push a line to the message log (newest first, capped). */
export function say(state, text) {
  state.message = text;
  state.log.unshift(`Day ${state.day}: ${text}`);
  if (state.log.length > 6) state.log.length = 6;
}

/** Floating "+5c" style feedback that rises off a plot or a panel. */
export function floatText(state, x, y, text, color = '#2e7d32') {
  state.floaters.push({ x, y, text, color, life: 1 });
}

/** A burst of droplets / leaves / sparkles at a canvas point. */
export function burst(state, x, y, color, n = 10) {
  for (let i = 0; i < n; i++) {
    const a = state.rng() * Math.PI * 2;
    const sp = 30 + state.rng() * 70;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      life: 0.6 + state.rng() * 0.4, max: 1, color, size: 2 + state.rng() * 3,
    });
  }
}

export { TOTAL_DAYS };
