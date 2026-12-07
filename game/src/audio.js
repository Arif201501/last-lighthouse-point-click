// The Last Lighthouse — tiny WebAudio synth. All sound is generated in code:
// no audio files, no network. Created lazily on the first user gesture
// (browsers block audio before interaction); never initialised in shot mode.
let ctx = null;
let humNodes = null;

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, start, dur, type, vol, slideTo) {
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime + start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + start + dur);
    gain.gain.setValueAtTime(0, ac.currentTime + start);
    gain.gain.linearRampToValueAtTime(vol, ac.currentTime + start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(ac.currentTime + start);
    osc.stop(ac.currentTime + start + dur + 0.05);
  } catch {
    // Sound is garnish: a failure here never breaks the game.
  }
}

// Pickup chime: two bright notes.
export function playChime() {
  tone(880, 0, 0.18, 'sine', 0.12);
  tone(1318.5, 0.09, 0.25, 'sine', 0.09);
}

// Puzzle solved: a warm major chord.
export function playSuccess() {
  tone(523.25, 0, 0.5, 'triangle', 0.1);
  tone(659.25, 0.05, 0.5, 'triangle', 0.1);
  tone(783.99, 0.1, 0.7, 'triangle', 0.1);
}

// Gull cry: a quick descending slide, twice.
export function playGull() {
  tone(1400, 0, 0.16, 'sawtooth', 0.04, 900);
  tone(1500, 0.22, 0.16, 'sawtooth', 0.04, 950);
}

// Tide bell: a low bronze strike with a long tail.
export function playBell() {
  tone(220, 0, 1.4, 'sine', 0.14);
  tone(331, 0, 1.1, 'sine', 0.06);
  tone(110, 0, 1.6, 'triangle', 0.08);
}

// The lamp's hum: a soft low drone that starts when the lamp lights.
export function playHum() {
  const ac = audio();
  if (!ac || humNodes) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = 55;
    gain.gain.setValueAtTime(0, ac.currentTime);
    gain.gain.linearRampToValueAtTime(0.05, ac.currentTime + 1.2);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    humNodes = { osc, gain };
  } catch {
    // Garnish only.
  }
}

// Single entry point: main.js drains world.state.sfx through this.
export function playSfx(name) {
  if (name === 'chime') playChime();
  else if (name === 'success') playSuccess();
  else if (name === 'gull') playGull();
  else if (name === 'bell') playBell();
  else if (name === 'hum') playHum();
}

// Unlock audio on the first pointer or key gesture (call from input).
export function unlockAudio() {
  const ac = audio();
  if (ac && ac.state === 'suspended') {
    ac.resume().catch(() => {});
  }
}
