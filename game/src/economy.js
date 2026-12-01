// The market stall: buying seeds and compost, selling the harvest basket.
// Prices follow the season: a crop sells for +50% in its favourite season, so
// the player chooses between selling now and waiting for the season to turn.

import { cropById, seasonSalePrice, CROPS } from './crops.js';
import { seasonOf } from './calendar.js';
import { COMPOST_COST, GOAL_COINS, say } from './state.js';

/** Buy one packet of a crop's seeds. */
export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return 'No such seed.';
  if (state.coins < crop.seedCost) return `Need ${crop.seedCost} coins for ${crop.name} seeds — sell some harvest first.`;
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  state.tool = `seed:${cropId}`;
  say(state, `Bought ${crop.name} seeds (${crop.seedCost}c). Click a bed to plant.`);
  return null;
}

/** Buy one bag of compost. */
export function buyCompost(state) {
  if (state.coins < COMPOST_COST) return `Compost costs ${COMPOST_COST} coins.`;
  state.coins -= COMPOST_COST;
  state.compost++;
  say(state, 'Bought a bag of compost. Click a bed to spread it.');
  return null;
}

/** Value of everything currently in the harvest basket, at today's prices. */
export function basketValue(state) {
  const season = seasonOf(state.day);
  let total = 0;
  for (const crop of CROPS) {
    total += (state.harvest[crop.id] ?? 0) * seasonSalePrice(crop, season);
  }
  return total;
}

/** How many items sit in the harvest basket. */
export function basketCount(state) {
  return CROPS.reduce((n, c) => n + (state.harvest[c.id] ?? 0), 0);
}

/** Sell the whole basket at today's prices. */
export function sellAll(state) {
  const value = basketValue(state);
  if (value <= 0) return 'The basket is empty — harvest something ripe first.';
  const count = basketCount(state);
  for (const crop of CROPS) state.harvest[crop.id] = 0;
  state.coins += value;
  state.earned += value;
  state.stats.sold += count;
  say(state, `Sold ${count} harvest${count > 1 ? 's' : ''} for ${value} coins! Total earned: ${state.earned} of ${GOAL_COINS}.`);
  return null;
}
