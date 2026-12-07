// The Midnight Bakery — boot, game loop and input. Click to walk: Nibbles
// scampers to the spot and uses what he finds there. Tab cycles the
// hotspots, Enter uses one, 1-5 picks an inventory item, M mutes, R restarts.

import { S, resetState } from './state.js';
import { drawBack, drawCounterFront, drawFlourSack } from './scene.js';
import { drawPip, drawNibbles, updateNibbles } from './characters.js';
import { HOTSPOTS, hotspotAt, drawHotspots } from './hotspots.js';
import { dialogueActive, advanceDialogue, clearDialogue } from './dialogue.js';
import { renderInventory, clearSelection } from './inventory.js';
import { onHotspot, useItemOn, useItemOnNothing } from './puzzle.js';
import { playSound, toggleMute, isMuted } from './audio.js';
import { setObjective, hideWin, setMuteLabel } from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const titleCard = document.getElementById('title-card');
const startBtn = document.getElementById('start-btn');
const dialogueBox = document.getElementById('dialogue');
const muteBtn = document.getElementById('mute-btn');
const restartBtn = document.getElementById('restart-btn');
const playAgainBtn = document.getElementById('play-again-btn');

const W = 1280;
const H = 720;

let lastTs = 0;

function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0);
  lastTs = ts;
  const t = ts / 1000;
  updateNibbles(dt);
  drawBack(ctx, t);
  drawPip(ctx, t);
  drawCounterFront(ctx, t);
  drawNibbles(ctx, t);
  drawFlourSack(ctx, t);
  drawHotspots(ctx, t, S.hoverHotspot, S.focusHotspot);
  requestAnimationFrame(frame);
}

// Walk Nibbles to a floor spot, then run the action when he arrives.
function walkTo(x, action) {
  const n = S.nibbles;
  n.targetX = Math.max(60, Math.min(1220, x));
  n.walking = true;
  S.pendingAction = action || null;
  if (Math.abs(n.targetX - n.x) < 4) {
    n.walking = false;
    if (S.pendingAction) {
      const a = S.pendingAction;
      S.pendingAction = null;
      a();
    }
  }
}

function canvasPos(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('click', (ev) => {
  if (!S.started) return;
  S.clicks++;
  if (dialogueActive()) {
    advanceDialogue();
    return;
  }
  const pos = canvasPos(ev);
  const spot = hotspotAt(pos.x, pos.y);
  if (spot) {
    if (S.selectedItem) {
      const item = S.selectedItem;
      clearSelection();
      walkTo(spot.standX, () => useItemOn(item, spot.id));
    } else {
      playSound('click');
      walkTo(spot.standX, () => onHotspot(spot.id));
    }
    return;
  }
  if (S.selectedItem) {
    const item = S.selectedItem;
    clearSelection();
    walkTo(pos.x, () => useItemOnNothing(item));
    return;
  }
  playSound('click');
  walkTo(pos.x, null);
});

canvas.addEventListener('mousemove', (ev) => {
  if (!S.started) return;
  const pos = canvasPos(ev);
  const spot = hotspotAt(pos.x, pos.y);
  const id = spot ? spot.id : null;
  if (id !== S.hoverHotspot) {
    S.hoverHotspot = id;
    canvas.style.cursor = id ? 'pointer' : 'default';
  }
});

canvas.addEventListener('mouseleave', () => {
  S.hoverHotspot = null;
  canvas.style.cursor = 'default';
});

dialogueBox.addEventListener('click', (ev) => {
  ev.stopPropagation();
  advanceDialogue();
});

function restart() {
  resetState();
  clearDialogue();
  hideWin();
  renderInventory();
  setObjective('Find the moon-flour. Bake the moon-bread before dawn.');
  setMuteLabel(isMuted());
}

restartBtn.addEventListener('click', () => {
  if (!S.started) return;
  restart();
});

playAgainBtn.addEventListener('click', () => {
  restart();
});

muteBtn.addEventListener('click', () => {
  setMuteLabel(toggleMute());
});

startBtn.addEventListener('click', () => {
  S.started = true;
  titleCard.classList.add('hidden');
  playSound('talk');
  setObjective('Find the moon-flour. Bake the moon-bread before dawn.');
});

document.addEventListener('keydown', (ev) => {
  if (!S.started) {
    if (ev.key === 'Enter') startBtn.click();
    return;
  }
  if (ev.key === 'm' || ev.key === 'M') {
    setMuteLabel(toggleMute());
    return;
  }
  if (ev.key === 'r' || ev.key === 'R') {
    restart();
    return;
  }
  if (dialogueActive()) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      advanceDialogue();
    }
    return;
  }
  if (ev.key === 'Tab') {
    ev.preventDefault();
    const i = HOTSPOTS.findIndex((h) => h.id === S.focusHotspot);
    const next = HOTSPOTS[(i + 1) % HOTSPOTS.length];
    S.focusHotspot = next.id;
    return;
  }
  if (ev.key === 'Enter' && S.focusHotspot) {
    const spot = HOTSPOTS.find((h) => h.id === S.focusHotspot);
    if (spot) {
      if (S.selectedItem) {
        const item = S.selectedItem;
        clearSelection();
        walkTo(spot.standX, () => useItemOn(item, spot.id));
      } else {
        walkTo(spot.standX, () => onHotspot(spot.id));
      }
    }
    return;
  }
  if (ev.key === 'Escape') {
    clearSelection();
    S.focusHotspot = null;
    return;
  }
  const digit = parseInt(ev.key, 10);
  if (digit >= 1 && digit <= S.inventory.length) {
    const id = S.inventory[digit - 1];
    const slot = document.querySelector('.inv-slot[data-item="' + id + '"]');
    if (slot) slot.click();
  }
});

// Expose a tiny handle for screenshot runs: ?shot=open starts past the
// title card so a headless browser can capture the scene directly.
if (new URLSearchParams(window.location.search).get('shot') === 'open') {
  S.started = true;
  titleCard.classList.add('hidden');
}

renderInventory();
requestAnimationFrame(frame);
