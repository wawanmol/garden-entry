// Bootstrap: build the state, wire input, run the frame loop. The canvas is a
// fixed 1280x720 stage scaled to the window, so the game looks the same on any
// desktop screen and every screenshot matches what the player sees.

import { createGameState, rollTodayWeather } from './state.js';
import { computeLayout, drawGame, VIEW_W, VIEW_H } from './render.js';
import { attachInput } from './input.js';
import { endDay } from './garden.js';
import { applyShot } from './shots.js';
import { sfx } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const query = new URLSearchParams(window.location.search);

const state = createGameState(20261201);
rollTodayWeather(state);

const ui = {
  layout: computeLayout(),
  mouse: null,
  mouseInGarden: false,
  hoverPlot: -1,
  watering: false,
};

// A staged screenshot state (?shot=cover|plant|harvest|autumn) is a real game
// state built from the game's own rules; it also parks the cursor for the shot.
const stagedMouse = applyShot(state, query);
if (stagedMouse) {
  ui.mouse = stagedMouse.mouse;
  ui.mouseInGarden = stagedMouse.mouseInGarden;
  ui.watering = stagedMouse.watering;
  ui.hoverPlot = 9;
}

function onEndDay() {
  if (state.over) return;
  const events = endDay(state);
  sfx.endDay();
  if (state.over === 'won') sfx.win();
  void events;
}

attachInput(canvas, state, ui, onEndDay);

/** Advance particles and floating texts by dt seconds. */
function tickFx(dt) {
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 160 * dt;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const f of state.floaters) {
    f.y -= 34 * dt;
    f.life -= dt * 0.9;
  }
  state.floaters = state.floaters.filter((f) => f.life > 0);
}

let last = performance.now();
let lastStatus = '';
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  tickFx(dt);
  drawGame(ctx, state, ui, now);
  // Keep the screen-reader status line in step with the message bar.
  if (state.message !== lastStatus) {
    lastStatus = state.message;
    statusEl.textContent = state.message;
  }
  requestAnimationFrame(frame);
}

// Expose the live game for play-testing and debugging from the console.
window.__garden = { state, ui, endDay: () => onEndDay() };

requestAnimationFrame(frame);
