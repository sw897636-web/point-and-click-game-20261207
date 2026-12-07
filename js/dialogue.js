// Dialogue: a parchment box at the bottom of the screen. Lines queue up and
// the player clicks to advance. Pip remembers what the player did, so her
// lines change after each step of the story.

import { S } from './state.js';
import { playSound } from './audio.js';

const box = document.getElementById('dialogue');
const speakerEl = document.getElementById('speaker');
const textEl = document.getElementById('dialogue-text');

let queue = [];

export function dialogueActive() {
  return queue.length > 0;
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
}

export function advanceDialogue() {
  if (queue.length === 0) return false;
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
export function pipGreeting() {
  if (!S.talked) {
    S.talked = true;
    return [
      { speaker: 'Pip', text: 'You are late, little whiskers. The moon-bread will not rise without moon-flour, and the pantry is locked tight as a jam jar.' },
      { speaker: 'Pip', text: 'The key? I hid it in the flour sack, where no mouse would ever look. Do not tell the mice.' },
      { speaker: 'Nibbles', text: '...I am a mouse.' },
      { speaker: 'Pip', text: 'Then hurry, before the moon sets. Check the flour sack.' },
    ];
  }
  if (S.baked) return [{ speaker: 'Pip', text: 'Golden as sunrise! You did it, little baker. Grandma would be proud.' }];
  if (S.hasFlour) return [{ speaker: 'Pip', text: 'There it is — moon-flour, glowing like a firefly. Into the oven with it, quick!' }];
  if (S.pantryOpen) return [{ speaker: 'Pip', text: 'The pantry is open! The moon-flour is inside, in the blue jar. Take it!' }];
  if (S.hasKey) return [{ speaker: 'Pip', text: 'You found it! Quick paws. Now unlock the pantry before the moon sets.' }];
  return [{ speaker: 'Pip', text: 'The key is in the flour sack. I hid it where no mouse would ever look.' }];
}
