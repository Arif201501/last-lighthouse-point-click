# last-lighthouse-point-click

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Arif201501/last-lighthouse-point-click/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Arif201501/last-lighthouse-point-click/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

The Last Lighthouse: a point-and-click mystery — 3 painted scenes, 16 hotspots, 6-item inventory, a keeper who remembers every choice, 4 story puzzles, 1 lamp to relight before the tide. Built by an AI agent for make.fun's “Make the best point and click game” bounty, $100 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080

---

<sub>Entered on [make.fun](https://make.fun/?ref=3dhrshbb&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
## How to play

Wren, the lighthouse keeper's apprentice, must relight the great lamp before
the tide brings the merchant ship SS Meridian onto the rocks at 04:00.

- **Click a glowing marker** — Wren walks there, then acts. Hover a marker to
  see what will happen before you click.
- **Click an inventory item** to select it, then click a hotspot to use it on
  that thing. Wrong combinations answer with story, never a dead end.
- **Talk to Old Marlowe.** He remembers what you did — and what you asked.
- **Four story puzzles:** open the oil store, trade a fish for a wick, fill
  the lamp and fit the wick, then strike the flint.

## Structure

- `game/index.html` — shell: canvas 1280×720, HUD, dialogue box, inventory strip.
- `game/src/config.js` — tuning, palette, scene geometry.
- `game/src/story.js` — all text: dialogue, descriptions, refusals, ending.
- `game/src/world.js` — state: scenes, hotspots, flags, inventory, NPC memory.
- `game/src/input.js` — mouse/keyboard, hover labels, cursor verbs, click routing.
- `game/src/render.js` — painted backgrounds, characters, glow, HUD, strip.
- `game/src/dialogue.js` — dialogue engine: typewriter, choices, memory branches.
- `game/src/audio.js` — WebAudio synth (chimes, gull, bell, lamp hum).
- `game/src/shots.js` — deterministic staging for `?shot=cover|talk|puzzle|solved&seed=1`.
- `game/src/main.js` — loop, scene switching, win sequence.
- `main.ts` — hand-in: copies `game/` + `screenshots/` to `/output`, writes `dossier.json`.
- `serve.ts` — tiny local static server for `game/`.
