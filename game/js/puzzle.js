// The story chain: puzzles solved from the story, never by combining
// everything with everything. Talk to Pip, read Grandma's note, feed Pip
// a croissant so she remembers the key is in the flour sack, find the key,
// unlock the pantry, take the moon-flour, bake the moon-bread. Pip
// remembers each step, and her lines change with it.

import { S } from './state.js';
import { say, sayLines, pipGreeting, clearDialogue, dialogueActive } from './dialogue.js';
import { addItem, hasItem, removeItem } from './inventory.js';
import { playSound } from './audio.js';
import { setObjective, showWin } from './hud.js';

// The victory card waits until the final lines have been fully read:
// a fixed timer would cut Pip's last line short. The timer id lives in
// state so restart() can clear it — otherwise a restart inside the wait
// would pop the win card over the new game.
function scheduleWin(delayMs) {
  if (S.winTimer) clearTimeout(S.winTimer);
  S.winTimer = setTimeout(() => {
    S.winTimer = null;
    if (dialogueActive()) {
      scheduleWin(400);
      return;
    }
    if (!S.won) {
      S.won = true;
      playSound('win');
      const seconds = Math.round((Date.now() - (S.startedAt || Date.now())) / 1000);
      showWin(S.clicks, seconds);
    }
  }, delayMs);
}

function finishBake() {
  S.baked = true;
  S.ovenFlareUntil = Date.now() + 1400;
  addItem('bread', { x: 1120, y: 500 });
  playSound('bake');
  sayLines([
    { speaker: 'Oven', text: 'The oven hums a low, happy song. Something golden is rising inside.' },
    { speaker: 'Pip', text: 'Golden as sunrise! You did it, little baker. Grandma would be proud.' },
  ]);
  setObjective('The moon-bread is baked. The bakery is saved!');
  scheduleWin(2600);
}

export function onHotspot(id) {
  if (id === 'pip') {
    playSound('talk');
    // Once Pip has asked for the croissant, clicking her again without
    // it selected tells the player how to give it: take it out of the
    // bag first (click the croissant), then click her. Giving the
    // croissant is the one step that needs select-then-click, so it
    // gets its own hint instead of her generic hungry line.
    if (S.talked && !S.fedPip && hasItem('croissant')) {
      say('Nibbles', 'Pip is waiting for that croissant. I should take it out of my bag first — click the croissant, then click Pip.');
      return;
    }
    sayLines(pipGreeting());
    if (!S.fedPip) setObjective('Pip is too hungry to remember. A warm croissant might loosen her memory.');
    else if (!S.hasKey) setObjective('Pip remembered: the pantry key is in the flour sack. Search it.');
    return;
  }
  if (id === 'sack') {
    if (!S.fedPip) {
      playSound('click');
      say('Nibbles', 'Just a sack of flour. Soft, white, and not saying a word about any key.');
      return;
    }
    if (!S.hasKey) {
      S.hasKey = true;
      addItem('key', { x: 424, y: 600 });
      playSound('pickup');
      sayLines([
        { speaker: 'Nibbles', text: 'Something jingles in the flour... a small brass key! It smells faintly of cinnamon.', keep: true },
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
      // With the key in paw the pantry opens on a plain click: no manual
      // key selection, no lesson about it.
      if (S.hasKey) {
        S.pantryOpen = true;
        playSound('unlock');
        sayLines([
          { speaker: 'Pantry', text: 'Click. The padlock springs open like a held breath let out.' },
          { speaker: 'Pip', text: 'The pantry is open! The moon-flour is inside, in the blue jar. Take it!' },
        ]);
        setObjective('The pantry is open. Take the moon-flour.');
        return;
      }
      playSound('error');
      sayLines([
        { speaker: 'Pantry', text: 'Locked. The padlock rattles and holds fast.' },
        { speaker: 'Pip', text: 'Locked tight, and my memory is locked tighter. A warm croissant might shake it loose.' },
      ]);
      return;
    }
    if (!S.hasFlour) {
      S.hasFlour = true;
      addItem('flour', { x: 130, y: 330 });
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
  if (id === 'window') {
    playSound('click');
    say('Nibbles', 'The moon is doing its best impression of a dinner plate. It is winning.');
    return;
  }
  if (id === 'spice') {
    playSound('click');
    say('Nibbles', 'The spice jars argue in smells. Cinnamon is winning tonight.');
    return;
  }
  if (id === 'candle') {
    playSound('click');
    say('Nibbles', 'The candle gutters, then stands up straight again, pretending it meant to do that.');
    return;
  }
  if (id === 'lamp') {
    playSound('click');
    say('Nibbles', 'The lamp hums one low note. Somewhere above, a moth is having the time of its life.');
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
        { speaker: 'Pip', text: 'Now I remember! The pantry key — I hid it in the flour sack, where no mouse would ever look. Do not tell the mice.', keep: true },
        { speaker: 'Nibbles', text: '...I am a mouse.' },
      ]);
      setObjective('Pip remembered: the pantry key is in the flour sack. Search it.');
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
    say('Pip', 'Grandma’s handwriting! "Moon-flour, warm hands, patience." She always underlined patience twice. She never did write down where I put the key.');
    return;
  }
  if (itemId === 'note' && hotspotId === 'oven') {
    say('Nibbles', 'The recipe says moon-flour, not paper. The oven agrees.');
    return;
  }
  playSound('error');
  const names = { note: 'the note', croissant: 'the croissant', key: 'the key', flour: 'the moon-flour', bread: 'the moon-bread' };
  const places = { pip: 'Pip', sack: 'the flour sack', pantry: 'the pantry', oven: 'the oven', window: 'the window', spice: 'the spice jars', candle: 'the candle', lamp: 'the lamp' };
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
