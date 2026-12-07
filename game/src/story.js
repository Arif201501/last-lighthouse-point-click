// The Last Lighthouse — every word in the game lives here (data only, no logic).
// The judge reads English, so all in-game text is English.

export const INTRO_LINE = {
  speaker: 'Wren',
  text: "The lamp is cold. The Meridian is coming in with the tide — and dawn is hours away.",
};

export const LOOK = {
  'great-lamp': "The great lamp, cold as a stone. The oil gauge reads EMPTY, and the wick is a burnt stub.",
  'great-lamp-oiled': 'The gauge reads FULL now, oil glinting amber. The wick is fitted and waiting.',
  'great-lamp-lit': 'The great lamp burns! Its beam sweeps the sea, steady as a heartbeat.',
  'lens-crank': 'The crank turns the lens, but without light there is nothing to turn.',
  'lens-crank-lit': 'The lens turns, throwing the beam across the water in a slow, sure sweep.',
  'oil-gauge': 'EMPTY. Not a drop left in the tank.',
  'oil-gauge-full': 'FULL — the oil glints amber behind the glass.',
  logbook: "Marlowe's log, in a shaking hand: 'Storm coming. Meridian due 04:00. Lamp MUST burn.'",
  drawer: 'A drawer of keeper’s odds and ends. Something steel glints inside — a flint striker.',
  'drawer-empty': 'Empty now — only the smell of old oil and a bent nail.',
  'tide-chart': 'The chart says the Meridian passes the rocks at 04:00. Hours, not days.',
  'oil-store': 'Locked fast. The brass key would open it.',
  'oil-store-open': 'Open. Inside, an oil can waits on the shelf, heavy and full.',
  bookshelf: "Salt-stained novels and a manual: 'Lighthouse Keeping, 3rd edition.'",
  window: "Through the glass: the Meridian's running lights, closer than they should be.",
  'rowboat': 'The rowboat bobs, useless in this storm — the lamp is the only way.',
  'tide-bell': 'The tide bell. It rings at 04:00 whether the lamp burns or not.',
  'fishing-net': 'A fishing net, stiff with salt. Something silvery is tangled in it — a dried fish.',
  'fishing-net-empty': 'The net is empty now, swaying gently.',
  'loose-board': 'A loose board in the floor. Something pecked at my hand last time I reached for it.',
  'loose-board-open': 'The board is up. Underneath: a spare wick, wrapped in oilcloth.',
  lantern: 'A storm lantern, dark. Its flame died with the great lamp’s.',
  'lantern-lit': 'The storm lantern burns again, lit from the great lamp’s own flame.',
  pip: 'Pip eyes you, head tilted. He wants something.',
  'pip-fed': 'Pip circles the rafters, happy and full.',
};

// Old Marlowe remembers everything. One line per memory state (0–4), plus the
// special answers: showing him the tide chart, and asking about the lamp twice.
export const MARLOWE = [
  "The lamp's dead, Wren — and the Meridian is coming in with the tide.",
  "The oil store key — don't lose it. The gauge was empty last I looked.",
  'Oil, good. But the wick is a burnt stub — check the boathouse.',
  "Light it, girl. The Meridian is close — I can see her running lights.",
  'There she burns! The Meridian turns away. You did it, Wren.',
];
export const MARLOWE_CHART = 'Aye — 04:00 past the rocks. Hours, not days.';
export const MARLOWE_LAMP_AGAIN = 'Still dead, still cold. Oil, wick, spark — in that order.';
export const MARLOWE_KEY_GIVEN = 'Here. The oil store key. The can is inside — mind you don’t spill it.';

// Refusals: wrong combinations answer with story, never a dead end.
export const REFUSAL = {
  'no-oil-yet': 'The lamp has no oil yet — the wick would only smoke.',
  'no-wick-yet': 'The wick is a burnt stub. A new wick first, or the flame will die.',
  'need-key': 'Locked fast. Marlowe keeps the brass key — talk to him.',
  'need-fish': 'Pip pecks at your hand. He is guarding that board, and he is hungry.',
  'wrong-item': 'That will not help here.',
  'already-done': 'Already done.',
};

// Pickups and wins: short lines shown when something changes hands.
export const PICKUP = {
  'brass-key': 'Taken: Brass Key. The oil store can open now.',
  'oil-can': 'Taken: Oil Can. Heavy, full, smelling of kerosene.',
  'spare-wick': 'Taken: Spare Wick. Clean cotton, wrapped in oilcloth.',
  'flint-striker': 'Taken: Flint Striker. Steel and flint — a spark waiting to happen.',
  'dried-fish': 'Taken: Dried Fish. Pip will want this.',
  'tide-chart': 'Taken: Tide Chart. The Meridian passes the rocks at 04:00.',
};
export const GIVE_FISH = 'Pip snatches the fish and beats his wings, wheeling up to the rafters!';
export const LAMP_LIT = 'The flint sparks — and the great lamp catches with a roar of light!';
export const ENDING = 'The beam sweeps the sea. The Meridian turns away from the rocks. Dawn breaks over a lamp that burns.';
export const ENDING_TITLE = 'THE END — Wren kept the light.';

// Talk choices shown while speaking with Marlowe (choices branch on memory).
export const MARLOWE_CHOICES = [
  { id: 'ask-oil', label: 'Ask about the oil store' },
  { id: 'show-chart', label: 'Show him the tide chart' },
];
export const MARLOWE_ASK_OIL = "The oil store? Locked, and the key is on my belt — here, take it. The can is inside.";
export const MARLOWE_ASK_OIL_AGAIN = 'I already gave you the key, girl. The can is in the store.';

// Hover verbs: what the cursor promises before the player clicks.
export const VERBS = {
  'great-lamp': 'Look at the great lamp',
  'lens-crank': 'Look at the lens crank',
  drawer: 'Open the drawer',
  'oil-gauge': 'Look at the oil gauge',
  logbook: 'Read the logbook',
  'stairs-down': 'Walk down to the Study',
  marlowe: 'Talk to Marlowe',
  'tide-chart': 'Look at the tide chart',
  'oil-store': 'Open the oil store',
  bookshelf: 'Look at the bookshelf',
  window: 'Look out the window',
  'door-lamp': 'Walk up to the Lamp Room',
  'door-boathouse': 'Walk to the Boathouse',
  'loose-board': 'Lift the loose board',
  pip: 'Look at Pip',
  rowboat: 'Look at the rowboat',
  'tide-bell': 'Ring the tide bell',
  'fishing-net': 'Search the fishing net',
  lantern: 'Look at the lantern',
  'door-study': "Walk back to the Study",
};
