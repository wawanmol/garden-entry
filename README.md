# Four-Season Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/wawanmol/garden-entry/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/wawanmol/garden-entry/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete, original gardening game for the make.fun bounty
`best-gardening-game-20261201-2200`. Static files only — no build step, no
network requests — served from `game/` and played in a desktop browser.

## How to play

Buy seeds in the shop, plant them in the beds, keep the soil damp with the
watering can, pick crops when they are ripe, and sell the harvest before the
28-day year ends. Earn **450 coins** to win.

- **Six crops, six schedules:** Ruby Radish (2 mornings), Sun Carrot (3),
  Golden Corn (4), Ember Tomato (4), Dew Berry (5), Harvest Pumpkin (6).
- **Seasons matter:** each season favours one crop (+50% growth, +50% sale
  price). Plant now for steady coins, or wait for the season's favourite.
- **Water and soil carry between days:** a bed watered yesterday still grows
  tomorrow; harvests spend fertility, fallow beds recover it, compost feeds it.
- **Weeds and withering:** weeds slow growth until shovelled; ripe crops
  wither after 3 mornings unpicked. Rain waters every bed for free.
- **Energy:** every garden action costs 1 energy; you get 14 fresh energy each
  morning. Choose which beds to water, plant, or pick — you cannot do it all.
- **Keys:** `1–6` pick a seed, `W` water, `H` pick, `X` shovel, `C` compost,
  `Space` ends the day, `M` mutes the (synthesised) sounds.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Screenshots

`?shot=cover|plant|harvest|autumn` stages a deterministic garden state for
screenshots — the same game code, the same rules, a moment worth showing.

## Files

- `game/src/crops.js` — crop data, seasons, prices
- `game/src/calendar.js` — seasons, days, weather
- `game/src/state.js` — the game state
- `game/src/garden.js` — planting, watering, growing, harvest rules
- `game/src/economy.js` — shop and selling
- `game/src/plants.js` — all plant art, drawn from code
- `game/src/render.js` — the whole screen: shop, beds, calendar, basket
- `game/src/input.js` — mouse and keyboard
- `game/src/sound.js` — synthesised Web Audio sounds
- `game/src/shots.js` — staged states for screenshots
- `game/src/main.js` — bootstrap and frame loop
