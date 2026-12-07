// The Last Lighthouse — deterministic screenshot staging.
// ?shot=cover|talk|puzzle|solved&seed=1 sets the world to the named scene
// (a real state a short game reaches) and paints it, so the frame is what
// the game really looks like and the same seed always gives the same frame.
import { MARLOWE, MARLOWE_CHOICES } from './story.js';

// A fixed animation time for shots: rain, sea and flames freeze identically.
export const SHOT_TIME = 3.0;

function baseState(world) {
  const s = world.state;
  s.wren.targetX = null;
  s.pending = null;
  s.sayQueue.length = 0;
  s.selected = null;
  s.sfx.length = 0;
  s.glowBoost = null;
  return s;
}

function stageCover(world, dialogue) {
  const s = baseState(world);
  s.scene = 'lamp';
  s.wren.x = 560;
  s.wren.facing = 1;
  // Wren has already met Marlowe (key) and opened the oil store (can):
  // the cover must show character + 3 usable hotspots + a dialogue line
  // + an inventory strip with 2 objects, all in one frame.
  s.flags.talkedMarlowe = true;
  s.flags.hasKey = true;
  s.flags.oilStoreOpen = true;
  s.flags.hasOil = true;
  s.inventory = ['brass-key', 'oil-can'];
  s.glowBoost = new Set(['great-lamp', 'lens-crank', 'drawer']);
  dialogue.stage('Marlowe', MARLOWE[0], null);
  return { screen: 'play' };
}

function stageTalk(world, dialogue) {
  const s = baseState(world);
  s.scene = 'study';
  s.wren.x = 620;
  s.wren.facing = -1;
  s.flags.talkedMarlowe = true;
  s.flags.hasKey = true;
  s.flags.chartTaken = true;
  s.inventory = ['brass-key', 'tide-chart'];
  dialogue.stage('Marlowe', MARLOWE[1], MARLOWE_CHOICES);
  return { screen: 'play' };
}

function stagePuzzle(world, dialogue) {
  const s = baseState(world);
  s.scene = 'boathouse';
  s.wren.x = 760;
  s.wren.facing = 1;
  // The fish has just been given: Pip wheels up to the rafters, the loose
  // board glows, and the spare wick is already in Wren's hand.
  s.flags.talkedMarlowe = true;
  s.flags.hasKey = true;
  s.flags.oilStoreOpen = true;
  s.flags.hasOil = true;
  s.flags.fishTaken = true;
  s.flags.pipFed = true;
  s.flags.boardOpen = true;
  s.flags.hasWick = true;
  s.pipFlying = true;
  s.pipTimer = 0.8;
  s.inventory = ['dried-fish', 'spare-wick'];
  s.glowBoost = new Set(['loose-board', 'pip']);
  dialogue.stage('Wren', "Good boy, Pip. Now — what's under this board?", null);
  return { screen: 'play' };
}

function stageSolved(world, dialogue) {
  const s = baseState(world);
  s.scene = 'lamp';
  s.wren.x = 560;
  s.wren.facing = 1;
  // Everything is done: oil in, wick fitted, lamp burning, beam sweeping,
  // the Meridian turning away, full inventory on the strip.
  s.flags.talkedMarlowe = true;
  s.flags.hasKey = true;
  s.flags.oilStoreOpen = true;
  s.flags.hasOil = true;
  s.flags.fishTaken = true;
  s.flags.pipFed = true;
  s.flags.boardOpen = true;
  s.flags.hasWick = true;
  s.flags.drawerOpened = true;
  s.flags.hasFlint = true;
  s.flags.oilFilled = true;
  s.flags.wickFitted = true;
  s.flags.lampLit = true;
  s.flags.won = true;
  s.inventory = ['brass-key', 'oil-can', 'spare-wick', 'flint-striker', 'dried-fish', 'tide-chart'];
  dialogue.stage('Marlowe', MARLOWE[4], null);
  return { screen: 'play' };
}

export function stageShot(name, world, dialogue) {
  if (name === 'talk') return stageTalk(world, dialogue);
  if (name === 'puzzle') return stagePuzzle(world, dialogue);
  if (name === 'solved') return stageSolved(world, dialogue);
  return stageCover(world, dialogue);
}
