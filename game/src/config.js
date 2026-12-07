// The Last Lighthouse — tuning, palette and scene geometry.
// Logical field 1280x720, drawn from code only (no external assets).
export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const WREN_SPEED = 280; // px per second, walk to a hotspot then act
export const FLOOR_Y = 560; // the line Wren walks on in every scene
export const DIALOGUE_H = 108; // dialogue box height above the inventory strip
export const STRIP_H = 64; // inventory strip height at the bottom

// Dusk palette: deep indigo sea and sky, amber lamp light, teal and rust accents.
export const PALETTE = {
  skyTop: '#1b2340',
  skyMid: '#2c3a63',
  skyLow: '#4a4a72',
  sea: '#16283e',
  seaLight: '#24455f',
  stone: '#3d3a4d',
  stoneDark: '#2c2940',
  wood: '#5a3d28',
  woodDark: '#3e2a1b',
  woodLight: '#7a5233',
  brass: '#d9a441',
  brassDark: '#9a7426',
  amber: '#ffb347',
  amberHot: '#ffd27a',
  lampGlow: '#ffcf6e',
  teal: '#3f8f8a',
  rust: '#b4552d',
  paper: '#e8dcc0',
  ink: '#2a2118',
  wrenYellow: '#f2c230',
  wrenScarf: '#c0392b',
  navy: '#22375e',
  beard: '#e8e4da',
  gullWhite: '#f2f2ec',
  gullGrey: '#9aa0a8',
  hud: '#101527',
  hudText: '#e8dcc0',
  glow: '#ffd27a',
};

// Hotspot rectangles per scene (logical coordinates). Each hotspot has an id used
// by world.js (behaviour) and story.js (text). Doors change scene.
export const HOTSPOTS = {
  lamp: [
    { id: 'great-lamp', x: 540, y: 80, w: 200, h: 260 },
    { id: 'lens-crank', x: 770, y: 300, w: 90, h: 110 },
    { id: 'drawer', x: 170, y: 470, w: 150, h: 110 },
    { id: 'oil-gauge', x: 600, y: 345, w: 80, h: 65 },
    { id: 'logbook', x: 970, y: 470, w: 140, h: 95 },
    { id: 'stairs-down', x: 55, y: 410, w: 115, h: 230 },
  ],
  study: [
    { id: 'marlowe', x: 420, y: 270, w: 160, h: 290 },
    { id: 'tide-chart', x: 690, y: 135, w: 190, h: 135 },
    { id: 'oil-store', x: 1030, y: 250, w: 130, h: 310 },
    { id: 'bookshelf', x: 85, y: 175, w: 165, h: 290 },
    { id: 'window', x: 1035, y: 85, w: 125, h: 145 },
    { id: 'door-lamp', x: 55, y: 410, w: 115, h: 230 },
    { id: 'door-boathouse', x: 1185, y: 410, w: 90, h: 230 },
  ],
  boathouse: [
    { id: 'loose-board', x: 550, y: 480, w: 190, h: 60 },
    { id: 'pip', x: 810, y: 170, w: 120, h: 100 },
    { id: 'rowboat', x: 110, y: 420, w: 270, h: 190 },
    { id: 'tide-bell', x: 1075, y: 115, w: 95, h: 135 },
    { id: 'fishing-net', x: 975, y: 475, w: 165, h: 125 },
    { id: 'lantern', x: 295, y: 85, w: 75, h: 105 },
    { id: 'door-study', x: 55, y: 410, w: 115, h: 230 },
  ],
};

// Where Wren stands when she arrives at a hotspot (walk target x).
export const HOTSPOT_STAND_X = {
  'great-lamp': 640, 'lens-crank': 800, drawer: 245, 'oil-gauge': 640,
  logbook: 1040, 'stairs-down': 112, marlowe: 520, 'tide-chart': 785,
  'oil-store': 1095, bookshelf: 167, window: 1097, 'door-lamp': 112,
  'door-boathouse': 1190, 'loose-board': 645, pip: 870, rowboat: 245,
  'tide-bell': 1122, 'fishing-net': 1057, lantern: 332, 'door-study': 112,
};

// The six inventory items. `icon` names the shape render.js draws in the strip.
export const ITEMS = {
  'brass-key': { name: 'Brass Key', icon: 'key' },
  'oil-can': { name: 'Oil Can', icon: 'can' },
  'spare-wick': { name: 'Spare Wick', icon: 'wick' },
  'flint-striker': { name: 'Flint Striker', icon: 'flint' },
  'dried-fish': { name: 'Dried Fish', icon: 'fish' },
  'tide-chart': { name: 'Tide Chart', icon: 'chart' },
};
export const ITEM_ORDER = ['brass-key', 'oil-can', 'spare-wick', 'flint-striker', 'dried-fish', 'tide-chart'];

// Scene display names for the HUD.
export const SCENE_NAMES = {
  lamp: 'Lamp Room',
  study: "Keeper's Study",
  boathouse: 'Boathouse',
};

// The narrative deadline the whole game races: the Meridian passes the rocks at 04:00.
export const TIDE_DEADLINE = '04:00';

// Dialogue box geometry (shared by input hit-testing and render drawing).
export const DIALOGUE_BOX = { x: 40, y: FIELD.height - STRIP_H - DIALOGUE_H, w: 1200, h: DIALOGUE_H };
export function choiceRect(index) {
  return { x: 920, y: DIALOGUE_BOX.y + 14 + index * 42, w: 300, h: 34 };
}
// Inventory strip slot geometry (shared by input and render).
export function stripSlotRect(index) {
  const slotW = 92;
  const startX = (FIELD.width - ITEM_ORDER.length * slotW) / 2;
  return { x: startX + index * slotW, y: FIELD.height - STRIP_H + 6, w: 84, h: 52 };
}

// Deterministic pseudo-random from a seed (mulberry32): rain, sea sparkle and the
// gull's perch all derive from this, so a shot with a fixed seed is pixel-stable.
export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
