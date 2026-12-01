// Garden rules: planting, watering, growing overnight, harvesting, weeds and
// withering. Water and soil carry between days, so a plant's fate is decided by
// what the player did yesterday as much as by today.

import { cropById, seasonGrowthFactor } from './crops.js';
import { TOTAL_DAYS, seasonOf, rollWeather, WEATHERS } from './calendar.js';
import { GOAL_COINS, WATER_PER_CAN, ENERGY_MAX, emptyPlot, say } from './state.js';

export function plotAt(state, index) {
  return state.plots[index] ?? null;
}

/** One action's energy, or a refusal message when the day's energy is spent. */
export function spendEnergy(state) {
  if (state.energy <= 0) return 'Out of energy — end the day to rest and refill.';
  state.energy--;
  return null;
}

/** Growth stage 0..3 of a planted plot (3 = ripe and ready to pick). */
export function plotStage(plot) {
  if (!plot.crop) return -1;
  if (plot.growth >= 1) return 3;
  if (plot.growth >= 0.62) return 2;
  if (plot.growth >= 0.28) return 1;
  return 0;
}

export function isRipe(plot) {
  return plot.crop !== null && plot.growth >= 1;
}

export function isWithered(plot) {
  return plot.crop !== null && plot.ripeDays >= 3;
}

/** Plant one seed of a crop in an empty plot. Returns a message for the HUD. */
export function plantSeed(state, index, cropId) {
  const plot = plotAt(state, index);
  const crop = cropById(cropId);
  if (!plot || !crop) return 'Nothing to plant there.';
  if (plot.crop) return 'That bed is already planted.';
  if (plot.weed) return 'Clear the weeds with the shovel first.';
  if ((state.seeds[cropId] ?? 0) <= 0) return `No ${crop.name} seeds left — buy more in the shop.`;
  const tired = spendEnergy(state);
  if (tired) return tired;
  state.seeds[cropId]--;
  plot.crop = cropId;
  plot.growth = 0;
  plot.ripeDays = 0;
  plot.plantedDay = state.day;
  state.stats.planted++;
  say(state, `Planted ${crop.name}. Keep its soil damp and it ripens in ${crop.days} mornings.`);
  return null;
}

/** Tip the watering can on a plot: +55 moisture, capped at 100. */
export function waterPlot(state, index) {
  const plot = plotAt(state, index);
  if (!plot) return 'No bed there.';
  if (!plot.crop) return 'Watering bare soil — plant a seed first.';
  if (plot.water >= 100) return 'That soil is soaked already.';
  const tired = spendEnergy(state);
  if (tired) return tired;
  plot.water = Math.min(100, plot.water + WATER_PER_CAN);
  state.stats.watered++;
  say(state, 'Splish! The soil drinks it in.');
  return null;
}

/** Pick a ripe crop into the harvest basket. */
export function harvestPlot(state, index) {
  const plot = plotAt(state, index);
  if (!plot) return 'No bed there.';
  if (!plot.crop) return 'Nothing grows here yet.';
  if (isWithered(plot)) return 'It withered — clear it with the shovel.';
  if (!isRipe(plot)) {
    const crop = cropById(plot.crop);
    const left = Math.max(1, Math.ceil((1 - plot.growth) * crop.days));
    return `${crop.name} needs about ${left} more watered morning${left > 1 ? 's' : ''}.`;
  }
  const tired = spendEnergy(state);
  if (tired) return tired;
  const crop = cropById(plot.crop);
  state.harvest[plot.crop] = (state.harvest[plot.crop] ?? 0) + 1;
  state.stats.harvested++;
  plot.fertility = Math.max(0, plot.fertility - 25);
  const spent = plot;
  state.plots[index] = emptyPlot();
  state.plots[index].water = spent.water;
  state.plots[index].fertility = spent.fertility;
  say(state, `Harvested a ${crop.name}! Sell it from the basket, or keep picking.`);
  return null;
}

/** Clear weeds, a withered plant, or an unwanted crop with the shovel. */
export function clearPlot(state, index) {
  const plot = plotAt(state, index);
  if (!plot) return 'No bed there.';
  if (!plot.weed && !plot.crop) return 'Nothing to clear here.';
  const tired = spendEnergy(state);
  if (tired) return tired;
  if (plot.weed) {
    plot.weed = false;
    say(state, 'Weeds cleared. The bed breathes again.');
    return null;
  }
  if (isWithered(plot)) {
    const crop = cropById(plot.crop);
    state.plots[index] = emptyPlot();
    say(state, `Cleared the withered ${crop.name}. Fresh soil, fresh start.`);
    return null;
  }
  if (plot.crop) {
    const crop = cropById(plot.crop);
    state.plots[index] = emptyPlot();
    say(state, `Pulled up the ${crop.name}. The bed is empty again.`);
    return null;
  }
  return 'Nothing to clear here.';
}

/** Spread compost on a plot: +50 fertility. */
export function compostPlot(state, index) {
  const plot = plotAt(state, index);
  if (!plot) return 'No bed there.';
  if (state.compost <= 0) return 'No compost left — buy a bag in the shop.';
  if (plot.fertility >= 100) return 'This soil is already rich.';
  const tired = spendEnergy(state);
  if (tired) return tired;
  state.compost--;
  plot.fertility = Math.min(100, plot.fertility + 50);
  say(state, 'Compost worked in. The soil smells rich and dark.');
  return null;
}

/**
 * End the day: every planted plot grows if its soil was damp enough, moisture
 * evaporates, fallow soil recovers, weeds may sprout, ripe crops age toward
 * withering, and the next day's weather is rolled. Returns the overnight events.
 */
export function endDay(state) {
  if (state.over) return [];
  const season = seasonOf(state.day);
  const events = [];
  const weather = WEATHERS[state.weather];
  for (const plot of state.plots) {
    if (plot.crop) {
      // Rain and snow water every bed for free before dawn.
      plot.water = Math.min(100, plot.water + weather.water);
      const crop = cropById(plot.crop);
      const dampEnough = plot.water >= crop.waterNeed;
      if (isRipe(plot)) {
        plot.ripeDays++;
        if (plot.ripeDays >= 3) events.push(`${crop.name} withered — pick ripe crops in time!`);
      } else if (dampEnough) {
        const winterSlow = season === 3 ? 0.75 : 1;
        const weedSlow = plot.weed ? 0.5 : 1;
        const fertile = 0.6 + (plot.fertility / 100) * 0.4;
        const step = (seasonGrowthFactor(crop, season) * winterSlow * weedSlow * fertile) / crop.days;
        plot.growth = Math.min(1, plot.growth + step);
        if (plot.growth >= 1) events.push(`${crop.name} is ripe!`);
      } else {
        events.push(`${crop.name} stayed thirsty — no growth last night.`);
      }
      plot.water = Math.max(0, plot.water - 30);
    } else {
      // Fallow soil drinks the rain and slowly recovers its fertility.
      plot.water = Math.min(100, plot.water + weather.water);
      plot.water = Math.max(0, plot.water - 15);
      plot.fertility = Math.min(100, plot.fertility + 5);
    }
    // Weeds love a damp, untended bed.
    if (!plot.weed && state.rng() < 0.12) {
      plot.weed = true;
      events.push('Weeds sprouted in a bed — shovel them out.');
    }
  }
  state.stats.daysPlayed++;
  state.energy = ENERGY_MAX; // a new morning, a fresh pair of hands
  state.day++;
  if (state.day > TOTAL_DAYS) {
    state.over = state.earned >= GOAL_COINS ? 'won' : 'done';
    say(state, state.over === 'won'
      ? `Season complete — ${state.earned} coins earned. The garden provided!`
      : `Season complete — ${state.earned} of ${GOAL_COINS} coins. The garden keeps its lessons.`);
    return events;
  }
  const newSeason = seasonOf(state.day);
  state.weather = rollWeather(state.rng, newSeason);
  const seasonName = ['Spring', 'Summer', 'Autumn', 'Winter'][newSeason];
  say(state, `Day ${state.day} — ${seasonName}, ${WEATHERS[state.weather].label.toLowerCase()}. ${events[0] ?? 'The garden waits.'}`);
  return events;
}

/** How much of the plot's growth bar is filled (0..1). */
export function growthFraction(plot) {
  return plot.crop ? Math.min(1, plot.growth) : 0;
}
