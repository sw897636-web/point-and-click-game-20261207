// Hotspots: the things in the scene that look usable. Each has a label, a
// rectangle, and a spot on the floor where Nibbles stands to use it. The
// glow pulses so the player can see at a glance what to click, and the
// cursor and label answer back on hover.

export const HOTSPOTS = [
  { id: 'pantry', label: 'Pantry Door', x: 42, y: 148, w: 176, h: 356, standX: 230 },
  { id: 'pip', label: 'Pip the Baker', x: 628, y: 330, w: 150, h: 230, standX: 1040 },
  { id: 'sack', label: 'Flour Sack', x: 366, y: 540, w: 116, h: 122, standX: 424 },
  { id: 'oven', label: 'The Oven', x: 1000, y: 330, w: 240, h: 250, standX: 1120 },
];

export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

function star4(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
}

export function drawHotspots(ctx, t, hoverId, focusId) {
  for (const h of HOTSPOTS) {
    const active = h.id === hoverId || h.id === focusId;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 + h.x);
    const cx = h.x + h.w / 2;
    const top = h.y - 6;
    // Pulsing golden ring above the hotspot.
    ctx.save();
    ctx.globalAlpha = active ? 0.95 : 0.35 + 0.3 * pulse;
    ctx.strokeStyle = '#ffd66e';
    ctx.lineWidth = active ? 3 : 2;
    ctx.beginPath();
    ctx.ellipse(cx, top + 2, 26 + pulse * 4, 10 + pulse * 2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd66e';
    star4(ctx, cx, top - 16, 7 + pulse * 2);
    ctx.fill();
    ctx.restore();
    // Label on hover or keyboard focus.
    if (active) {
      ctx.save();
      ctx.font = 'bold 17px Georgia, serif';
      const w = ctx.measureText(h.label).width + 22;
      const lx = Math.max(8, Math.min(1280 - w - 8, cx - w / 2));
      const ly = Math.max(8, top - 52);
      ctx.fillStyle = 'rgba(28, 19, 12, 0.85)';
      ctx.beginPath();
      ctx.roundRect(lx, ly, w, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#ffe9b8';
      ctx.textAlign = 'center';
      ctx.fillText(h.label, lx + w / 2, ly + 18);
      ctx.restore();
    }
  }
}
