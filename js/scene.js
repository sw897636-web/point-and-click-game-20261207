// The painted bakery: every pixel is drawn in code, no image files, no
// network. One clear focal point (the moonlit window), warm lamplight, and
// the four hotspots the player can use. Drawn fresh every frame so the
// pantry, the oven fire and the candle can change with the story.

import { S } from './state.js';

// Deterministic random numbers, so the stars and plaster look the same
// on every load.
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261207);
const stars = [];
for (let i = 0; i < 46; i++) stars.push({ x: 300 + rand() * 240, y: 88 + rand() * 190, r: 0.7 + rand() * 1.6, p: rand() * 6.28 });
const plaster = [];
for (let i = 0; i < 130; i++) plaster.push({ x: rand() * 1280, y: rand() * 540, r: 1 + rand() * 2.4, a: 0.02 + rand() * 0.05 });

function rr(ctx, x, y, w, h, r) {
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
}

function jar(ctx, x, y, w, h, color, label) {
  ctx.fillStyle = color;
  rr(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(x + 4, y + 4, 5, h - 8);
  ctx.fillStyle = '#fff6dd';
  ctx.fillRect(x + w * 0.25, y + h * 0.42, w * 0.5, h * 0.26);
  ctx.fillStyle = '#8a6a2f';
  ctx.font = 'bold 9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h * 0.6);
}

// The back of the room: wall, window, pantry, shelves, oven, floor, lamp.
export function drawBack(ctx, t) {
  // Wall.
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#f6e7bd');
  wall.addColorStop(0.7, '#eed49c');
  wall.addColorStop(1, '#e3c184');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 560);
  ctx.fillStyle = 'rgba(120, 80, 30, 1)';
  for (const d of plaster) {
    ctx.globalAlpha = d.a;
    ellipse(ctx, d.x, d.y, d.r, d.r);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Floor: warm planks.
  const floor = ctx.createLinearGradient(0, 560, 0, 720);
  floor.addColorStop(0, '#9a6a38');
  floor.addColorStop(1, '#6e4520');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, 1280, 160);
  ctx.strokeStyle = 'rgba(60, 35, 10, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = 580 + i * 24;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(60, 35, 10, 0.25)';
  for (let i = 0; i < 14; i++) {
    const x = i * 96 + (i % 2) * 48;
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 30, 720);
    ctx.stroke();
  }

  // Braided rug, center floor.
  ctx.fillStyle = '#b4452f';
  ellipse(ctx, 640, 668, 250, 34);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, 640, 668, 205, 26);
  ctx.fill();
  ctx.fillStyle = '#7a3b2e';
  ellipse(ctx, 640, 668, 150, 18);
  ctx.fill();

  // Moonlight shaft from the window.
  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = '#9db8e8';
  ctx.beginPath();
  ctx.moveTo(330, 300);
  ctx.lineTo(560, 300);
  ctx.lineTo(760, 720);
  ctx.lineTo(430, 720);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  drawWindow(ctx, t);
  drawPantry(ctx, t);
  drawShelves(ctx);
  drawOven(ctx, t);
  drawLamp(ctx, t);

  // Vignette: painted edges.
  const vig = ctx.createRadialGradient(640, 360, 320, 640, 360, 780);
  vig.addColorStop(0, 'rgba(40,20,5,0)');
  vig.addColorStop(1, 'rgba(40,20,5,0.28)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 1280, 720);
}

function drawWindow(ctx, t) {
  // Arched window, left-center: the focal point, moonlit night outside.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(280, 300);
  ctx.lineTo(280, 150);
  ctx.quadraticCurveTo(280, 70, 420, 70);
  ctx.quadraticCurveTo(560, 70, 560, 150);
  ctx.lineTo(560, 300);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 70, 0, 300);
  sky.addColorStop(0, '#141f45');
  sky.addColorStop(0.6, '#2c4a7a');
  sky.addColorStop(1, '#4a6ea6');
  ctx.fillStyle = sky;
  ctx.fillRect(280, 70, 280, 230);
  // Moon with a soft glow.
  const glow = ctx.createRadialGradient(480, 140, 8, 480, 140, 70);
  glow.addColorStop(0, 'rgba(255, 233, 168, 0.9)');
  glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(400, 60, 160, 160);
  ctx.fillStyle = '#ffe9a8';
  ellipse(ctx, 480, 140, 30, 30);
  ctx.fill();
  ctx.fillStyle = 'rgba(220, 180, 90, 0.5)';
  ellipse(ctx, 470, 132, 6, 5);
  ctx.fill();
  ellipse(ctx, 490, 150, 4, 4);
  ctx.fill();
  // Stars, twinkling.
  for (const s of stars) {
    ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.8 + s.p));
    ctx.fillStyle = '#fff8d8';
    ellipse(ctx, s.x, s.y, s.r, s.r);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Rooftops below the moon.
  ctx.fillStyle = '#1a2440';
  ctx.beginPath();
  ctx.moveTo(280, 300);
  ctx.lineTo(280, 262);
  ctx.lineTo(330, 240);
  ctx.lineTo(380, 262);
  ctx.lineTo(420, 244);
  ctx.lineTo(470, 266);
  ctx.lineTo(520, 246);
  ctx.lineTo(560, 264);
  ctx.lineTo(560, 300);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Frame and crossbars.
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(280, 300);
  ctx.lineTo(280, 150);
  ctx.quadraticCurveTo(280, 70, 420, 70);
  ctx.quadraticCurveTo(560, 70, 560, 150);
  ctx.lineTo(560, 300);
  ctx.closePath();
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(420, 78);
  ctx.lineTo(420, 300);
  ctx.moveTo(280, 190);
  ctx.lineTo(560, 190);
  ctx.stroke();
  // Curtains, deep red, drawn open.
  ctx.fillStyle = '#8e2f27';
  ctx.beginPath();
  ctx.moveTo(262, 60);
  ctx.quadraticCurveTo(300, 180, 268, 310);
  ctx.lineTo(300, 310);
  ctx.quadraticCurveTo(322, 180, 296, 60);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(578, 60);
  ctx.quadraticCurveTo(540, 180, 572, 310);
  ctx.lineTo(540, 310);
  ctx.quadraticCurveTo(518, 180, 544, 60);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c99a3f';
  ellipse(ctx, 281, 66, 14, 8);
  ctx.fill();
  ellipse(ctx, 559, 66, 14, 8);
  ctx.fill();
}

function drawPantry(ctx, t) {
  // Tall wooden pantry door on the left wall, with a brass padlock.
  ctx.fillStyle = '#7a4a22';
  rr(ctx, 42, 148, 176, 356, 8);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  rr(ctx, 56, 162, 148, 328, 6);
  ctx.fill();
  ctx.strokeStyle = '#5e3a18';
  ctx.lineWidth = 3;
  ctx.strokeRect(72, 180, 116, 120);
  ctx.strokeRect(72, 330, 116, 120);
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, 196, 322, 7, 7);
  ctx.fill();
  if (S.pantryOpen) {
    // Open: a dark inside. The blue jar glows only while the moon-flour
    // is still in it: once taken, the glow goes with the flour.
    ctx.fillStyle = '#171008';
    rr(ctx, 62, 168, 136, 316, 4);
    ctx.fill();
    if (!S.hasFlour) {
      const glow = ctx.createRadialGradient(130, 330, 6, 130, 330, 70);
      glow.addColorStop(0, 'rgba(150, 200, 255, 0.85)');
      glow.addColorStop(1, 'rgba(150, 200, 255, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(50, 250, 160, 160);
      ctx.fillStyle = '#9db8e8';
      rr(ctx, 108, 300, 44, 62, 8);
      ctx.fill();
      ctx.fillStyle = '#fff6dd';
      ctx.fillRect(118, 318, 24, 16);
      ctx.fillStyle = '#2c4a7a';
      ctx.font = 'bold 10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('MOON', 130, 330);
    }
    // The door swung open to the left.
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.moveTo(56, 162);
    ctx.lineTo(20, 178);
    ctx.lineTo(20, 470);
    ctx.lineTo(56, 490);
    ctx.closePath();
    ctx.fill();
  } else {
    // Locked: brass padlock on the door.
    const bob = Math.sin(t * 2) * 1.5;
    ctx.fillStyle = '#c9973f';
    ctx.beginPath();
    ctx.arc(130, 300 + bob, 16, Math.PI, 0);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#c9973f';
    ctx.stroke();
    ctx.fillStyle = '#e8b84e';
    rr(ctx, 112, 298 + bob, 36, 30, 5);
    ctx.fill();
    ctx.fillStyle = '#7a5a10';
    ellipse(ctx, 130, 312 + bob, 4, 6);
    ctx.fill();
  }
  ctx.fillStyle = '#5e3a18';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PANTRY', 130, 140);
}

function drawShelves(ctx) {
  // Two shelves on the right wall, jars and plates.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(1000, 170, 240, 12);
  ctx.fillRect(1000, 300, 240, 12);
  jar(ctx, 1012, 108, 44, 62, '#7a9a5a', 'HERB');
  jar(ctx, 1068, 100, 40, 70, '#c97e4a', 'SPICE');
  jar(ctx, 1120, 112, 46, 58, '#8a6a9a', 'SUGAR');
  jar(ctx, 1178, 104, 42, 66, '#c9a44a', 'HONEY');
  jar(ctx, 1012, 238, 44, 62, '#5a8a9a', 'SALT');
  jar(ctx, 1068, 244, 40, 56, '#b4452f', 'JAM');
  // A stack of plates.
  ctx.fillStyle = '#fff6dd';
  for (let i = 0; i < 5; i++) {
    ellipse(ctx, 1160, 292 - i * 6, 34, 5);
    ctx.fill();
  }
  // A small potted plant.
  ctx.fillStyle = '#b4452f';
  ctx.beginPath();
  ctx.moveTo(1200, 268);
  ctx.lineTo(1232, 268);
  ctx.lineTo(1228, 296);
  ctx.lineTo(1204, 296);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a8a3a';
  ellipse(ctx, 1216, 256, 8, 16);
  ctx.fill();
  ellipse(ctx, 1206, 260, 6, 12);
  ctx.fill();
  ellipse(ctx, 1226, 260, 6, 12);
  ctx.fill();
}

function drawOven(ctx, t) {
  // Brick oven on the right, its mouth glowing with fire.
  ctx.fillStyle = '#8e4a2e';
  rr(ctx, 1000, 330, 240, 250, 10);
  ctx.fill();
  ctx.fillStyle = '#a85b38';
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 4; col++) {
      const bx = 1010 + col * 56 + (row % 2) * 14;
      const by = 340 + row * 22;
      ctx.fillRect(bx, by, 48, 16);
    }
  }
  // Arched mouth.
  ctx.fillStyle = '#241207';
  ctx.beginPath();
  ctx.moveTo(1050, 540);
  ctx.lineTo(1050, 470);
  ctx.quadraticCurveTo(1120, 420, 1190, 470);
  ctx.lineTo(1190, 540);
  ctx.closePath();
  ctx.fill();
  // Fire, flickering.
  const flick = Math.sin(t * 9) * 0.12 + Math.sin(t * 23) * 0.06;
  const fire = ctx.createRadialGradient(1120, 520, 6, 1120, 520, 70);
  fire.addColorStop(0, 'rgba(255, 210, 90, 0.95)');
  fire.addColorStop(0.5, 'rgba(255, 140, 50, ' + (0.75 + flick) + ')');
  fire.addColorStop(1, 'rgba(255, 90, 20, 0)');
  ctx.fillStyle = fire;
  ellipse(ctx, 1120, 510, 58, 46);
  ctx.fill();
  ctx.fillStyle = '#ffd25a';
  ctx.beginPath();
  ctx.moveTo(1120, 536);
  ctx.quadraticCurveTo(1096, 500, 1112, 478);
  ctx.quadraticCurveTo(1120, 492, 1128, 478);
  ctx.quadraticCurveTo(1144, 500, 1120, 536);
  ctx.fill();
  // Bake flare: the fire bursts bright for a moment when the bread
  // goes in, then settles back to its usual flicker.
  const flare = S.ovenFlareUntil > Date.now() ? (S.ovenFlareUntil - Date.now()) / 1400 : 0;
  if (flare > 0) {
    ctx.save();
    ctx.globalAlpha = flare * 0.9;
    const fg = ctx.createRadialGradient(1120, 510, 10, 1120, 510, 150);
    fg.addColorStop(0, 'rgba(255, 240, 180, 1)');
    fg.addColorStop(0.5, 'rgba(255, 170, 60, 0.6)');
    fg.addColorStop(1, 'rgba(255, 120, 30, 0)');
    ctx.fillStyle = fg;
    ellipse(ctx, 1120, 510, 150, 110);
    ctx.fill();
    ctx.restore();
  }
  // Chimney pipe.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(1096, 300, 48, 34);
  // Warm glow spilling onto the floor.
  ctx.save();
  ctx.globalAlpha = 0.12 + flick * 0.3 + flare * 0.25;
  ctx.fillStyle = '#ff9a3c';
  ctx.beginPath();
  ctx.moveTo(1040, 580);
  ctx.lineTo(1200, 580);
  ctx.lineTo(1260, 720);
  ctx.lineTo(980, 720);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// The counter front, drawn after Pip so she stands behind it.
export function drawCounterFront(ctx, t) {
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(470, 500, 520, 80);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(470, 500, 520, 14);
  ctx.fillStyle = '#a8763e';
  ctx.fillRect(460, 486, 540, 18);
  ctx.strokeStyle = 'rgba(60, 35, 10, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(560, 514);
  ctx.lineTo(560, 580);
  ctx.moveTo(700, 514);
  ctx.lineTo(700, 580);
  ctx.moveTo(840, 514);
  ctx.lineTo(840, 580);
  ctx.stroke();
  // Bowls and dough on the counter top.
  ctx.fillStyle = '#b4452f';
  ellipse(ctx, 540, 482, 34, 12);
  ctx.fill();
  ctx.fillStyle = '#f3ead2';
  ellipse(ctx, 540, 478, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#e8d9a8';
  ellipse(ctx, 880, 482, 30, 10);
  ctx.fill();
  // Rolling pin.
  ctx.fillStyle = '#c9a06a';
  rr(ctx, 780, 478, 70, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(772, 480, 10, 6);
  ctx.fillRect(848, 480, 10, 6);
  // Candle with a dancing flame.
  ctx.fillStyle = '#fff6dd';
  ctx.fillRect(948, 448, 10, 38);
  const fl = Math.sin(t * 11) * 2;
  ctx.fillStyle = '#ffcf5e';
  ctx.beginPath();
  ctx.moveTo(953, 446);
  ctx.quadraticCurveTo(946 + fl, 432, 953, 424);
  ctx.quadraticCurveTo(960 + fl, 432, 953, 446);
  ctx.fill();
  const cg = ctx.createRadialGradient(953, 436, 2, 953, 436, 34);
  cg.addColorStop(0, 'rgba(255, 210, 90, 0.35)');
  cg.addColorStop(1, 'rgba(255, 210, 90, 0)');
  ctx.fillStyle = cg;
  ellipse(ctx, 953, 436, 34, 34);
  ctx.fill();
}

// The flour sack, drawn last so it sits in front of Nibbles.
export function drawFlourSack(ctx, t) {
  ctx.fillStyle = '#d9c49a';
  ctx.beginPath();
  ctx.moveTo(378, 660);
  ctx.quadraticCurveTo(366, 600, 392, 566);
  ctx.quadraticCurveTo(400, 548, 424, 548);
  ctx.quadraticCurveTo(448, 548, 456, 566);
  ctx.quadraticCurveTo(482, 600, 470, 660);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a8905e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(392, 566);
  ctx.quadraticCurveTo(424, 580, 456, 566);
  ctx.stroke();
  ctx.fillStyle = '#8a6a2f';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FLOUR', 424, 622);
  // A few flour puffs at the base.
  ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
  ellipse(ctx, 396, 656, 12, 5);
  ctx.fill();
  ellipse(ctx, 448, 658, 10, 4);
  ctx.fill();
  if (S.fedPip && !S.hasKey) {
    // A faint glint: something is hidden in the sack. It only shows once
    // Pip has remembered the key is in here.
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.4));
    ctx.save();
    ctx.globalAlpha = tw;
    ctx.fillStyle = '#ffd66e';
    ctx.beginPath();
    ctx.moveTo(424, 556);
    ctx.lineTo(428, 564);
    ctx.lineTo(436, 564);
    ctx.lineTo(430, 570);
    ctx.lineTo(432, 578);
    ctx.lineTo(424, 572);
    ctx.lineTo(416, 578);
    ctx.lineTo(418, 570);
    ctx.lineTo(412, 564);
    ctx.lineTo(420, 564);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawLamp(ctx, t) {
  // Hanging lamp over the counter, warm cone of light.
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(730, 0);
  ctx.lineTo(730, 96);
  ctx.stroke();
  ctx.fillStyle = '#2e4a2e';
  ctx.beginPath();
  ctx.moveTo(700, 96);
  ctx.lineTo(760, 96);
  ctx.lineTo(748, 122);
  ctx.lineTo(712, 122);
  ctx.closePath();
  ctx.fill();
  const glow = ctx.createRadialGradient(730, 122, 4, 730, 122, 200);
  glow.addColorStop(0, 'rgba(255, 214, 120, 0.30)');
  glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.moveTo(712, 122);
  ctx.lineTo(748, 122);
  ctx.lineTo(860, 500);
  ctx.lineTo(600, 500);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ellipse(ctx, 730, 124, 12, 6);
  ctx.fill();
}
