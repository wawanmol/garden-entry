// Calendar: the year's four seasons, seven days each, and the weather that waters
// the garden for free. Water and soil carry between days, so the calendar is the
// game's clock and its strategy board at once.

import { SEASONS } from './crops.js';

export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASON_COUNT; // 28

/** Season index (0..3) of a day number (1..28). */
export function seasonOf(day) {
  return Math.min(SEASON_COUNT - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

/** Day inside its season (1..7). */
export function seasonDayOf(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonInfo(day) {
  return SEASONS[seasonOf(day)];
}

export const WEATHERS = {
  sunny: { label: 'Sunny', icon: '☀', water: 0, growth: 1 },
  rainy: { label: 'Rainy', icon: '☂', water: 45, growth: 1 },
  cloudy: { label: 'Cloudy', icon: '☁', water: 0, growth: 1 },
  snowy: { label: 'Snowy', icon: '❄', water: 20, growth: 0.75 },
};

/**
 * Roll tomorrow's weather. Rain is likelier in spring, snow replaces rain in
 * winter, and a rainy morning waters every plot for free.
 */
export function rollWeather(rng, seasonIndex) {
  const r = rng();
  if (seasonIndex === 3) {
    if (r < 0.3) return 'snowy';
    if (r < 0.45) return 'cloudy';
    return 'sunny';
  }
  if (seasonIndex === 0) {
    if (r < 0.35) return 'rainy';
    if (r < 0.5) return 'cloudy';
    return 'sunny';
  }
  if (r < 0.2) return 'rainy';
  if (r < 0.35) return 'cloudy';
  return 'sunny';
}

/** A tiny deterministic RNG (mulberry32) so staged screenshots are reproducible. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
