// Sounds, all synthesised with the Web Audio API — no audio files, no network.
// Each garden action has its own little voice: a pop for planting, a splash for
// watering, a chime for harvest, a ding for coins.

let audioCtx = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function ctx() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0, slideTo = null) {
  const ac = ctx();
  if (!ac || muted) return;
  try {
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch {
    // Sound is garnish: a failed note never breaks the game.
  }
}

function noiseBurst(dur, vol = 0.08, freq = 1200) {
  const ac = ctx();
  if (!ac || muted) return;
  try {
    const t0 = ac.currentTime;
    const len = Math.floor(ac.sampleRate * dur);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const gain = ac.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(t0);
  } catch {
    // Sound is garnish.
  }
}

export const sfx = {
  plant() { tone(420, 0.09, 'triangle', 0.14, 0, 640); tone(640, 0.08, 'sine', 0.08, 0.05); },
  water() { noiseBurst(0.28, 0.1, 900); tone(300, 0.2, 'sine', 0.05, 0, 180); },
  harvest() { tone(523, 0.1, 'sine', 0.12); tone(659, 0.1, 'sine', 0.12, 0.08); tone(784, 0.16, 'sine', 0.12, 0.16); },
  coin() { tone(988, 0.08, 'square', 0.05); tone(1319, 0.14, 'square', 0.05, 0.07); },
  error() { tone(160, 0.16, 'sawtooth', 0.06, 0, 110); },
  shovel() { noiseBurst(0.12, 0.09, 500); },
  endDay() { tone(392, 0.14, 'sine', 0.1); tone(523, 0.2, 'sine', 0.1, 0.12); },
  click() { tone(700, 0.05, 'sine', 0.06); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'sine', 0.12, i * 0.12)); },
};
