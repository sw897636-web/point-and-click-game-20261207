// The characters, drawn in code: Pip, a round orange cat baker who reads
// by silhouette (tall chef hat, apron, tail), and Nibbles, the small grey
// mouse apprentice the player walks around the bakery.

import { S, FLOOR_Y } from './state.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

// Pip stands behind the counter at x 700, bobbing gently as she kneads.
// showName draws a name tag above her chef hat while she is speaking,
// so the player can tell the baker cat from the mouse apprentice.
export function drawPip(ctx, t, showName) {
  const bob = Math.sin(t * 1.6) * 2;
  const x = 700;
  const y = 470 + bob;
  ctx.save();
  if (showName) {
    ctx.font = 'bold 16px Georgia, serif';
    const w = ctx.measureText('Pip').width + 22;
    const lx = x - w / 2;
    const ly = y - 150;
    ctx.fillStyle = 'rgba(28, 19, 12, 0.85)';
    ctx.beginPath();
    ctx.roundRect(lx, ly, w, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe9b8';
    ctx.textAlign = 'center';
    ctx.fillText('Pip', x, ly + 18);
  }
  // Tail, curling out behind her.
  ctx.strokeStyle = '#d97b2e';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 52, y + 60);
  ctx.quadraticCurveTo(x + 96, y + 70, x + 88, y + 26);
  ctx.stroke();
  // Body: a big round loaf of a cat.
  ctx.fillStyle = '#e8862e';
  ellipse(ctx, x, y + 52, 62, 56);
  ctx.fill();
  ctx.fillStyle = '#f7f2e6';
  ellipse(ctx, x, y + 66, 38, 34);
  ctx.fill();
  // Apron with a pocket.
  ctx.fillStyle = '#f7f2e6';
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 18);
  ctx.quadraticCurveTo(x, y + 30, x + 34, y + 18);
  ctx.lineTo(x + 30, y + 96);
  ctx.lineTo(x - 30, y + 96);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9b48a';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 14, y + 56, 28, 22);
  // Head.
  ctx.fillStyle = '#e8862e';
  ellipse(ctx, x, y - 6, 46, 40);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(x - 38, y - 28);
  ctx.lineTo(x - 30, y - 62);
  ctx.lineTo(x - 8, y - 36);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 38, y - 28);
  ctx.lineTo(x + 30, y - 62);
  ctx.lineTo(x + 8, y - 36);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2a0a0';
  ctx.beginPath();
  ctx.moveTo(x - 31, y - 32);
  ctx.lineTo(x - 28, y - 50);
  ctx.lineTo(x - 16, y - 36);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 31, y - 32);
  ctx.lineTo(x + 28, y - 50);
  ctx.lineTo(x + 16, y - 36);
  ctx.closePath();
  ctx.fill();
  // Tall chef hat.
  ctx.fillStyle = '#fffdf5';
  ctx.fillRect(x - 30, y - 66, 60, 26);
  ctx.beginPath();
  ctx.moveTo(x - 38, y - 64);
  ctx.quadraticCurveTo(x - 44, y - 104, x - 12, y - 98);
  ctx.quadraticCurveTo(x, y - 116, x + 12, y - 98);
  ctx.quadraticCurveTo(x + 44, y - 104, x + 38, y - 64);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d9c9a0';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Closed happy eyes, pink nose, whiskers.
  ctx.strokeStyle = '#5e3a18';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x - 18, y - 8, 8, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 18, y - 8, 8, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.fillStyle = '#c96a7a';
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 6);
  ctx.lineTo(x + 6, y + 6);
  ctx.lineTo(x, y + 13);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(94, 58, 24, 0.7)';
  ctx.lineWidth = 1.5;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + side * 22, y + 4);
    ctx.lineTo(x + side * 52, y - 2);
    ctx.moveTo(x + side * 22, y + 10);
    ctx.lineTo(x + side * 52, y + 10);
    ctx.stroke();
  }
  // Paws kneading dough on the counter.
  ctx.fillStyle = '#e8862e';
  ellipse(ctx, x - 26, y + 30, 12, 8);
  ctx.fill();
  ellipse(ctx, x + 26, y + 30, 12, 8);
  ctx.fill();
  ctx.restore();
}

// Nibbles walks along the floor. updateNibbles moves him toward his target
// and runs the pending action the moment he arrives.
export function updateNibbles(dt) {
  const n = S.nibbles;
  if (!n.walking) return;
  const speed = 520;
  const dx = n.targetX - n.x;
  const step = speed * dt;
  if (Math.abs(dx) <= step) {
    n.x = n.targetX;
    n.walking = false;
    if (S.pendingAction) {
      const action = S.pendingAction;
      S.pendingAction = null;
      action();
    }
    return;
  }
  n.x += Math.sign(dx) * step;
  n.face = Math.sign(dx);
}

export function drawNibbles(ctx, t) {
  const n = S.nibbles;
  const walking = n.walking;
  const bob = walking ? Math.abs(Math.sin(t * 14)) * 4 : Math.sin(t * 2) * 1.5;
  const x = n.x;
  const y = FLOOR_Y - bob;
  ctx.save();
  // Shadow on the floor.
  ctx.fillStyle = 'rgba(40, 20, 5, 0.3)';
  ellipse(ctx, x, FLOOR_Y + 12, 26, 6);
  ctx.fill();
  // Tail.
  ctx.strokeStyle = '#d9a0a0';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - n.face * 20, y + 8);
  ctx.quadraticCurveTo(x - n.face * 44, y + 14, x - n.face * 52, y - 2);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#9a9a9a';
  ellipse(ctx, x, y, 20, 16);
  ctx.fill();
  // Head.
  ctx.fillStyle = '#a8a8a8';
  ellipse(ctx, x + n.face * 16, y - 12, 13, 12);
  ctx.fill();
  // Big round ears, pink inside.
  ctx.fillStyle = '#9a9a9a';
  ellipse(ctx, x + n.face * 8, y - 26, 8, 8);
  ctx.fill();
  ellipse(ctx, x + n.face * 22, y - 26, 8, 8);
  ctx.fill();
  ctx.fillStyle = '#e8a0a0';
  ellipse(ctx, x + n.face * 8, y - 26, 4.5, 4.5);
  ctx.fill();
  ellipse(ctx, x + n.face * 22, y - 26, 4.5, 4.5);
  ctx.fill();
  // Eye, nose, whiskers.
  ctx.fillStyle = '#241a10';
  ellipse(ctx, x + n.face * 20, y - 14, 2.4, 3);
  ctx.fill();
  ctx.fillStyle = '#c96a7a';
  ellipse(ctx, x + n.face * 29, y - 9, 2.6, 2.2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 40, 20, 0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + n.face * 26, y - 10);
  ctx.lineTo(x + n.face * 40, y - 14);
  ctx.moveTo(x + n.face * 26, y - 8);
  ctx.lineTo(x + n.face * 40, y - 7);
  ctx.stroke();
  // Little apron.
  ctx.fillStyle = '#f7f2e6';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 4);
  ctx.lineTo(x + 12, y - 4);
  ctx.lineTo(x + 10, y + 12);
  ctx.lineTo(x - 10, y + 12);
  ctx.closePath();
  ctx.fill();
  // Feet: two little ovals that alternate while walking.
  ctx.fillStyle = '#7a7a7a';
  const lift = walking ? Math.sin(t * 14) * 4 : 0;
  ellipse(ctx, x - 8, y + 14 - Math.max(0, lift), 6, 3.5);
  ctx.fill();
  ellipse(ctx, x + 8, y + 14 - Math.max(0, -lift), 6, 3.5);
  ctx.fill();
  ctx.restore();
}
