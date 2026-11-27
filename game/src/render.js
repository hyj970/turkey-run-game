// Everything the eye sees, drawn with plain canvas shapes: no images, no fonts to fetch.
// The same draw() paints the live game and the staged screenshots.
import { COLORS, GROUND_Y, RUN, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx, x, y, scale) {
  ctx.fillStyle = 'rgba(255, 244, 224, 0.92)';
  ellipse(ctx, x, y, 46 * scale, 20 * scale);
  ellipse(ctx, x + 30 * scale, y + 6 * scale, 34 * scale, 16 * scale);
  ellipse(ctx, x - 32 * scale, y + 8 * scale, 30 * scale, 14 * scale);
}

function drawFarmhouse(ctx, x, baseY) {
  ctx.fillStyle = '#a63d2f';
  ctx.fillRect(x, baseY - 110, 190, 110);
  ctx.fillStyle = '#7e2c21';
  ctx.beginPath();
  ctx.moveTo(x - 14, baseY - 108);
  ctx.lineTo(x + 95, baseY - 168);
  ctx.lineTo(x + 204, baseY - 108);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(x + 28, baseY - 82, 30, 30);
  ctx.fillRect(x + 132, baseY - 82, 30, 30);
  ctx.fillStyle = '#5d1f16';
  ctx.fillRect(x + 82, baseY - 62, 28, 62);
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(x + 150, baseY - 160, 16, 52);
}

function drawTree(ctx, x, baseY, scale, scroll) {
  const sway = Math.sin((scroll * 0.002 + x) * 0.7) * 3;
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x - 7 * scale, baseY - 70 * scale, 14 * scale, 70 * scale);
  ctx.fillStyle = '#c96f2e';
  ellipse(ctx, x + sway, baseY - 92 * scale, 46 * scale, 40 * scale);
  ellipse(ctx, x - 26 * scale + sway, baseY - 66 * scale, 30 * scale, 26 * scale);
  ellipse(ctx, x + 28 * scale + sway, baseY - 64 * scale, 30 * scale, 26 * scale);
  ctx.fillStyle = '#e08a3c';
  ellipse(ctx, x + sway, baseY - 108 * scale, 30 * scale, 22 * scale);
}

// The turkey: brown body, fanned tail, red wattle, orange beak, legs that run.
function drawTurkey(ctx, x, y, scale, phase, ducking, flash) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (flash) ctx.globalAlpha = 0.35 + 0.35 * Math.sin(phase * 14);
  const legSwing = Math.sin(phase) * 10;
  const bodyY = ducking ? 8 : Math.abs(Math.sin(phase)) * -3;

  ctx.strokeStyle = '#7a4a1f';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 44);
  ctx.lineTo(-8 + legSwing, 54);
  ctx.moveTo(10, 44);
  ctx.lineTo(10 - legSwing, 54);
  ctx.stroke();

  // Tail fan, five feathers spread behind.
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-26, 6 + bodyY);
    ctx.rotate(i * 0.34 - 0.5);
    ctx.fillStyle = i === 0 ? '#8a5a2e' : '#a06a35';
    ctx.beginPath();
    ctx.ellipse(-16, 0, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d3a17';
    ctx.beginPath();
    ctx.ellipse(-30, 0, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body and wing.
  ctx.fillStyle = '#8a5a2e';
  ellipse(ctx, 0, 18 + bodyY, 30, 24);
  ctx.fillStyle = '#6e4520';
  ctx.beginPath();
  ctx.ellipse(-4, 16 + bodyY, 20, 13, -0.4, 0, Math.PI * 2);
  ctx.fill();

  if (ducking) {
    // Head tucked low while sliding under a blade.
    ctx.fillStyle = '#a06a35';
    ellipse(ctx, 22, 6 + bodyY, 12, 10);
  } else {
    // Neck and head up, beak forward.
    ctx.fillStyle = '#a06a35';
    ctx.beginPath();
    ctx.ellipse(20, -6 + bodyY, 9, 15, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ellipse(ctx, 26, -20 + bodyY, 11, 10);
    ctx.fillStyle = '#e8821e';
    ctx.beginPath();
    ctx.moveTo(34, -22 + bodyY);
    ctx.lineTo(46, -18 + bodyY);
    ctx.lineTo(34, -14 + bodyY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.ellipse(30, -10 + bodyY, 4, 7, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ellipse(ctx, 29, -23 + bodyY, 2.4, 2.4);
  }
  ctx.restore();
}

// The farmer: straw hat, red shirt, blue overalls, pitchfork, always gaining.
function drawFarmer(ctx, x, y, scale, phase) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const legSwing = Math.sin(phase) * 12;
  const bob = Math.abs(Math.sin(phase)) * -3;

  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 40);
  ctx.lineTo(-6 + legSwing, 54);
  ctx.moveTo(8, 40);
  ctx.lineTo(8 - legSwing, 54);
  ctx.stroke();

  ctx.fillStyle = '#c0392b';
  roundRect(ctx, -16, 4 + bob, 34, 38, 6);
  ctx.fill();
  ctx.fillStyle = '#2e5fa3';
  ctx.fillRect(-14, 18 + bob, 30, 24);
  ctx.fillStyle = '#2e5fa3';
  ctx.fillRect(-12, 6 + bob, 6, 14);
  ctx.fillRect(8, 6 + bob, 6, 14);

  ctx.fillStyle = '#f1c27d';
  ellipse(ctx, 2, -8 + bob, 11, 12);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.ellipse(2, -16 + bob, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, 2, -18 + bob, 12, 5);
  ctx.fillStyle = '#5d3a17';
  ctx.beginPath();
  ctx.ellipse(2, 2 + bob, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  ellipse(ctx, 7, -10 + bob, 2, 2);

  // Pitchfork, held high and pointing at the turkey.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(16, 44 + bob);
  ctx.lineTo(30, -26 + bob);
  ctx.stroke();
  ctx.strokeStyle = '#b8b8b8';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(30 + i * 7, -26 + bob);
    ctx.lineTo(30 + i * 7, -40 + bob);
    ctx.stroke();
  }
  ctx.restore();
}

function drawOven(ctx, o, time) {
  ctx.fillStyle = '#232323';
  roundRect(ctx, o.x, o.y, o.width, o.height, 8);
  ctx.fill();
  ctx.fillStyle = '#3a3a3a';
  roundRect(ctx, o.x + 8, o.y + 8, o.width - 16, 26, 5);
  ctx.fill();
  // Fire glow in the oven door, flickering with time.
  const flicker = 0.75 + 0.25 * Math.sin(time * 9 + o.x);
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + 60 * flicker)}, 30, ${0.85 * flicker})`;
  roundRect(ctx, o.x + 16, o.y + 44, o.width - 32, o.height - 56, 6);
  ctx.fill();
  ctx.strokeStyle = '#111';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(o.x + 16, o.y + 62);
  ctx.lineTo(o.x + o.width - 16, o.y + 62);
  ctx.stroke();
  // Chimney with drifting smoke.
  ctx.fillStyle = '#1c1c1c';
  ctx.fillRect(o.x + o.width - 26, o.y - 26, 16, 26);
  ctx.fillStyle = 'rgba(220, 220, 220, 0.55)';
  const puff = (time * 0.6 + o.x * 0.01) % 1;
  ellipse(ctx, o.x + o.width - 18 + puff * 14, o.y - 34 - puff * 30, 8 + puff * 8, 6 + puff * 6);
}

function drawKnife(ctx, o, time) {
  ctx.save();
  ctx.translate(o.x + o.width / 2, GROUND_Y);
  ctx.rotate(0.12 + Math.sin(time * 2 + o.x) * 0.02);
  // Blade stuck in the dirt, handle up.
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.lineTo(-11, -o.height + 18);
  ctx.lineTo(0, -o.height);
  ctx.lineTo(11, -o.height + 18);
  ctx.lineTo(11, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.moveTo(-7, -8);
  ctx.lineTo(-7, -o.height + 22);
  ctx.lineTo(-2, -o.height + 8);
  ctx.lineTo(-2, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3a17';
  roundRect(ctx, -8, -o.height - 16, 16, 20, 4);
  ctx.fill();
  ctx.restore();
}

function drawHay(ctx, o) {
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, o.x + o.width / 2, o.y + o.height / 2, o.width / 2, o.height / 2);
  ctx.strokeStyle = '#a87c1f';
  ctx.lineWidth = 2;
  for (let r = 8; r < o.width / 2; r += 9) {
    ctx.beginPath();
    ctx.arc(o.x + o.width / 2, o.y + o.height / 2, r, 0.4, Math.PI * 1.6);
    ctx.stroke();
  }
}

function drawFence(ctx, o) {
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(o.x + 4, o.y, 8, o.height);
  ctx.fillRect(o.x + o.width - 12, o.y, 8, o.height);
  ctx.fillRect(o.x, o.y + 10, o.width, 8);
  ctx.fillRect(o.x, o.y + 28, o.width, 8);
}

function drawCorn(ctx, p, time) {
  const bob = Math.sin(time * 3 + p.x * 0.05) * 4;
  ctx.fillStyle = '#f4c542';
  ellipse(ctx, p.x + p.width / 2, p.y + p.height / 2 + bob, 13, 16);
  ctx.fillStyle = '#d9a41f';
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.ellipse(p.x + p.width / 2 + i * 6, p.y + p.height / 2 + bob, 2, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#4e9a3d';
  ctx.beginPath();
  ctx.moveTo(p.x + 2, p.y + p.height + bob);
  ctx.lineTo(p.x + p.width / 2, p.y + p.height - 12 + bob);
  ctx.lineTo(p.x + p.width - 2, p.y + p.height + bob);
  ctx.closePath();
  ctx.fill();
}

function drawFeather(ctx, p, time) {
  const bob = Math.sin(time * 4 + p.x * 0.05) * 5;
  ctx.save();
  ctx.translate(p.x + p.width / 2, p.y + p.height / 2 + bob);
  ctx.rotate(Math.sin(time * 2) * 0.3);
  ctx.fillStyle = '#ffd94a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.ellipse(0, 4, 4, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(0, 20);
  ctx.stroke();
  ctx.restore();
}

function drawBackground(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, COLORS.skyTop);
  sky.addColorStop(0.62, COLORS.skyBottom);
  sky.addColorStop(0.621, COLORS.hillFar);
  sky.addColorStop(1, COLORS.hillFar);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  ctx.fillStyle = COLORS.sun;
  ellipse(ctx, 1090, 110, 52, 52);
  ctx.fillStyle = 'rgba(255, 217, 122, 0.35)';
  ellipse(ctx, 1090, 110, 74, 74);

  for (const cloud of state.clouds) drawCloud(ctx, cloud.x, cloud.y, cloud.scale);

  // Far hills and the farmhouse, scrolling slowly.
  ctx.fillStyle = COLORS.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  for (let x = 0; x <= VIEW.width; x += 80) {
    ctx.lineTo(x, 500 + Math.sin((x + state.scroll * 0.2) * 0.006) * 22);
  }
  ctx.lineTo(VIEW.width, 620);
  ctx.lineTo(0, 620);
  ctx.closePath();
  ctx.fill();

  const houseX = 980 - ((state.scroll * 0.2) % 1500);
  drawFarmhouse(ctx, houseX, 540);
  drawTree(ctx, 180 - ((state.scroll * 0.35) % 1400), 560, 1, state.scroll);
  drawTree(ctx, 700 - ((state.scroll * 0.35 + 500) % 1400), 566, 0.8, state.scroll);

  // Near hill, then the dirt the turkey runs on.
  ctx.fillStyle = COLORS.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 580);
  for (let x = 0; x <= VIEW.width; x += 64) {
    ctx.lineTo(x, 566 + Math.sin((x + state.scroll * 0.55) * 0.012) * 10);
  }
  ctx.lineTo(VIEW.width, 620);
  ctx.lineTo(0, 620);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = COLORS.grass;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 10);
  // Grass tufts and pebbles scrolling with the ground.
  ctx.strokeStyle = '#5d8a35';
  ctx.lineWidth = 2;
  const offset = state.scroll % 90;
  for (let x = -offset; x < VIEW.width; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 2);
    ctx.lineTo(x + 5, GROUND_Y - 8);
    ctx.moveTo(x + 10, GROUND_Y + 2);
    ctx.lineTo(x + 14, GROUND_Y - 6);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d3a17';
  for (let x = -((state.scroll * 1.0) % 130); x < VIEW.width; x += 130) {
    ellipse(ctx, x + 40, GROUND_Y + 52, 7, 4);
  }
}

function drawHud(ctx, state, best) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  roundRect(ctx, 16, 14, 560, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${state.score}`, 32, 34);
  ctx.fillText(`${Math.floor(state.distance)} m`, 32, 62);
  ctx.fillStyle = '#ffd97a';
  ctx.fillText(`BEST ${Math.max(best, state.score)}`, 300, 34);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(`LEVEL ${Math.floor(state.distance / 100) + 1}`, 300, 62);

  // Hearts for the lives that are left.
  for (let i = 0; i < RUN.lives; i += 1) {
    const x = 600 + i * 40;
    const y = 46;
    ctx.fillStyle = i < state.lives ? '#e63946' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.bezierCurveTo(x - 12, y - 4, x - 6, y - 14, x, y - 6);
    ctx.bezierCurveTo(x + 6, y - 14, x + 12, y - 4, x, y + 8);
    ctx.fill();
  }

  // Escape progress: how far to the woods at 1000 m.
  const progress = Math.min(1, state.distance / RUN.escapeDistance);
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  roundRect(ctx, 16, 90, 560, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#7fae4c';
  roundRect(ctx, 18, 92, 556 * progress, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('ESCAPE AT 1000 m — THE WOODS', 590, 100);

  // How close the farmer is, in plain words.
  const gap = Math.max(0, Math.round(state.player.x - state.farmer.x));
  ctx.fillStyle = gap < 120 ? '#ff6b6b' : '#fff';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(gap < 120 ? 'THE FARMER IS RIGHT BEHIND YOU!' : `FARMER ${gap} px BEHIND`, VIEW.width - 24, 40);
  ctx.textAlign = 'left';
}

function drawTitle(ctx, state, best) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 96px system-ui, sans-serif';
  ctx.fillText('GOBBLE RUN', VIEW.width / 2, 190);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText('A turkey escape — outrun the farmer before dinner', VIEW.width / 2, 248);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9c4';
  ctx.fillText('Jump the oven and the carving knife · Grab the corn · Reach the woods at 1000 m', VIEW.width / 2, 300);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('Press SPACE or CLICK to start', VIEW.width / 2, 380);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9c4';
  ctx.fillText('SPACE / ↑ jump · ↓ duck · P pause · M sound', VIEW.width / 2, 424);
  if (best > 0) {
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText(`BEST SCORE ${best}`, VIEW.width / 2, 470);
  }
  ctx.textAlign = 'left';
}

function drawOver(ctx, state, best) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(255, 248, 235, 0.96)';
  roundRect(ctx, 290, 150, 700, 400, 20);
  ctx.fill();
  ctx.textAlign = 'center';
  if (state.escaped) {
    ctx.fillStyle = '#2e7d32';
    ctx.font = 'bold 72px system-ui, sans-serif';
    ctx.fillText('ESCAPED!', VIEW.width / 2, 250);
    ctx.fillStyle = '#333';
    ctx.font = '26px system-ui, sans-serif';
    ctx.fillText('The turkey made it to the woods.', VIEW.width / 2, 306);
    ctx.fillText('No Thanksgiving dinner tonight.', VIEW.width / 2, 344);
  } else {
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 72px system-ui, sans-serif';
    ctx.fillText('CAUGHT!', VIEW.width / 2, 250);
    ctx.fillStyle = '#333';
    ctx.font = '26px system-ui, sans-serif';
    ctx.fillText('The farmer got the turkey…', VIEW.width / 2, 306);
    ctx.fillText('Thanksgiving dinner is served.', VIEW.width / 2, 344);
  }
  ctx.fillStyle = '#333';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(`SCORE ${state.score}   ·   DISTANCE ${Math.floor(state.distance)} m   ·   BEST ${Math.max(best, state.score)}`, VIEW.width / 2, 420);
  ctx.fillStyle = '#8a5a2e';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText('Press R or CLICK to run again', VIEW.width / 2, 492);
  ctx.textAlign = 'left';
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.5)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, 330);
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('Press P or SPACE to keep running', VIEW.width / 2, 384);
  ctx.textAlign = 'left';
}

export function createRenderer(canvas) {
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  const ctx = canvas.getContext('2d');

  function draw(state, screen, best) {
    drawBackground(ctx, state);
    for (const pickup of state.pickups) {
      if (pickup.kind === 'corn') drawCorn(ctx, pickup, state.time);
      else drawFeather(ctx, pickup, state.time);
    }
    for (const obstacle of state.obstacles) {
      if (obstacle.x < -200 || obstacle.x > VIEW.width + 200) continue;
      if (obstacle.kind === 'oven') drawOven(ctx, obstacle, state.time);
      else if (obstacle.kind === 'knife') drawKnife(ctx, obstacle, state.time);
      else if (obstacle.kind === 'hay') drawHay(ctx, obstacle);
      else drawFence(ctx, obstacle);
    }
    const flash = state.player.invulnerable > 0 && screen === SCREEN_PLAY;
    drawTurkey(ctx, state.player.x + 10, state.player.y + 6, 1, state.player.runPhase, state.player.ducking, flash);
    if (state.farmer.x > -140) {
      drawFarmer(ctx, state.farmer.x, GROUND_Y - 54, 1, state.player.runPhase * 1.05);
    }
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(ctx, state, best);
    if (screen === SCREEN_TITLE) drawTitle(ctx, state, best);
    if (screen === SCREEN_OVER) drawOver(ctx, state, best);
    if (screen === SCREEN_PAUSED) drawPaused(ctx);
  }

  return { draw };
}
