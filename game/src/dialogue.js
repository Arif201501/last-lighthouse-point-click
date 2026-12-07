// The Last Lighthouse — dialogue engine: fast typewriter, click to skip,
// choices that branch on Marlowe's memory. Pulls lines from world.sayQueue.
const CPS = 90; // typewriter speed, characters per second (fast, never makes you wait)

export function createDialogue(world) {
  const d = {
    active: false,
    speaker: '',
    text: '',
    shown: 0,
    typing: false,
    lines: [],
    choices: null, // [{ id, label }] or null
  };

  function nextLine() {
    const line = d.lines.shift();
    if (!line) {
      d.active = false;
      d.text = '';
      maybeShowChoices();
      return;
    }
    d.active = true;
    d.speaker = line.speaker;
    d.text = line.text;
    d.shown = 0;
    d.typing = true;
    d.choices = null;
  }

  // After Marlowe speaks, his two choices appear (ask about the oil store,
  // show him the tide chart) until the player walks away.
  function maybeShowChoices() {
    if (world.state.pendingChoices) {
      world.state.pendingChoices = false;
      d.choices = world.talkChoices();
      d.active = true;
      d.speaker = 'Marlowe';
      d.text = '';
      d.shown = 0;
      d.typing = false;
    }
  }

  function update(dt) {
    if (!d.active && world.state.sayQueue.length > 0) {
      d.lines = world.state.sayQueue.splice(0);
      nextLine();
    }
    if (d.active && d.typing) {
      d.shown = Math.min(d.text.length, d.shown + CPS * dt);
      if (d.shown >= d.text.length) {
        d.shown = d.text.length;
        d.typing = false;
      }
    }
  }

  // Click during dialogue: finish the line instantly, then move to the next.
  // Returns true when the click was consumed by the dialogue.
  function advance() {
    if (!d.active) return false;
    if (d.choices) return true; // a choice must be picked, not clicked past
    if (d.typing) {
      d.shown = d.text.length;
      d.typing = false;
      return true;
    }
    nextLine();
    return true;
  }

  function choose(id) {
    if (!d.choices) return false;
    d.choices = null;
    world.choose(id);
    if (world.state.sayQueue.length > 0) {
      d.lines = world.state.sayQueue.splice(0);
      nextLine();
    } else {
      d.active = false;
      maybeShowChoices();
    }
    return true;
  }

  function close() {
    d.active = false;
    d.choices = null;
    d.lines = [];
    d.text = '';
    world.state.sayQueue.length = 0;
  }

  // Forced state for deterministic screenshots: show this line (fully typed)
  // with these choices, without playing the game forward.
  function stage(speaker, text, choices) {
    d.active = true;
    d.speaker = speaker;
    d.text = text;
    d.shown = text.length;
    d.typing = false;
    d.lines = [];
    d.choices = choices ?? null;
  }

  function current() {
    return {
      active: d.active,
      speaker: d.speaker,
      text: d.text.slice(0, Math.floor(d.shown)),
      full: d.text,
      typing: d.typing,
      choices: d.choices,
    };
  }

  function isOpen() {
    return d.active;
  }

  return { update, advance, choose, close, stage, current, isOpen };
}

