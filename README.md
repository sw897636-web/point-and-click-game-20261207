[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/sw897636-web/point-and-click-game-20261207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/sw897636-web/point-and-click-game-20261207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Midnight Bakery — a point-and-click adventure

A tiny original point-and-click adventure for [make.fun's best point-and-click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Pip the cat baker needs moon-flour before dawn, and the pantry is locked
tight as a jam jar. Play Nibbles, her small mouse apprentice: talk to Pip,
read Grandma's note, trade Pip a warm croissant for her memory, search the
flour sack for the key she hid there, unlock the pantry, and bake the
moon-bread in the glowing oven. Pip remembers everything you do, and her
lines change with it.

## How to play

Open `game/index.html` in a desktop browser (or play it
[on GitHub Pages](https://sw897636-web.github.io/point-and-click-game-20261207/)).
No build step, no network requests: every file the game loads lives under
`game/`.

- **Click** the floor to walk. **Click** a glowing hotspot to use it.
  Nibbles scampers over and does the thing at once.
- **Click** an inventory item to select it, then click a hotspot to use it
  there. The strip starts with two objects: Grandma's note (click it to
  read her hint) and a warm croissant.
- **Click** a dialogue box to keep talking — or click a hotspot mid-talk to
  close the talk and do that thing at once. **Tab** cycles the hotspots,
  **Enter** uses one, **1–5** picks an inventory item, **M** mutes, **R**
  restarts.

## What is in here

- `game/` — the playable game as static files: `index.html`, `css/style.css`,
  and one small module per job under `js/` (scene, characters, hotspots,
  dialogue, inventory, puzzle, audio, hud, state, boot).
- `main.ts` — the hand-in program: it copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` with the vendored make.fun
  library.
- `vendor/makefun-game.ts` — the kit's library, copied unchanged.
- `screenshots/` — four real renders of the game's own code.

All art and sound are drawn and synthesized in code (canvas painting and
WebAudio oscillators). Nothing is copied from any commercial game.

## License

MIT. See `LICENSE`.
