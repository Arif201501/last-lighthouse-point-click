// The Last Lighthouse — boot and the one loop.
// The world advances in fixed 1/60 s steps; the renderer paints what is there.
// ?seed=N fixes the deterministic pattern. ?shot=cover|talk|puzzle|solved
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { FIELD, STEP, createRandom } from './config.js';
import { createWorld } from './world.js';
import { createDialogue } from './dialogue.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { SHOT_TIME, stageShot } from './shots.js';
import { playSfx } from './audio.js';
import { INTRO_LINE } from './story.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const status = document.getElementById('status');
const world = createWorld(seed);
const dialogue = createDialogue(world);
const renderer = createRenderer(canvas);
const input = createInput(canvas, world, dialogue);
// Seeded rain/sea pattern: the same seed always draws the same frame.
const rand = Array.from({ length: 64 }, () => createRandom(seed)());

function announce(message) {
  status.textContent = message;
}

function drainSfx() {
  const queue = world.state.sfx;
  while (queue.length > 0) playSfx(queue.shift());
}

function runShot(name) {
  stageShot(name, world, dialogue);
  const d = dialogue.current();
  let painted = 0;
  function paint() {
    renderer.draw(world.state, d, input, SHOT_TIME, rand);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      world.update(STEP);
      dialogue.update(STEP);
      accumulator -= STEP;
    }
    drainSfx();
    renderer.draw(world.state, dialogue.current(), input, world.state.time, rand);
  }

  // Opening line: the lamp is dead, the tide is coming. Then play.
  world.say(INTRO_LINE.speaker, INTRO_LINE.text);
  announce('The Last Lighthouse. Click a glowing marker to walk there and act.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
