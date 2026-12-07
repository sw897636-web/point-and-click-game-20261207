// Dialogue: a parchment box at the bottom of the screen. Lines queue up and
// the player clicks to advance. Pip remembers what the player did, so her
// lines change after each step of the story.

import { S } from './state.js';
import { playSound } from './audio.js';

const box = document.getElementById('dialogue');
const speakerEl = document.getElementById('speaker');
const textEl = document.getElementById('dialogue-text');

let queue = [];

// When the current line was first shown (performance.now ms). A keep
// line must stay on screen at least a second before any click can
// advance past it, so the player actually reads the key reveal.
let shownAt = 0;

export function dialogueActive() {
  return queue.length > 0;
}

// True while a line that must be read is still queued: the key-reveal
// lines carry keep, and clicking another hotspot must not wipe them.
export function dialogueLocked() {
  return queue.some((line) => line.keep);
}

export function currentSpeaker() {
  return queue.length ? queue[0].speaker : null;
}

export function say(speaker, text) {
  queue.push({ speaker, text });
  showCurrent();
}

export function sayLines(lines) {
  for (const line of lines) queue.push(line);
  showCurrent();
}

function showCurrent() {
  if (queue.length === 0) {
    box.classList.add('hidden');
    return;
  }
  const line = queue[0];
  speakerEl.textContent = line.speaker;
  textEl.textContent = line.text;
  box.classList.remove('hidden');
  shownAt = performance.now();
}

// True while the current line is a keep line shown less than a second
// ago: the player has not yet had a fair chance to read it.
export function advanceGuarded() {
  const line = queue[0];
  return !!(line && line.keep && performance.now() - shownAt < 1000);
}

export function advanceDialogue() {
  if (queue.length === 0) return false;
  if (advanceGuarded()) return false;
  queue.shift();
  playSound('click');
  showCurrent();
  return true;
}

export function clearDialogue() {
  queue = [];
  box.classList.add('hidden');
}

// Pip's lines: she remembers the story so far, and quotes her own voice.
// She will not say where the key is until she has had a croissant:
// food first, memory second — that is the rule of the bakery.
export function pipGreeting() {
  if (!S.talked) {
    S.talked = true;
    return [
      { speaker: 'Pip', text: 'You are late, little whiskers. I am Pip, the baker here — the moon-bread will not rise without moon-flour, and the pantry is locked tight as a jam jar.' },
      { speaker: 'Pip', text: 'The key? It is... somewhere. My head is all flour and no memory tonight. I have not eaten since the morning batch.' },
      { speaker: 'Nibbles', text: '...You want a croissant, don\'t you.' },
      { speaker: 'Pip', text: 'I would not say no to a warm croissant. Food first, memory second. That is the rule of the bakery.' },
    ];
  }
  if (S.baked) return [{ speaker: 'Pip', text: 'Golden as sunrise! You did it, little baker. Grandma would be proud.' }];
  if (S.hasFlour) return [{ speaker: 'Pip', text: 'There it is — moon-flour, glowing like a firefly. Into the oven with it, quick!' }];
  if (S.pantryOpen) return [{ speaker: 'Pip', text: 'The pantry is open! The moon-flour is inside, in the blue jar. Take it!' }];
  if (S.hasKey) return [{ speaker: 'Pip', text: 'You found it! Quick paws. Now unlock the pantry before the moon sets.' }];
  if (S.fedPip) return [{ speaker: 'Pip', text: 'Now I remember! The pantry key — I hid it in the flour sack, where no mouse would ever look.', keep: true }];
  return [{ speaker: 'Pip', text: 'My stomach is doing the kneading now. A warm croissant would fix my memory, I think.' }];
}
