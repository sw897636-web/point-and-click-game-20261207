// Hotspots: the things in the scene that look usable. Each has a label, a
// rectangle, and a spot on the floor where Nibbles stands to use it. The
// glow pulses so the player can see at a glance what to click, and the
// cursor and label answer back on hover.

export const HOTSPOTS = [
  { id: 'pantry', label: 'Pantry Door', x: 42, y: 148, w: 176, h: 356, standX: 230 },
  { id: 'pip', label: 'Pip the Baker', x: 628, y: 330, w: 150, h: 230, standX: 780 },
  { id: 'sack', label: 'Flour Sack', x: 366, y: 540, w: 116, h: 122, standX: 424 },
  { id: 'oven', label: 'The Oven', x: 1000, y: 330, w: 240, h: 250, standX: 1120 },
  // Decor: clickable for one playful line each, no pulsing ring (quiet).
  // The spice shelf spans both rows, so the SALT and JAM jars on the
  // second shelf (y 238-300) answer back too.
  { id: 'window', label: 'Moonlit Window', x: 280, y: 70, w: 280, h: 230, standX: 420, quiet: true },
  { id: 'spice', label: 'Spice Jars', x: 1000, y: 96, w: 240, h: 204, standX: 1120, quiet: true },
  { id: 'candle', label: 'Candle', x: 930, y: 420, w: 46, h: 70, standX: 950, quiet: true },
  { id: 'lamp', label: 'Hanging Lamp', x: 690, y: 0, w: 80, h: 124, standX: 730, quiet: true },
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

export function drawHotspots(ctx, t, hoverId, focusId, tappedId, flashId) {
  for (const h of HOTSPOTS) {
    const active = h.id === hoverId || h.id === focusId || h.id === tappedId;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 + h.x);
    const cx = h.x + h.w / 2;
    const top = h.y - 6;
    if (!h.quiet) {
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
    }
    // Click flash: a bright outline around the hotspot the moment it is hit.
    if (flashId && h.id === flashId) {
      ctx.save();
      ctx.strokeStyle = '#fff3cf';
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.roundRect(h.x - 4, h.y - 4, h.w + 8, h.h + 8, 10);
      ctx.stroke();
      ctx.restore();
    }
    // Label on hover, keyboard focus, or tap (phones have no hover).
    // It hangs below the hotspot so it never covers painted signs
    // like the PANTRY board on the door.
    if (active) {
      ctx.save();
      ctx.font = 'bold 17px Georgia, serif';
      const w = ctx.measureText(h.label).width + 22;
      const lx = Math.max(8, Math.min(1280 - w - 8, cx - w / 2));
      const ly = Math.min(720 - 34, h.y + h.h + 8);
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
