// Input: mouse and keyboard. Clicking a bed applies the tool in hand; clicking
// the shop picks a seed or a tool; Space ends the day. Every action answers at
// once — a sound, a particle burst and a message — so the game feels alive.

import { plantSeed, waterPlot, harvestPlot, clearPlot, compostPlot, endDay } from './garden.js';
import { buySeed, buyCompost, sellAll } from './economy.js';
import { cropById } from './crops.js';
import { say, floatText, burst } from './state.js';
import { sfx, toggleMute } from './sound.js';

function inside(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function plotCenter(layout, index) {
  const r = layout.plots[index];
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

/** Apply the current tool to a bed. Returns true when the action landed. */
export function applyToolToPlot(state, index, layout) {
  const tool = state.tool;
  const center = plotCenter(layout, index);
  let err = null;
  if (tool.startsWith('seed:')) {
    err = plantSeed(state, index, tool.slice(5));
    if (!err) {
      sfx.plant();
      burst(state, center.x, center.y - 10, '#7ed957', 8);
    }
  } else if (tool === 'water') {
    err = waterPlot(state, index);
    if (!err) {
      sfx.water();
      burst(state, center.x, center.y - 20, '#5aa9e6', 12);
    }
  } else if (tool === 'harvest') {
    err = harvestPlot(state, index);
    if (!err) {
      sfx.harvest();
      const plot = state.plots[index];
      floatText(state, center.x, center.y - 30, '+1 🧺');
      burst(state, center.x, center.y - 10, '#ffd94d', 10);
    }
  } else if (tool === 'shovel') {
    err = clearPlot(state, index);
    if (!err) {
      sfx.shovel();
      burst(state, center.x, center.y - 10, '#a08a68', 8);
    }
  } else if (tool === 'compost') {
    err = compostPlot(state, index);
    if (!err) {
      sfx.plant();
      burst(state, center.x, center.y - 10, '#6b8e23', 10);
    }
  }
  if (err) {
    say(state, err);
    sfx.error();
    return false;
  }
  return true;
}

/** Wire mouse + keyboard onto the canvas. `ui` is the shared live-ui object. */
export function attachInput(canvas, state, ui, onEndDay) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = 1280 / rect.width;
    const scaleY = 720 / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    const p = toGame(event);
    ui.mouse = p;
    ui.mouseInGarden = false;
    ui.hoverPlot = -1;
    for (let i = 0; i < ui.layout.plots.length; i++) {
      if (inside(p.x, p.y, ui.layout.plots[i])) {
        ui.hoverPlot = i;
        ui.mouseInGarden = true;
        break;
      }
    }
  });

  canvas.addEventListener('mouseleave', () => {
    ui.mouse = null;
    ui.hoverPlot = -1;
    ui.mouseInGarden = false;
  });

  canvas.addEventListener('mousedown', (event) => {
    if (event.button !== 0) return;
    const p = toGame(event);
    ui.mouse = p;
    handleClick(state, ui, p, onEndDay);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ') {
      event.preventDefault();
      onEndDay();
      return;
    }
    if (key === 'w') { state.tool = 'water'; sfx.click(); say(state, 'Watering can in hand. Click a bed to water it.'); return; }
    if (key === 'h') { state.tool = 'harvest'; sfx.click(); say(state, 'Basket in hand. Click a ripe crop to pick it.'); return; }
    if (key === 'x') { state.tool = 'shovel'; sfx.click(); say(state, 'Shovel in hand. Click weeds, withered plants, or a bed to clear.'); return; }
    if (key === 'c') { state.tool = 'compost'; sfx.click(); say(state, 'Compost in hand. Click a bed to feed its soil.'); return; }
    if (key === 'escape') { state.tool = 'water'; return; }
    if (key === 'm') { const m = toggleMute(); say(state, m ? 'Sound off.' : 'Sound on.'); return; }
    const num = Number.parseInt(key, 10);
    if (num >= 1 && num <= 6) {
      const crop = cropById(['radish', 'berry', 'corn', 'carrot', 'pumpkin', 'tomato'][num - 1]);
      if (crop) {
        state.tool = `seed:${crop.id}`;
        sfx.click();
        say(state, `${crop.name} seeds in hand — click an empty bed to plant.`);
      }
    }
  });
}

function handleClick(state, ui, p, onEndDay) {
  const layout = ui.layout;
  if (state.over) {
    if (inside(p.x, p.y, layout.againButton)) window.location.reload();
    return;
  }
  if (inside(p.x, p.y, layout.muteButton)) {
    const m = toggleMute();
    say(state, m ? 'Sound off.' : 'Sound on.');
    return;
  }
  // Seed shop rows: buy (and select) the seed.
  for (const row of layout.seedRows) {
    if (inside(p.x, p.y, row)) {
      const err = buySeed(state, row.id);
      if (err) { say(state, err); sfx.error(); } else sfx.coin();
      return;
    }
  }
  // Tool buttons. The compost tool buys a bag first when none is held.
  for (const b of layout.toolButtons) {
    if (inside(p.x, p.y, b)) {
      if (b.tool === 'compost' && state.compost <= 0) {
        const err = buyCompost(state);
        if (err) { say(state, err); sfx.error(); return; }
        sfx.coin();
      }
      state.tool = b.tool;
      sfx.click();
      say(state, b.tool === 'water' ? 'Watering can in hand.' : b.tool === 'harvest' ? 'Basket in hand — click a ripe crop.' : b.tool === 'shovel' ? 'Shovel in hand.' : 'Compost in hand — click a bed to feed its soil.');
      return;
    }
  }
  if (inside(p.x, p.y, layout.sellButton)) {
    const before = state.coins;
    const err = sellAll(state);
    if (err) { say(state, err); sfx.error(); } else {
      sfx.coin();
      floatText(state, layout.sellButton.x + layout.sellButton.w / 2, layout.sellButton.y - 10, `+${state.coins - before}c`, '#8a6d00');
    }
    return;
  }
  if (inside(p.x, p.y, layout.endDayButton)) {
    onEndDay();
    return;
  }
  // Beds.
  for (let i = 0; i < layout.plots.length; i++) {
    if (inside(p.x, p.y, layout.plots[i])) {
      if (state.tool === 'water') ui.watering = true;
      applyToolToPlot(state, i, layout);
      if (state.tool === 'water') setTimeout(() => { ui.watering = false; }, 350);
      return;
    }
  }
}
