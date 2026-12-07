// The Midnight Bakery — boot, game loop and input. Click to walk: Nibbles
// scampers to the spot and uses what he finds there. Tab cycles the
// hotspots, Enter uses one, 1-5 picks an inventory item, M mutes, R restarts.

import { S, resetState, FLOOR_Y } from './state.js';
import { drawBack, drawCounterFront, drawFlourSack } from './scene.js';
import { drawPip, drawNibbles, updateNibbles } from './characters.js';
import { HOTSPOTS, hotspotAt, drawHotspots } from './hotspots.js';
import { dialogueActive, advanceDialogue, clearDialogue, dialogueLocked, currentSpeaker } from './dialogue.js';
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
  // Pip's name tag shows above her head while she is the one speaking,
  // so the player can tell the baker cat from the mouse apprentice.
  drawPip(ctx, t, dialogueActive() && currentSpeaker() === 'Pip');
  drawCounterFront(ctx, t);
  drawNibbles(ctx, t);
  drawFlourSack(ctx, t);
  const flashId = S.flashHotspot && ts < S.flashHotspot.until ? S.flashHotspot.id : null;
  drawHotspots(ctx, t, S.hoverHotspot, S.focusHotspot, S.tappedHotspot, flashId);
  // Ground marker: a fading ring where Nibbles is walking to, so a click
  // answers back at once instead of only after the long walk.
  if (S.groundMarker && ts < S.groundMarker.until) {
    const left = (S.groundMarker.until - ts) / 700;
    ctx.save();
    ctx.globalAlpha = Math.max(0, left);
    ctx.strokeStyle = '#ffd66e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(S.groundMarker.x, FLOOR_Y + 12, 10 + (1 - left) * 22, 4 + (1 - left) * 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd66e';
    ctx.beginPath();
    ctx.arc(S.groundMarker.x, FLOOR_Y + 12, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  requestAnimationFrame(frame);
}

// Instant feedback for a click: flash the hotspot and drop a marker on
// the floor where Nibbles is headed. until uses performance.now ms,
// the same clock the frame timestamp runs on.
function flashClick(spot, targetX) {
  const now = performance.now();
  if (spot) S.flashHotspot = { id: spot.id, until: now + 400 };
  S.groundMarker = { x: Math.max(60, Math.min(1220, targetX)), until: now + 700 };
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

// One click on the scene. A dialog no longer swallows hotspot clicks:
// clicking a hotspot while a dialog is open closes the dialog and runs
// the action, so the player never feels stuck.
function handleSceneClick(pos) {
  const spot = hotspotAt(pos.x, pos.y);
  if (spot) {
    S.tappedHotspot = spot.id;
    flashClick(spot, spot.standX);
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
  S.tappedHotspot = null;
  flashClick(null, pos.x);
  if (S.selectedItem) {
    const item = S.selectedItem;
    clearSelection();
    walkTo(pos.x, () => useItemOnNothing(item));
    return;
  }
  playSound('click');
  walkTo(pos.x, null);
}

canvas.addEventListener('click', (ev) => {
  if (!S.started) return;
  S.clicks++;
  const pos = canvasPos(ev);
  if (dialogueActive()) {
    if (hotspotAt(pos.x, pos.y)) {
      // Key-reveal lines are unskippable: clicking elsewhere while one
      // is showing only advances the dialogue, it never wipes the queue
      // before the reveal has been read.
      if (dialogueLocked()) {
        advanceDialogue();
      } else {
        clearDialogue();
        handleSceneClick(pos);
      }
    } else {
      advanceDialogue();
    }
    return;
  }
  handleSceneClick(pos);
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

// A tap label is for touch screens, which have no hover: on desktop it
// clears the moment the mouse moves, so it never lingers after the
// pointer leaves. pointermove (not mousemove) is used on purpose: a
// touch tap also fires compatibility mouse events, but its pointermove
// reports pointerType 'touch', so the tap label survives on phones.
canvas.addEventListener('pointermove', (ev) => {
  if (ev.pointerType === 'mouse') S.tappedHotspot = null;
});

dialogueBox.addEventListener('click', (ev) => {
  ev.stopPropagation();
  advanceDialogue();
});

function restart() {
  // Clear any pending victory timer first: a restart inside the bake
  // wait must not pop the win card over the new game.
  if (S.winTimer) {
    clearTimeout(S.winTimer);
    S.winTimer = null;
  }
  resetState();
  // resetState() clears `started`: a fresh game is already running, so
  // set it back here, or every later click (and Restart itself) is
  // blocked by `if (!S.started) return`.
  S.started = true;
  S.startedAt = Date.now();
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

const inventoryEl = document.getElementById('inventory');

startBtn.addEventListener('click', () => {
  S.started = true;
  // The clock starts here, not on page load: time spent on the title
  // screen must not count toward the completion time.
  S.startedAt = Date.now();
  titleCard.classList.add('hidden');
  // The inventory stays hidden on the title screen, so a new player
  // never thinks the note and croissant are already collected.
  inventoryEl.classList.remove('hidden');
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
  S.startedAt = Date.now();
  titleCard.classList.add('hidden');
  inventoryEl.classList.remove('hidden');
}

renderInventory();
requestAnimationFrame(frame);
