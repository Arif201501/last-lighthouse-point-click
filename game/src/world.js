// The Last Lighthouse — world state and the rules that move it.
// One state object; every hotspot action is a small function on it.
// Wren walks to a hotspot first, then the pending action runs on arrival.
import { FLOOR_Y, HOTSPOTS, HOTSPOT_STAND_X, WREN_SPEED } from './config.js';
import {
  GIVE_FISH, INTRO_LINE, LAMP_LIT, LOOK, MARLOWE, MARLOWE_ASK_OIL,
  MARLOWE_ASK_OIL_AGAIN, MARLOWE_CHART, MARLOWE_KEY_GIVEN, MARLOWE_LAMP_AGAIN,
  PICKUP, REFUSAL,
} from './story.js';

export function createWorld(seed) {
  const state = {
    scene: 'lamp',
    seed,
    time: 0,
    // Wren: position on the floor line, walk target (null = standing).
    wren: { x: 640, y: FLOOR_Y, targetX: null, facing: -1 },
    // Story flags: the whole puzzle chain is these booleans.
    flags: {
      talkedMarlowe: false,
      hasKey: false,
      oilStoreOpen: false,
      hasOil: false,
      pipFed: false,
      boardOpen: false,
      hasWick: false,
      hasFlint: false,
      oilFilled: false,
      wickFitted: false,
      lampLit: false,
      won: false,
      lampAsked: 0,
      chartShown: false,
      chartTaken: false,
      fishTaken: false,
      drawerOpened: false,
      bellRung: false,
    },
    inventory: [],
    selected: null, // id of the selected inventory item, or null
    pending: null, // { hotspotId } waiting for Wren to arrive
    pendingChoices: false, // Marlowe's two choices appear after his line
    // Dialogue lines to show (set by actions); dialogue.js owns the typing.
    sayQueue: [],
    // Marlowe's memory state (0–4), derived from flags.
    marloweState: 0,
    // Pip mid-flight right after the fish (staging + life).
    pipFlying: false,
    pipTimer: 0,
  };

  function has(item) {
    return state.inventory.includes(item);
  }

  function take(item) {
    if (!has(item)) state.inventory.push(item);
  }

  function marloweMemory() {
    if (state.flags.lampLit) return 4;
    if (state.flags.hasWick) return 3;
    if (state.flags.hasOil) return 2;
    if (state.flags.hasKey) return 1;
    return 0;
  }

  function say(speaker, text) {
    state.sayQueue.push({ speaker, text });
  }

  function sayLook(text) {
    say('Wren', text);
  }

  // Sound requests for main.js to play (drained each frame): chime, success, gull, bell, hum.
  function sfx(name) {
    state.sfx.push(name);
  }
  state.sfx = [];

  function hotspotAt(scene, x, y) {
    const list = HOTSPOTS[scene];
    for (let index = list.length - 1; index >= 0; index -= 1) {
      const h = list[index];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  function walkToX(x) {
    state.wren.targetX = Math.max(40, Math.min(1240, x));
    state.wren.facing = state.wren.targetX < state.wren.x ? -1 : 1;
    state.pending = null;
  }

  function walkTo(hotspotId) {
    state.wren.targetX = HOTSPOT_STAND_X[hotspotId] ?? 640;
    state.wren.facing = state.wren.targetX < state.wren.x ? -1 : 1;
    state.pending = { hotspotId, item: state.selected };
  }

  function update(dt) {
    state.time += dt;
    const w = state.wren;
    if (w.targetX !== null) {
      const dx = w.targetX - w.x;
      const step = WREN_SPEED * dt;
      if (Math.abs(dx) <= step) {
        w.x = w.targetX;
        w.targetX = null;
        const p = state.pending;
        state.pending = null;
        if (p) {
          if (p.item) useItemOn(p.item, p.hotspotId);
          else doAction(p.hotspotId);
        }
      } else {
        w.x += Math.sign(dx) * step;
        w.facing = Math.sign(dx);
      }
    }
    if (state.pipFlying) {
      state.pipTimer += dt;
      if (state.pipTimer > 1.6) {
        state.pipFlying = false;
        state.pipTimer = 0;
      }
    }
  }

  function changeScene(scene, entryX) {
    state.scene = scene;
    state.wren.x = entryX;
    state.wren.targetX = null;
    state.pending = null;
    state.sayQueue.length = 0;
  }

  function useItemOn(item, hotspotId) {
    state.selected = null;
    const f = state.flags;
    if (item === 'brass-key' && hotspotId === 'oil-store' && !f.oilStoreOpen) {
      f.oilStoreOpen = true;
      sfx('success');
      say('Wren', 'The brass key turns. The oil store swings open.');
      return;
    }
    if (item === 'oil-can' && hotspotId === 'great-lamp' && !f.oilFilled) {
      f.oilFilled = true;
      sfx('success');
      say('Wren', 'You pour the oil in. The gauge climbs to FULL.');
      return;
    }
    if (item === 'spare-wick' && hotspotId === 'great-lamp') {
      if (!f.oilFilled) {
        say('Wren', REFUSAL['no-oil-yet']);
        return;
      }
      if (!f.wickFitted) {
        f.wickFitted = true;
        sfx('success');
        say('Wren', 'The new wick slides in, clean and ready.');
        return;
      }
      say('Wren', REFUSAL['already-done']);
      return;
    }
    if (item === 'flint-striker' && hotspotId === 'great-lamp') {
      if (!f.oilFilled) {
        say('Wren', REFUSAL['no-oil-yet']);
        return;
      }
      if (!f.wickFitted) {
        say('Wren', REFUSAL['no-wick-yet']);
        return;
      }
      f.lampLit = true;
      f.won = true;
      sfx('success');
      sfx('hum');
      say('Wren', LAMP_LIT);
      say('Marlowe', MARLOWE[4]);
      say('Wren', 'The beam sweeps the sea. The Meridian turns away from the rocks. Dawn breaks over a lamp that burns.');
      return;
    }
    if (item === 'dried-fish' && hotspotId === 'pip' && !f.pipFed) {
      f.pipFed = true;
      state.pipFlying = true;
      state.pipTimer = 0;
      state.inventory = state.inventory.filter((i) => i !== 'dried-fish');
      sfx('gull');
      say('Wren', GIVE_FISH);
      return;
    }
    if (item === 'tide-chart' && hotspotId === 'marlowe') {
      f.chartShown = true;
      say('Marlowe', MARLOWE_CHART);
      return;
    }
    say('Wren', REFUSAL['wrong-item']);
  }

  // Marlowe's talk choices (shown after his line). Returns nothing; choose() resolves.
  function talkChoices() {
    return [
      { id: 'ask-oil', label: 'Ask about the oil store' },
      { id: 'show-chart', label: 'Show him the tide chart' },
    ];
  }

  function choose(choiceId) {
    const f = state.flags;
    if (choiceId === 'ask-oil') {
      if (!f.hasKey) {
        f.hasKey = true;
        take('brass-key');
        sfx('chime');
        say('Marlowe', MARLOWE_ASK_OIL);
        say('Wren', PICKUP['brass-key']);
      } else {
        say('Marlowe', MARLOWE_ASK_OIL_AGAIN);
      }
      return;
    }
    if (choiceId === 'show-chart') {
      if (has('tide-chart')) {
        f.chartShown = true;
        say('Marlowe', MARLOWE_CHART);
      } else {
        say('Wren', 'The chart is still on the wall — take it down first.');
      }
    }
  }

  function talkToMarlowe() {
    const f = state.flags;
    if (!f.talkedMarlowe) {
      f.talkedMarlowe = true;
      say('Marlowe', MARLOWE[0]);
      state.marloweState = 0;
      state.pendingChoices = true;
      return;
    }
    // He remembers: asked about the lamp twice, the answer gets shorter.
    if (marloweMemory() === 0) {
      f.lampAsked += 1;
      say('Marlowe', MARLOWE_LAMP_AGAIN);
      state.pendingChoices = true;
      return;
    }
    state.marloweState = marloweMemory();
    say('Marlowe', MARLOWE[state.marloweState]);
    state.pendingChoices = true;
  }

  function doAction(hotspotId) {
    const f = state.flags;
    switch (hotspotId) {
      case 'great-lamp':
        if (f.lampLit) sayLook(LOOK['great-lamp-lit']);
        else if (f.oilFilled && f.wickFitted) sayLook(LOOK['great-lamp-oiled']);
        else sayLook(LOOK['great-lamp']);
        break;
      case 'lens-crank':
        sayLook(f.lampLit ? LOOK['lens-crank-lit'] : LOOK['lens-crank']);
        break;
      case 'drawer':
        if (!f.drawerOpened) {
          f.drawerOpened = true;
          take('flint-striker');
          sfx('chime');
          sayLook(LOOK.drawer);
          say('Wren', PICKUP['flint-striker']);
        } else sayLook(LOOK['drawer-empty']);
        break;
      case 'oil-gauge':
        sayLook(f.oilFilled ? LOOK['oil-gauge-full'] : LOOK['oil-gauge']);
        break;
      case 'logbook':
        sayLook(LOOK.logbook);
        break;
      case 'stairs-down':
        changeScene('study', 130);
        break;
      case 'door-lamp':
        changeScene('lamp', 130);
        break;
      case 'door-boathouse':
        changeScene('boathouse', 130);
        break;
      case 'door-study':
        changeScene('study', 1190);
        break;
      case 'marlowe':
        talkToMarlowe();
        break;
      case 'tide-chart':
        if (!f.chartTaken) {
          f.chartTaken = true;
          take('tide-chart');
          sfx('chime');
          sayLook(LOOK['tide-chart']);
          say('Wren', PICKUP['tide-chart']);
        } else sayLook(LOOK['tide-chart']);
        break;
      case 'oil-store':
        if (!f.oilStoreOpen) {
          if (!f.hasKey) say('Wren', REFUSAL['need-key']);
          else say('Wren', 'Locked. The brass key would open it — select it in your inventory first.');
        } else if (!f.hasOil) {
          f.hasOil = true;
          take('oil-can');
          sfx('chime');
          sayLook(LOOK['oil-store-open']);
          say('Wren', PICKUP['oil-can']);
        } else sayLook('The store is empty now but for the smell of kerosene.');
        break;
      case 'bookshelf':
        sayLook(LOOK.bookshelf);
        break;
      case 'window':
        sayLook(LOOK.window);
        break;
      case 'loose-board':
        if (!f.pipFed) say('Wren', REFUSAL['need-fish']);
        else if (!f.boardOpen) {
          f.boardOpen = true;
          sfx('success');
          sayLook('The board lifts easily now. Underneath: a spare wick, wrapped in oilcloth.');
        } else if (!f.hasWick) {
          f.hasWick = true;
          take('spare-wick');
          sfx('chime');
          say('Wren', PICKUP['spare-wick']);
        } else sayLook('Nothing left under the board.');
        break;
      case 'pip':
        sayLook(f.pipFed ? LOOK['pip-fed'] : LOOK.pip);
        break;
      case 'rowboat':
        sayLook(LOOK.rowboat);
        break;
      case 'tide-bell':
        f.bellRung = true;
        sfx('bell');
        sayLook(LOOK['tide-bell']);
        break;
      case 'fishing-net':
        if (!f.fishTaken) {
          f.fishTaken = true;
          take('dried-fish');
          sfx('chime');
          sayLook(LOOK['fishing-net']);
          say('Wren', PICKUP['dried-fish']);
        } else sayLook(LOOK['fishing-net-empty']);
        break;
      case 'lantern':
        sayLook(f.lampLit ? LOOK['lantern-lit'] : LOOK.lantern);
        break;
      default:
        break;
    }
  }

  return { state, has, take, marloweMemory, say, sayLook, hotspotAt, walkTo, walkToX, update, doAction, talkChoices, choose };
}

