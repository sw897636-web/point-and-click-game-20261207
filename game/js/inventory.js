// Inventory: the strip at the bottom of the screen. It starts with two
// objects (Grandma's note and a warm croissant), as a point-and-click game
// should. Click an item to select it, then click a hotspot to use it on.
// Icons are tiny inline SVGs drawn here, so the game loads no image files.

import { S } from './state.js';
import { say } from './dialogue.js';

export const ITEMS = {
  note: {
    name: "Grandma's Note",
    desc: 'A recipe in looping handwriting: moon-flour, warm hands, patience.',
    svg: '<svg viewBox="0 0 40 40"><rect x="8" y="5" width="24" height="30" rx="2" fill="#fff6dd" stroke="#b98a3e" stroke-width="2"/><line x1="13" y1="13" x2="27" y2="13" stroke="#8a6a2f" stroke-width="2"/><line x1="13" y1="19" x2="27" y2="19" stroke="#8a6a2f" stroke-width="2"/><line x1="13" y1="25" x2="22" y2="25" stroke="#8a6a2f" stroke-width="2"/><circle cx="27" cy="30" r="3" fill="#c0392b"/></svg>',
  },
  croissant: {
    name: 'Warm Croissant',
    desc: 'Still warm from the morning batch. Buttery. Suspiciously tempting.',
    svg: '<svg viewBox="0 0 40 40"><path d="M6 26 Q20 4 34 26 Q27 20 20 24 Q13 20 6 26 Z" fill="#e8a94e" stroke="#a35c00" stroke-width="2"/><path d="M14 20 Q20 12 26 20" fill="none" stroke="#a35c00" stroke-width="1.6"/></svg>',
  },
  key: {
    name: 'Brass Key',
    desc: 'Small, brass, warm from the flour. It smells faintly of cinnamon.',
    svg: '<svg viewBox="0 0 40 40"><circle cx="13" cy="14" r="6" fill="none" stroke="#d9a441" stroke-width="3"/><rect x="17" y="18" width="4" height="14" fill="#d9a441" transform="rotate(-38 19 25)"/><rect x="24" y="28" width="6" height="3" fill="#d9a441" transform="rotate(-38 27 29)"/><rect x="28" y="24" width="6" height="3" fill="#d9a441" transform="rotate(-38 31 25)"/></svg>',
  },
  flour: {
    name: 'Moon-Flour',
    desc: 'It glows faintly blue, like a firefly caught in a jar. Do not sneeze.',
    svg: '<svg viewBox="0 0 40 40"><path d="M11 14 Q20 8 29 14 L31 32 Q20 37 9 32 Z" fill="#f3ead2" stroke="#b98a3e" stroke-width="2"/><path d="M20 12 Q23 18 20 23 Q17 18 20 12 Z" fill="#ffd66e"/><circle cx="15" cy="28" r="1.4" fill="#8a6a2f"/><circle cx="25" cy="28" r="1.4" fill="#8a6a2f"/></svg>',
  },
  bread: {
    name: 'Moon-Bread',
    desc: 'Golden, glowing, still singing softly. The bakery is saved.',
    svg: '<svg viewBox="0 0 40 40"><ellipse cx="20" cy="24" rx="14" ry="9" fill="#e8a94e" stroke="#a35c00" stroke-width="2"/><path d="M14 18 Q20 12 26 18" fill="none" stroke="#a35c00" stroke-width="1.6"/><path d="M20 15 Q24 19 20 23 Q16 19 20 15 Z" fill="#ffe9b8"/></svg>',
  },
};

const strip = document.getElementById('inventory');

export function inventoryItems() {
  return S.inventory;
}

export function hasItem(id) {
  return S.inventory.includes(id);
}

export function addItem(id, fromCanvas) {
  if (!S.inventory.includes(id)) {
    S.inventory.push(id);
    renderInventory();
    // Ceremony: the picked-up thing flies from the scene into its slot.
    if (fromCanvas) flyToInventory(id, fromCanvas);
  }
}

// A small ghost of the item arcs from a canvas point (1280x720 coords)
// into its inventory slot, then fades away.
function flyToInventory(id, fromCanvas) {
  const page = document.getElementById('page');
  const canvas = document.getElementById('game');
  const slot = document.querySelector('.inv-slot[data-item="' + id + '"]');
  if (!page || !canvas || !slot || !ITEMS[id]) return;
  const pageRect = page.getBoundingClientRect();
  const canvasRect = canvas.getBoundingClientRect();
  const slotRect = slot.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'fly-item';
  el.innerHTML = ITEMS[id].svg;
  const startX = canvasRect.left - pageRect.left + (fromCanvas.x / 1280) * canvasRect.width;
  const startY = canvasRect.top - pageRect.top + (fromCanvas.y / 720) * canvasRect.height;
  const endX = slotRect.left - pageRect.left + slotRect.width / 2;
  const endY = slotRect.top - pageRect.top + slotRect.height / 2;
  el.style.left = (startX - 20) + 'px';
  el.style.top = (startY - 20) + 'px';
  page.appendChild(el);
  requestAnimationFrame(() => {
    el.style.left = (endX - 20) + 'px';
    el.style.top = (endY - 20) + 'px';
    el.style.transform = 'scale(0.6) rotate(12deg)';
    el.style.opacity = '0.15';
  });
  setTimeout(() => el.remove(), 750);
}

export function removeItem(id) {
  const i = S.inventory.indexOf(id);
  if (i >= 0) S.inventory.splice(i, 1);
  if (S.selectedItem === id) S.selectedItem = null;
  renderInventory();
}

export function selectItem(id) {
  S.selectedItem = S.selectedItem === id ? null : id;
  renderInventory();
}

export function clearSelection() {
  S.selectedItem = null;
  renderInventory();
}

export function renderInventory() {
  strip.innerHTML = '';
  for (const id of S.inventory) {
    const item = ITEMS[id];
    const slot = document.createElement('div');
    slot.className = 'inv-slot' + (S.selectedItem === id ? ' selected' : '');
    slot.title = item.name + ' — ' + item.desc;
    slot.dataset.item = id;
    slot.innerHTML = item.svg + '<span class="inv-name">' + item.name + '</span>';
    slot.addEventListener('click', (ev) => {
      ev.stopPropagation();
      // Grandma's note is readable: clicking it shows her hint, which is
      // the clue that a croissant loosens Pip's memory. Read it in full
      // the first time, as a short reminder afterwards. It still selects,
      // so it can be used on things.
      if (id === 'note' && S.selectedItem !== 'note') {
        if (!S.noteRead) {
          S.noteRead = true;
          say('Grandma\'s Note', 'Moon-flour, warm hands, patience — and if Pip forgets where she put things, a warm croissant loosens her memory. She underlined patience twice.');
        } else {
          say('Grandma\'s Note', 'Moon-flour, warm hands, patience. And a warm croissant for Pip, apparently.');
        }
      }
      selectItem(id);
    });
    strip.appendChild(slot);
  }
}
