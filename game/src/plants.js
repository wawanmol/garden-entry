// Plant art, drawn from code: every crop is recognisable at every stage, and no
// two crops share a silhouette. Stages: 0 sprout, 1 young, 2 bushy, 3 ripe.
// (x, y) is the soil line under the plant; `s` scales the whole drawing.

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color, width = 0.42) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len * width, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, y, h, color, w = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 3, y - h * 0.6, x, y - h);
  ctx.stroke();
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawSprout(ctx, crop, x, y, s) {
  stem(ctx, x, y, 10 * s, crop.leaf, 2);
  leaf(ctx, x, y - 8 * s, 12 * s, -0.7, crop.leaf);
  leaf(ctx, x, y - 8 * s, 12 * s, -2.4, crop.leaf);
}

function drawYoung(ctx, crop, x, y, s) {
  stem(ctx, x, y, 20 * s, crop.leaf, 3);
  leaf(ctx, x, y - 12 * s, 16 * s, -0.6, crop.leaf);
  leaf(ctx, x, y - 12 * s, 16 * s, -2.5, crop.leaf);
  leaf(ctx, x, y - 18 * s, 13 * s, -1.4, crop.leaf);
  leaf(ctx, x, y - 6 * s, 14 * s, 0.4, crop.leaf);
}

function drawBushy(ctx, crop, x, y, s) {
  stem(ctx, x, y, 30 * s, crop.leaf, 3.5);
  leaf(ctx, x, y - 16 * s, 20 * s, -0.5, crop.leaf);
  leaf(ctx, x, y - 16 * s, 20 * s, -2.6, crop.leaf);
  leaf(ctx, x, y - 26 * s, 17 * s, -1.2, crop.leaf);
  leaf(ctx, x, y - 26 * s, 17 * s, -1.9, crop.leaf);
  leaf(ctx, x, y - 10 * s, 16 * s, 0.3, crop.leaf);
  leaf(ctx, x, y - 10 * s, 16 * s, -3.4, crop.leaf);
  // A promise of fruit: tiny buds or flowers.
  if (crop.id === 'tomato' || crop.id === 'pumpkin' || crop.id === 'berry') {
    circle(ctx, x - 8 * s, y - 30 * s, 2.5 * s, '#ffe066');
    circle(ctx, x + 9 * s, y - 26 * s, 2.5 * s, '#ffe066');
  } else if (crop.id === 'corn') {
    circle(ctx, x, y - 32 * s, 3 * s, '#fff3b0');
  }
}

function drawRipe(ctx, crop, x, y, s, t) {
  const sway = Math.sin(t / 700 + x) * 1.2 * s;
  switch (crop.id) {
    case 'radish': {
      drawBushy(ctx, crop, x, y, s * 0.8);
      // Red shoulders peeking out of the soil.
      circle(ctx, x - 7 * s, y - 2 * s, 7 * s, crop.color);
      circle(ctx, x + 6 * s, y - 1 * s, 6 * s, crop.color);
      circle(ctx, x, y - 4 * s, 5 * s, '#f08070');
      break;
    }
    case 'carrot': {
      // Feathery tops, orange shoulders in the soil.
      for (let i = -2; i <= 2; i++) {
        leaf(ctx, x + i * 3 * s, y - 6 * s, 18 * s, -1.57 + i * 0.35, crop.leaf, 0.28);
      }
      ellipse(ctx, x - 6 * s, y - 2 * s, 5 * s, 4 * s, crop.color);
      ellipse(ctx, x + 6 * s, y - 2 * s, 5 * s, 4 * s, crop.color);
      ellipse(ctx, x, y - 3 * s, 6 * s, 4.5 * s, '#f68b3c');
      break;
    }
    case 'berry': {
      drawBushy(ctx, crop, x, y, s * 0.9);
      circle(ctx, x - 11 * s + sway, y - 18 * s, 4.5 * s, crop.color);
      circle(ctx, x + 10 * s + sway, y - 24 * s, 4.5 * s, crop.color);
      circle(ctx, x + sway, y - 12 * s, 5 * s, crop.color);
      circle(ctx, x - 2 * s, y - 28 * s, 4 * s, '#e87a95');
      break;
    }
    case 'corn': {
      stem(ctx, x, y, 46 * s, crop.leaf, 4);
      leaf(ctx, x, y - 18 * s, 26 * s, -0.45, crop.leaf, 0.32);
      leaf(ctx, x, y - 26 * s, 26 * s, -2.7, crop.leaf, 0.32);
      leaf(ctx, x, y - 34 * s, 22 * s, -0.9, crop.leaf, 0.32);
      // Golden ear with a green husk.
      ellipse(ctx, x + 8 * s + sway, y - 22 * s, 5 * s, 11 * s, '#2f7d32');
      ellipse(ctx, x + 8 * s + sway, y - 22 * s, 3.5 * s, 9 * s, crop.color);
      circle(ctx, x, y - 46 * s, 3 * s, '#fff3b0');
      break;
    }
    case 'pumpkin': {
      // Sprawling leaves and one big pumpkin.
      leaf(ctx, x - 14 * s, y - 8 * s, 22 * s, -0.5, crop.leaf, 0.6);
      leaf(ctx, x + 14 * s, y - 8 * s, 22 * s, -2.6, crop.leaf, 0.6);
      leaf(ctx, x, y - 14 * s, 20 * s, -1.5, crop.leaf, 0.6);
      ellipse(ctx, x + sway, y - 6 * s, 15 * s, 11 * s, crop.color);
      ctx.strokeStyle = crop.dark;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - 5 * s, y - 15 * s);
      ctx.quadraticCurveTo(x - 5 * s, y - 5 * s, x - 5 * s, y + 2 * s);
      ctx.moveTo(x + 5 * s, y - 15 * s);
      ctx.quadraticCurveTo(x + 5 * s, y - 5 * s, x + 5 * s, y + 2 * s);
      ctx.stroke();
      stem(ctx, x, y - 16 * s, 8 * s, '#6b8e23', 3);
      break;
    }
    case 'tomato': {
      drawBushy(ctx, crop, x, y, s);
      circle(ctx, x - 12 * s + sway, y - 16 * s, 5.5 * s, crop.color);
      circle(ctx, x + 11 * s + sway, y - 22 * s, 5.5 * s, crop.color);
      circle(ctx, x + 2 * s, y - 10 * s, 6 * s, crop.color);
      circle(ctx, x - 4 * s, y - 28 * s, 4.5 * s, '#ef6c5e');
      break;
    }
    default:
      drawBushy(ctx, crop, x, y, s);
  }
}

/** Draw one crop at a growth stage. `t` is the animation clock (ms). */
export function drawPlant(ctx, crop, stage, x, y, s, t) {
  if (stage <= 0) drawSprout(ctx, crop, x, y, s);
  else if (stage === 1) drawYoung(ctx, crop, x, y, s);
  else if (stage === 2) drawBushy(ctx, crop, x, y, s);
  else drawRipe(ctx, crop, x, y, s, t);
}

/** A withered plant: brown, drooping, unmistakable. */
export function drawWithered(ctx, x, y, s) {
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - 6 * s, y - 12 * s, x - 10 * s, y - 18 * s);
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 5 * s, y - 10 * s, x + 9 * s, y - 15 * s);
  ctx.stroke();
  leaf(ctx, x - 8 * s, y - 14 * s, 10 * s, -2.2, '#a08248');
  leaf(ctx, x + 7 * s, y - 12 * s, 9 * s, -0.9, '#a08248');
}

/** Weeds: scruffy tufts that crowd a bed. */
export function drawWeeds(ctx, x, y, s) {
  ctx.strokeStyle = '#5d7d2a';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (const [dx, h, lean] of [[-12, 14, -0.4], [-4, 18, 0.1], [5, 15, 0.4], [12, 12, 0.7]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * s, y);
    ctx.quadraticCurveTo(x + (dx + lean * 8) * s, y - h * 0.6 * s, x + (dx + lean * 14) * s, y - h * s);
    ctx.stroke();
  }
}

/** The watering can, drawn at the cursor when it is the tool in hand. */
export function drawWateringCan(ctx, x, y, s, tilt = -0.35) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  // Body.
  ctx.fillStyle = '#4a90b8';
  ctx.beginPath();
  ctx.roundRect(-16 * s, -10 * s, 30 * s, 22 * s, 5 * s);
  ctx.fill();
  ctx.fillStyle = '#3a7396';
  ctx.fillRect(-16 * s, -10 * s, 30 * s, 5 * s);
  // Spout.
  ctx.strokeStyle = '#4a90b8';
  ctx.lineWidth = 5 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(12 * s, -4 * s);
  ctx.lineTo(26 * s, -14 * s);
  ctx.stroke();
  // Rose (the sprinkler head).
  ctx.fillStyle = '#2f5d7a';
  ctx.beginPath();
  ctx.arc(27 * s, -15 * s, 4.5 * s, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#2f5d7a';
  ctx.lineWidth = 3.5 * s;
  ctx.beginPath();
  ctx.arc(-4 * s, -10 * s, 10 * s, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();
  ctx.restore();
}

/** Droplets falling from the can's rose while watering. */
export function drawDroplets(ctx, x, y, t, s) {
  ctx.fillStyle = 'rgba(90, 170, 230, 0.85)';
  for (let i = 0; i < 5; i++) {
    const phase = ((t / 320 + i * 0.2) % 1);
    const dx = 26 * s + i * 4 * s - 8 * s;
    const dy = -12 * s + phase * 34 * s;
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, 2.2 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A seed packet icon for the shop: coloured packet with a sprout. */
export function drawSeedPacket(ctx, crop, x, y, w, h) {
  ctx.fillStyle = crop.color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(x, y, w, h * 0.28);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + h * 0.62);
  ctx.lineTo(x + w / 2, y + h * 0.42);
  ctx.stroke();
  leaf(ctx, x + w / 2, y + h * 0.42, 9, -0.7, '#ffffff');
  leaf(ctx, x + w / 2, y + h * 0.42, 9, -2.4, '#ffffff');
}
