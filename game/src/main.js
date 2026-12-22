// ABYSSAL VAULT — interaction layer: pointer, panels, hints, timers,
// particles, persistence, and the deterministic ?shot= scenes the
// submission screenshots are captured from.

import {
  createGame, toggleLamp, turnDial, tryBriefcase, turnWheel,
  rotatePipe, takeFuse, seatFuse, adjustSlider, takeKey, goRoom,
  soundSonar, rotateRing, turnKey, pullLever, tick, askHint,
  gradeFor, autopilot, CIPHER,
} from './engine.js';
import { draw, hotspots, W, H } from './render.js';
import { playSound, ensureAudio, startAmbient, setMuted, isMuted } from './sound.js';

const canvas = document.getElementById('sea');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let state = createGame('relaxed');
state.savedAchievements = loadJson('abyssal-achievements', []);
const ui = {
  screen: 'title',
  panel: null,
  hoverId: null,
  highlightId: null,
  message: '',
  hintText: '',
  particles: [],
  shake: 0,
  t: 0,
  muted: false,
  best: loadJson('abyssal-best', null),
  grade: '—',
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // private mode: persistence is a nicety, not a requirement
  }
}

function burst(x, y, color, count = 22) {
  for (let i = 0; i < count; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const speed = 30 + Math.random() * 130;
    ui.particles.push({
      x, y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 40,
      r: 1.6 + Math.random() * 3.2,
      life: 0.9,
      color,
    });
  }
}

function applyResult(result, x, y) {
  ui.message = result.message;
  ui.hintText = '';
  ui.highlightId = null;
  playSound(result.event);
  if (result.ok) {
    burst(x, y, result.event === 'uv' ? '#b78cff' : '#ffd98a');
    if (['unlock', 'steam', 'groan', 'launch'].includes(result.event)) ui.shake = 7;
  } else {
    ui.shake = Math.max(ui.shake, 3);
  }
  if (state.phase === 'escaped') {
    ui.grade = gradeFor(state);
    const merged = [...new Set([...(state.savedAchievements || []), ...state.achievements])];
    state.savedAchievements = merged;
    saveJson('abyssal-achievements', merged);
    if (!ui.best || state.elapsed < ui.best) {
      ui.best = Math.floor(state.elapsed);
      saveJson('abyssal-best', ui.best);
    }
  }
}

function startGame(difficulty) {
  const saved = state.savedAchievements;
  state = createGame(difficulty);
  state.savedAchievements = saved;
  ui.screen = 'playing';
  ui.panel = null;
  ui.message = 'The hull groans. Somewhere above: air, light, home.';
  ui.hintText = '';
  ensureAudio();
  startAmbient();
  playSound('groan');
}

function handle(id, x, y) {
  ensureAudio();
  startAmbient();
  if (id === 'title-relaxed') return startGame('relaxed');
  if (id === 'title-timed') return startGame('timed');
  if (id === 'title-achievements') { ui.screen = 'achievements'; playSound('click'); return; }
  if (id === 'close-overlay') { ui.screen = 'title'; playSound('click'); return; }
  if (id === 'play-again') { ui.screen = 'title'; state = createGame('relaxed'); return; }
  if (id === 'mute') {
    ui.muted = !isMuted();
    setMuted(ui.muted);
    return;
  }
  if (id === 'hint') {
    const hint = askHint(state);
    ui.hintText = hint.text;
    ui.highlightId = hint.highlight;
    ui.message = '';
    playSound('hint');
    return;
  }
  if (id === 'close-panel') { ui.panel = null; playSound('click'); return; }
  if (id === 'nav-cabin') return applyResult(goRoom(state, 'cabin'), x, y);
  if (id === 'nav-engine') return applyResult(goRoom(state, 'engine'), x, y);
  if (id === 'nav-bridge') return applyResult(goRoom(state, 'bridge'), x, y);

  if (ui.panel === 'briefcase') {
    if (id.startsWith('dial-')) {
      return applyResult(turnDial(state, Number(id.slice(5))), x, y);
    }
    if (id === 'briefcase-open') {
      const result = tryBriefcase(state);
      applyResult(result, x, y);
      if (result.ok) setTimeout(() => { ui.panel = null; }, 900);
      return;
    }
    return;
  }

  switch (id) {
    case 'lamp': return applyResult(toggleLamp(state), x, y);
    case 'porthole':
      ui.message = state.uvOn
        ? 'Scratched in the glass, glowing violet: IV — II — VII.'
        : 'Something drifts past the glass. The glass itself looks scratched…';
      playSound('click');
      return;
    case 'briefcase':
      ui.panel = 'briefcase';
      playSound('click');
      return;
    case 'wheel': return applyResult(turnWheel(state), x, y);
    case 'fuse': return applyResult(takeFuse(state), x, y);
    case 'board': return applyResult(seatFuse(state), x, y);
    case 'key': return applyResult(takeKey(state), x, y);
    case 'bridge-door': return applyResult(goRoom(state, 'bridge'), x, y);
    case 'chart':
      ui.message = state.sonarHeard
        ? 'The chart confirms it: outer ring THE WHALE, inner ring THE COMET.'
        : 'Constellations, lovingly inked. One of them matters — the sonar will say which.';
      playSound('click');
      return;
    case 'sonar': return applyResult(soundSonar(state), x, y);
    case 'compass-outer': return applyResult(rotateRing(state, 'outer'), x, y);
    case 'compass-inner': return applyResult(rotateRing(state, 'inner'), x, y);
    case 'keyhole': return applyResult(turnKey(state), x, y);
    case 'lever': return applyResult(pullLever(state), x, y);
    default:
      if (id.startsWith('pipe-')) {
        return applyResult(rotatePipe(state, Number(id.slice(5))), x, y);
      }
      if (id.startsWith('slider-')) {
        const [, index, dir] = id.split('-');
        if (!state.fuseIn) return applyResult(seatFuse(state), x, y);
        return applyResult(adjustSlider(state, Number(index), dir === 'up' ? 1 : -1), x, y);
      }
  }
}

function pointerPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

function spotAt(x, y) {
  // Later hotspots win ties except compass-inner, which is listed
  // before compass-outer precisely so the small ring stays clickable.
  const spots = hotspots(state, ui);
  const inner = spots.find((s) => s.id === 'compass-inner'
    && x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h);
  if (inner) return inner;
  for (let i = spots.length - 1; i >= 0; i -= 1) {
    const s = spots[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = pointerPos(event);
  const spot = spotAt(x, y);
  ui.hoverId = spot ? spot.id : null;
  canvas.style.cursor = spot ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = pointerPos(event);
  const spot = spotAt(x, y);
  if (spot) handle(spot.id, x, y);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'h' || event.key === 'H') {
    if (ui.screen === 'playing' && state.phase === 'playing') handle('hint', 640, 360);
  }
  if (event.key === 'Escape') ui.panel = null;
  if (event.key === 'm' || event.key === 'M') handle('mute', 640, 360);
});

// ---------------------------------------------------------- shot scenes
// Deterministic mid-action scenes for the four submission screenshots:
// never a title screen, never an empty wall.
function setupShot(name) {
  ui.screen = 'playing';
  if (name === 'cabin') {
    toggleLamp(state);
    state.dials = [4, 2, 7];
    ui.panel = 'briefcase';
    ui.message = 'Ultraviolet. Scratched on the porthole glass: IV - II - VII.';
  } else if (name === 'pipes') {
    toggleLamp(state);
    CIPHER.forEach((d, i) => { for (let k = 0; k < d; k += 1) turnDial(state, i); });
    tryBriefcase(state);
    turnWheel(state);
    // Rotate the first stretch of the route so steam glows partway.
    const routeRot = { 4: 0, 5: 2, 9: 0, 10: 3 };
    for (const [index, rot] of Object.entries(routeRot)) {
      let guard = 0;
      while (state.pipes[Number(index)].rot !== rot && guard < 4) {
        rotatePipe(state, Number(index));
        guard += 1;
      }
    }
    ui.message = 'Steam creeps through the brass. Boiler to turbine — keep turning.';
  } else if (name === 'bridge') {
    autopilotPartial();
    ui.message = 'Long, short, long, short, short. Outer THE WHALE, inner THE COMET.';
  } else if (name === 'escape') {
    state.elapsed = 154;
    autopilot(state);
    ui.grade = gradeFor(state);
  }
  ui.t = 2.4;
}

function autopilotPartial() {
  toggleLamp(state);
  CIPHER.forEach((d, i) => { for (let k = 0; k < d; k += 1) turnDial(state, i); });
  tryBriefcase(state);
  turnWheel(state);
  // Solve pipes by rotating each tile to its solution.
  const solutionRot = [2, 0, 2, 3, 0, 2, 1, 0, 2, 0, 3, 0, 3, 1, 0, 3];
  state.pipes.forEach((tile, i) => {
    let guard = 0;
    while (tile.rot !== solutionRot[i] && !state.pipesSolved && guard < 4) {
      rotatePipe(state, i);
      guard += 1;
    }
  });
  takeFuse(state);
  seatFuse(state);
  [3, 1, 2].forEach((target, i) => {
    while (state.sliders[i] < target) adjustSlider(state, i, 1);
  });
  takeKey(state);
  goRoom(state, 'bridge');
  soundSonar(state);
  rotateRing(state, 'outer');
  rotateRing(state, 'outer');
  rotateRing(state, 'inner');
}

if (shot) setupShot(shot);

// ---------------------------------------------------------------- loop
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    ui.t += dt;
    if (ui.screen === 'playing') tick(state, dt);
  }
  ui.shake *= 0.86;
  ui.particles = ui.particles.filter((p) => p.life > 0);
  for (const p of ui.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy -= 26 * dt;
    p.life -= dt * 1.1;
  }
  draw(ctx, state, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for headless verification of the real page.
window.__abyssal = { get state() { return state; }, ui, handle, startGame };
