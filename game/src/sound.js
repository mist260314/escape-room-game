// ABYSSAL VAULT — fully synthesised WebAudio foley. No audio files:
// every click, clunk, steam hiss and sonar ping is built from
// oscillators and filtered noise, so the vault never sounds dead.

let ctx = null;
let master = null;
let muted = false;
let ambientNodes = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

function tone({ freq = 440, end = null, type = 'sine', dur = 0.15, gain = 0.2, delay = 0 }) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end) osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise({ dur = 0.3, gain = 0.15, delay = 0, freq = 1200, q = 0.8, type = 'bandpass' }) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

// A low hull groan under everything: two detuned sines through a
// slow LFO, plus filtered sea noise. Started on first interaction.
export function startAmbient() {
  if (!ensureAudio() || ambientNodes) return;
  const g = ctx.createGain();
  g.gain.value = 0.05;
  g.connect(master);
  const a = ctx.createOscillator();
  a.type = 'sine';
  a.frequency.value = 55;
  const b = ctx.createOscillator();
  b.type = 'sine';
  b.frequency.value = 55.7;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.02;
  lfo.connect(lfoGain).connect(g.gain);
  a.connect(g);
  b.connect(g);
  a.start();
  b.start();
  lfo.start();
  ambientNodes = { a, b, lfo, g };
}

const RECIPES = {
  click() {
    tone({ freq: 1800, end: 900, type: 'square', dur: 0.05, gain: 0.05 });
    noise({ dur: 0.04, gain: 0.06, freq: 3200 });
  },
  dial() {
    tone({ freq: 2400, end: 1400, type: 'square', dur: 0.04, gain: 0.06 });
    tone({ freq: 320, type: 'triangle', dur: 0.08, gain: 0.1, delay: 0.02 });
  },
  pipe() {
    tone({ freq: 210, end: 130, type: 'triangle', dur: 0.16, gain: 0.22 });
    noise({ dur: 0.09, gain: 0.08, freq: 700, q: 2 });
  },
  slider() {
    noise({ dur: 0.14, gain: 0.07, freq: 1800, q: 3 });
    tone({ freq: 520, type: 'triangle', dur: 0.07, gain: 0.08, delay: 0.1 });
  },
  clunk() {
    tone({ freq: 120, end: 55, type: 'sine', dur: 0.28, gain: 0.35 });
    noise({ dur: 0.12, gain: 0.12, freq: 300, q: 1 });
  },
  groan() {
    tone({ freq: 82, end: 64, type: 'sawtooth', dur: 1.1, gain: 0.1 });
    tone({ freq: 123, end: 97, type: 'sawtooth', dur: 1.1, gain: 0.06 });
    noise({ dur: 1.0, gain: 0.05, freq: 240, q: 4 });
  },
  door() {
    tone({ freq: 98, end: 73, type: 'triangle', dur: 0.7, gain: 0.18 });
    noise({ dur: 0.5, gain: 0.05, freq: 500, q: 2 });
  },
  uv() {
    tone({ freq: 120, end: 2400, type: 'sine', dur: 0.45, gain: 0.08 });
    tone({ freq: 15600, type: 'sine', dur: 0.3, gain: 0.015, delay: 0.1 });
    noise({ dur: 0.2, gain: 0.04, freq: 6000, q: 6 });
  },
  pickup() {
    tone({ freq: 660, type: 'triangle', dur: 0.12, gain: 0.14 });
    tone({ freq: 990, type: 'triangle', dur: 0.18, gain: 0.14, delay: 0.08 });
  },
  spark() {
    noise({ dur: 0.18, gain: 0.16, freq: 5200, q: 1 });
    tone({ freq: 140, end: 70, type: 'square', dur: 0.12, gain: 0.1 });
    tone({ freq: 880, type: 'sine', dur: 0.3, gain: 0.1, delay: 0.12 });
  },
  steam() {
    noise({ dur: 1.4, gain: 0.2, freq: 2600, q: 0.6 });
    noise({ dur: 1.1, gain: 0.1, freq: 900, q: 0.8, delay: 0.15 });
    tone({ freq: 196, end: 392, type: 'triangle', dur: 0.9, gain: 0.12, delay: 0.2 });
    tone({ freq: 587, type: 'sine', dur: 0.7, gain: 0.1, delay: 0.55 });
  },
  unlock() {
    tone({ freq: 392, type: 'triangle', dur: 0.22, gain: 0.16 });
    tone({ freq: 587, type: 'triangle', dur: 0.26, gain: 0.16, delay: 0.12 });
    tone({ freq: 784, type: 'sine', dur: 0.5, gain: 0.16, delay: 0.24 });
    noise({ dur: 0.1, gain: 0.08, freq: 2400, delay: 0.05 });
  },
  sonar() {
    const pattern = [0.42, 0.16, 0.42, 0.16, 0.16];
    let at = 0;
    for (const len of pattern) {
      tone({ freq: 1180, type: 'sine', dur: len, gain: 0.16, delay: at });
      tone({ freq: 2360, type: 'sine', dur: len * 0.7, gain: 0.04, delay: at });
      at += len + 0.14;
    }
  },
  launch() {
    noise({ dur: 2.2, gain: 0.28, freq: 400, q: 0.5, type: 'lowpass' });
    tone({ freq: 55, end: 220, type: 'sawtooth', dur: 1.8, gain: 0.12 });
    [523, 659, 784, 1047].forEach((f, i) => {
      tone({ freq: f, type: 'triangle', dur: 0.9, gain: 0.13, delay: 0.5 + i * 0.22 });
    });
  },
  hint() {
    tone({ freq: 1047, type: 'sine', dur: 0.25, gain: 0.08 });
    tone({ freq: 1568, type: 'sine', dur: 0.35, gain: 0.06, delay: 0.1 });
  },
};

export function playSound(event) {
  const recipe = RECIPES[event] || RECIPES.click;
  try {
    recipe();
  } catch {
    // Audio is decoration; never let it break a click.
  }
}
