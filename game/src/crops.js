// Crops of Four-Season Garden: every plant is an original of this game, with its own
// name, palette, price, schedule and favourite season. A crop's `days` is how many
// watered mornings it needs to ripen; its `season` is the season that rewards it
// (50% faster growth, +50% sale price). Radish and tomato favour no season: they
// are the reliable all-year fillers, the choice the player weighs against waiting
// for a seasonal favourite.

export const SEASONS = [
  { name: 'Spring', short: 'SPR', skyTop: '#bfe6f2', skyBottom: '#e8f6d8', hill: '#7fb069', accent: '#e26d8a', bonus: 'berry' },
  { name: 'Summer', short: 'SUM', skyTop: '#8fd0f2', skyBottom: '#fdf3c0', hill: '#5da24a', accent: '#f2b705', bonus: 'corn' },
  { name: 'Autumn', short: 'AUT', skyTop: '#f2c98a', skyBottom: '#f6e3c2', hill: '#a8763e', accent: '#e8721c', bonus: 'pumpkin' },
  { name: 'Winter', short: 'WIN', skyTop: '#c3d2e0', skyBottom: '#eef3f6', hill: '#8fa3ad', accent: '#7fb3d5', bonus: 'carrot' },
];

/** A crop's water need: a plot below this moisture at dawn does not grow that day. */
export const CROPS = [
  {
    id: 'radish', name: 'Ruby Radish', color: '#e2543e', leaf: '#3f9e4d', dark: '#a93226',
    seedCost: 3, sell: 5, days: 2, waterNeed: 25, season: -1,
    blurb: 'Quick and cheerful. Ready in 2 mornings.',
  },
  {
    id: 'berry', name: 'Dew Berry', color: '#d94f70', leaf: '#4da34d', dark: '#9c2f4b',
    seedCost: 10, sell: 26, days: 5, waterNeed: 35, season: 0,
    blurb: 'Spring favourite. Sweet, slow, worth it.',
  },
  {
    id: 'corn', name: 'Golden Corn', color: '#f2b705', leaf: '#5aa843', dark: '#a67c00',
    seedCost: 8, sell: 20, days: 4, waterNeed: 40, season: 1,
    blurb: 'Summer favourite. Tall stalks, golden ears.',
  },
  {
    id: 'carrot', name: 'Sun Carrot', color: '#ef7d1a', leaf: '#4c9a3f', dark: '#a34d00',
    seedCost: 4, sell: 9, days: 3, waterNeed: 30, season: 3,
    blurb: 'Winter favourite. Frost makes it sweeter.',
  },
  {
    id: 'pumpkin', name: 'Harvest Pumpkin', color: '#e8721c', leaf: '#3d8b37', dark: '#96450a',
    seedCost: 12, sell: 36, days: 6, waterNeed: 45, season: 2,
    blurb: 'Autumn favourite. Six mornings to a giant.',
  },
  {
    id: 'tomato', name: 'Ember Tomato', color: '#d92b1f', leaf: '#2f7d32', dark: '#8f130c',
    seedCost: 6, sell: 15, days: 4, waterNeed: 35, season: -1,
    blurb: 'Steady all year. Heavy clusters.',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? null;
}

/** Growth speed multiplier for a crop in a season: 1.5 in its favourite season. */
export function seasonGrowthFactor(crop, seasonIndex) {
  return crop.season === seasonIndex ? 1.5 : 1;
}

/** Sale price of one harvested crop in a season: +50% in its favourite season. */
export function seasonSalePrice(crop, seasonIndex) {
  return crop.season === seasonIndex ? Math.ceil(crop.sell * 1.5) : crop.sell;
}

/** The four visible growth stages: sprout, young, bushy, ripe. */
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Ripe'];
