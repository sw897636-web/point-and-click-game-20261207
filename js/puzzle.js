// The story chain: puzzles solved from the story, never by combining
// everything with everything. Talk to Pip, find the key in the flour sack,
// unlock the pantry, take the moon-flour, bake the moon-bread. Pip
// remembers each step, and her lines change with it.

import { S } from './state.js';
import { say, sayLines, pipGreeting, clearDialogue } from './dialogue.js';
import { addItem, hasItem, removeItem } from './inventory.js';
import { playSound } from './audio.js';
import { setObjective, showWin } from './hud.js';

function finishBake() {
  S.baked = true;
  addItem('bread');
  playSound('bake');
  sayLines([
    { speaker: 'Oven', text: 'The oven hums a low, happy song. Something golden is rising inside.' },
    { speaker: 'Pip', text: 'Golden as sunrise! You did it, little baker. Grandma would be proud.' },
  ]);
  setObjective('The moon-bread is baked. The bakery is saved!');
  setTimeout(() => {
    if (!S.won) {
      S.won = true;
      clearDialogue();
      playSound('win');
      const seconds = Math.round((Date.now() - S.startedAt) / 1000);
      showWin(S.clicks, seconds);
    }
  }, 2600);
}

export function onHotspot(id) {
  if (id === 'pip') {
    playSound('talk');
    sayLines(pipGreeting());
    if (!S.hasKey) setObjective('Pip hid the pantry key in the flour sack. Search it.');
    return;
  }
  if (id === 'sack') {
    if (!S.hasKey) {
      S.hasKey = true;
      addItem('key');
      playSound('pickup');
      sayLines([
        { speaker: 'Nibbles', text: 'Something jingles in the flour... a small brass key! It smells faintly of cinnamon.' },
        { speaker: 'Pip', text: 'You found it! Quick paws. Now unlock the pantry before the moon sets.' },
      ]);
      setObjective('You found the brass key. Unlock the pantry door.');
    } else {
      playSound('click');
      say('Nibbles', 'Just flour now. Soft, white, and full of yesterday’s key-shaped hole.');
    }
    return;
  }
  if (id === 'pantry') {
    if (!S.pantryOpen) {
      playSound('error');
      sayLines([
        { speaker: 'Pantry', text: 'Locked. The padlock rattles and holds fast.' },
        { speaker: 'Pip', text: S.hasKey ? 'You have the key! Click the pantry again with the key selected.' : 'The padlock wants its brass key. I hid it in the flour sack.' },
      ]);
      return;
    }
    if (!S.hasFlour) {
      S.hasFlour = true;
      addItem('flour');
      playSound('pickup');
      sayLines([
        { speaker: 'Nibbles', text: 'There it is — the blue jar, glowing like a firefly. Moon-flour!' },
        { speaker: 'Pip', text: 'Into the oven with it, quick! The moon is already sliding down the sky.' },
      ]);
      setObjective('Moon-flour in paw! Bake it in the oven.');
    } else {
      playSound('click');
      say('Nibbles', 'The pantry stands open, empty but for the smell of cinnamon and old jam.');
    }
    return;
  }
  if (id === 'oven') {
    if (S.hasFlour && !S.baked) {
      removeItem('flour');
      finishBake();
      return;
    }
    if (S.baked) {
      playSound('click');
      say('Pip', 'The oven ticks as it cools. The moon-bread smells like every good morning at once.');
      return;
    }
    playSound('click');
    say('Oven', 'The oven hums warm and patient. It is waiting for moon-flour, and nothing else will do.');
  }
}

export function useItemOn(itemId, hotspotId) {
  if (itemId === 'key' && hotspotId === 'pantry') {
    if (S.pantryOpen) {
      playSound('click');
      say('Nibbles', 'The pantry is already open. The key has done its work.');
      return;
    }
    S.pantryOpen = true;
    playSound('unlock');
    sayLines([
      { speaker: 'Pantry', text: 'Click. The padlock springs open like a held breath let out.' },
      { speaker: 'Pip', text: 'The pantry is open! The moon-flour is inside, in the blue jar. Take it!' },
    ]);
    setObjective('The pantry is open. Take the moon-flour.');
    return;
  }
  if (itemId === 'flour' && hotspotId === 'oven') {
    removeItem('flour');
    finishBake();
    return;
  }
  if (itemId === 'croissant' && hotspotId === 'pip') {
    if (!S.fedPip) {
      S.fedPip = true;
      removeItem('croissant');
      playSound('pickup');
      sayLines([
        { speaker: 'Pip', text: 'Oh! For me? ...Mm. Buttery. Crisp. You may stay, little whiskers. You may definitely stay.' },
        { speaker: 'Nibbles', text: 'Worth it. Totally worth it.' },
      ]);
    } else {
      say('Pip', 'You already fed me once, and I am still thinking about that croissant.');
    }
    return;
  }
  if (itemId === 'croissant' && hotspotId === 'oven') {
    if (!S.toasted) {
      S.toasted = true;
      playSound('bake');
      say('Oven', 'The croissant comes out toasted, crackling, twice as golden. Pip pretends not to notice.');
    } else {
      say('Oven', 'One toasted croissant is plenty. The oven has moon-bread to think about.');
    }
    return;
  }
  if (itemId === 'note' && hotspotId === 'pip') {
    playSound('talk');
    sayLines([
      { speaker: 'Pip', text: 'Grandma’s handwriting! "Moon-flour, warm hands, patience." She always underlined patience twice.' },
      { speaker: 'Pip', text: 'So: find the moon-flour first. The pantry key is in the flour sack.' },
    ]);
    return;
  }
  if (itemId === 'note' && hotspotId === 'oven') {
    say('Nibbles', 'The recipe says moon-flour, not paper. The oven agrees.');
    return;
  }
  playSound('error');
  const names = { note: 'the note', croissant: 'the croissant', key: 'the key', flour: 'the moon-flour', bread: 'the moon-bread' };
  const places = { pip: 'Pip', sack: 'the flour sack', pantry: 'the pantry', oven: 'the oven' };
  say('Nibbles', 'Using ' + (names[itemId] || 'that') + ' on ' + (places[hotspotId] || 'that') + ' does nothing at all. The bakery watches, unimpressed.');
}

export function useItemOnNothing(itemId) {
  playSound('click');
  const names = { note: 'the note', croissant: 'the croissant', key: 'the key', flour: 'the moon-flour', bread: 'the moon-bread' };
  say('Nibbles', 'Nibbles waves ' + (names[itemId] || 'it') + ' at the empty air. The empty air is not impressed.');
}

export function hasWon() {
  return S.won;
}
