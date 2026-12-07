// Heads-up display: the objective line, the win card and the toolbar buttons.
// Pure DOM writes; the canvas never draws text the player must read.

const objectiveEl = document.getElementById('objective');
const winEl = document.getElementById('win');
const winStatsEl = document.getElementById('win-stats');
const muteBtn = document.getElementById('mute-btn');

export function setObjective(text) {
  objectiveEl.textContent = text;
}

export function showWin(clicks, seconds) {
  winStatsEl.textContent = 'Baked in ' + clicks + ' clicks and ' + seconds + ' seconds. Pip gives you the golden whisk.';
  winEl.classList.remove('hidden');
}

export function hideWin() {
  winEl.classList.add('hidden');
}

export function setMuteLabel(muted) {
  muteBtn.textContent = muted ? 'Sound: off' : 'Sound: on';
}
