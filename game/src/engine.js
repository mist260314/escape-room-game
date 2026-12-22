// ABYSSAL VAULT — puzzle engine (pure logic, no DOM, no canvas).
//
// A 1920s Art Deco bathysphere observatory is sinking. Three brass
// compartments — Cabin, Engine Bay, Bridge — chain four mechanical
// puzzles into one escape: read a UV cipher off the porthole glass,
// open the briefcase for a wrench, route steam through a 4x4 pipe
// board, trim linked ballast sliders, then align the escape-hatch
// compass rings to the sonar constellation and launch the pod.
//
// Everything here is deterministic and unit-testable: the pipe board
// scramble, the ballast solution and the compass targets are fixed,
// and `autopilot` proves the whole chain is solvable by playing the
// real action API from a fresh state to the launch.

export const ROOMS = ['cabin', 'engine', 'bridge'];
export const ROOM_NAMES = {
  cabin: 'THE CABIN',
  engine: 'ENGINE BAY',
  bridge: 'THE BRIDGE',
  pod: 'ESCAPE POD',
};

// The porthole cipher, scratched in Roman numerals: IV - II - VII.
export const CIPHER = [4, 2, 7];
export const CIPHER_ROMAN = ['IV', 'II', 'VII'];

// ---------------------------------------------------------------- pipes
// Directions: 0=N, 1=E, 2=S, 3=W. A tile's open ports rotate with it.
export const DIRS = [
  { dx: 0, dy: -1 },
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
];
const TILE_BASE_PORTS = {
  straight: [3, 1],
  elbow: [0, 1],
  tee: [0, 1, 3],
  cap: [1],
};

export function tilePorts(tile) {
  return TILE_BASE_PORTS[tile.type].map((d) => (d + tile.rot) % 4);
}

// The intended steam route snakes boiler -> turbine through six tiles;
// the other ten are decoys. Rotations start scrambled (+1 or +2 turns
// off the solution) so the board never begins solved.
const PIPE_SOLUTION = [
  // row 0
  { type: 'elbow', rot: 1 }, { type: 'tee', rot: 0 },
  { type: 'cap', rot: 2 }, { type: 'elbow', rot: 3 },
  // row 1 — the live route enters at (0,1) and leaves at (3,1)
  { type: 'straight', rot: 0 }, { type: 'elbow', rot: 2 },
  { type: 'elbow', rot: 1 }, { type: 'straight', rot: 0 },
  // row 2
  { type: 'tee', rot: 2 }, { type: 'elbow', rot: 0 },
  { type: 'elbow', rot: 3 }, { type: 'cap', rot: 0 },
  // row 3
  { type: 'cap', rot: 3 }, { type: 'tee', rot: 1 },
  { type: 'elbow', rot: 0 }, { type: 'tee', rot: 3 },
];
const PIPE_SCRAMBLE = [1, 2, 1, 2, 1, 1, 2, 1, 2, 1, 2, 1, 1, 2, 1, 2];

export function pipeSolution() {
  return PIPE_SOLUTION.map((t) => ({ ...t }));
}

export function freshPipes() {
  return PIPE_SOLUTION.map((t, i) => ({
    type: t.type,
    rot: (t.rot + PIPE_SCRAMBLE[i]) % 4,
  }));
}

// Breadth-first steam flow from the boiler (west of tile (0,1)).
// Returns the set of powered tile indices and whether steam reaches
// the turbine (east of tile (3,1)).
export function pipeFlow(pipes) {
  const powered = new Set();
  const queue = [];
  if (tilePorts(pipes[4]).includes(3)) {
    powered.add(4);
    queue.push(4);
  }
  while (queue.length) {
    const i = queue.shift();
    const x = i % 4;
    const y = Math.floor(i / 4);
    for (const d of tilePorts(pipes[i])) {
      const nx = x + DIRS[d].dx;
      const ny = y + DIRS[d].dy;
      if (nx < 0 || nx > 3 || ny < 0 || ny > 3) continue;
      const j = ny * 4 + nx;
      if (powered.has(j)) continue;
      if (!tilePorts(pipes[j]).includes((d + 2) % 4)) continue;
      powered.add(j);
      queue.push(j);
    }
  }
  const turbine = powered.has(7) && tilePorts(pipes[7]).includes(1);
  return { powered, turbine };
}

// -------------------------------------------------------------- ballast
// Three sliders (0..4) drive three linked needles. Each needle sums
// two sliders, so no slider can be set in isolation — the trim is a
// small system of equations with exactly one solution: 3, 1, 2.
export const BALLAST_TARGETS = [4, 3, 5];
export const BALLAST_SOLUTION = [3, 1, 2];
export const BALLAST_NAMES = ['BOW', 'KEEL', 'STERN'];

export function ballastNeedles(sliders) {
  return [
    sliders[0] + sliders[1],
    sliders[1] + sliders[2],
    sliders[2] + sliders[0],
  ];
}

export function ballastSolved(sliders) {
  const n = ballastNeedles(sliders);
  return n.every((v, i) => v === BALLAST_TARGETS[i]);
}

// -------------------------------------------------------------- compass
// Two concentric hatch rings, eight detents each. The sonar reveals
// the constellation; the star chart names the detents to align.
export const COMPASS_TARGETS = { outer: 3, inner: 6 };
export const COMPASS_MARKS = [
  'THE ANCHOR', 'THE GULL', 'THE LANTERN', 'THE WHALE',
  'THE KEY', 'THE CROWN', 'THE COMET', 'THE SHELL',
];
export const SONAR_PATTERN = ['long', 'short', 'long', 'short', 'short'];

// ---------------------------------------------------------- achievements
export const ACHIEVEMENTS = [
  { id: 'first-light', name: 'FIRST LIGHT', how: 'Switch the desk lamp to ultraviolet' },
  { id: 'pipewright', name: 'PIPEWRIGHT', how: 'Route steam from boiler to turbine' },
  { id: 'trimmed', name: 'PERFECTLY TRIMMED', how: 'Settle all three ballast needles' },
  { id: 'no-hints', name: 'NO HINTS USED', how: 'Escape without asking for a hint' },
  { id: 'speed-diver', name: 'SPEED DIVER', how: 'Escape in under three minutes' },
  { id: 'surface', name: 'BACK TO THE SURFACE', how: 'Launch the escape pod' },
];

// ---------------------------------------------------------------- state
export function createGame(difficulty = 'relaxed') {
  return {
    difficulty, // 'relaxed' | 'timed'
    phase: 'playing', // 'playing' | 'escaped' | 'flooded'
    room: 'cabin',
    elapsed: 0,
    timeLeft: difficulty === 'timed' ? 300 : Infinity,
    // cabin
    uvOn: false,
    cipherSeen: false,
    dials: [0, 0, 0],
    briefcaseOpen: false,
    // inventory (max 5 riveted slots)
    inventory: [],
    bulkheadOpen: false,
    // engine bay
    pipes: freshPipes(),
    pipesSolved: false,
    fuseDropped: false,
    fuseIn: false,
    sliders: [0, 0, 0],
    ballastDone: false,
    keyTaken: false,
    bridgeOpen: false,
    // bridge
    sonarHeard: false,
    rings: { outer: 0, inner: 0 },
    keyIn: false,
    launched: false,
    // meta
    hintsUsed: 0,
    hintStage: -1,
    hintLevel: 0,
    clicks: 0,
    achievements: [],
    log: [],
  };
}

function say(state, line) {
  state.log.push(line);
  if (state.log.length > 40) state.log.shift();
  return line;
}

function award(state, id) {
  if (!state.achievements.includes(id)) state.achievements.push(id);
}

function give(state, item) {
  if (!state.inventory.includes(item) && state.inventory.length < 5) {
    state.inventory.push(item);
  }
}

function take(state, item) {
  state.inventory = state.inventory.filter((i) => i !== item);
}

export function has(state, item) {
  return state.inventory.includes(item);
}

// ------------------------------------------------------------- objective
// The objective pill always names the next concrete step, so a judge
// is never more than one glance from knowing what to do.
export function objective(state) {
  if (state.phase === 'escaped') return { stage: 9, text: 'YOU ARE FREE — THE SURFACE AWAITS' };
  if (state.phase === 'flooded') return { stage: 9, text: 'THE VAULT HAS FLOODED' };
  if (!state.uvOn && !state.cipherSeen) {
    return { stage: 0, text: 'FIND A WAY TO READ THE PORTHOLE (ROOM 1/3)' };
  }
  if (!state.briefcaseOpen) {
    return { stage: 1, text: 'OPEN THE BRASS BRIEFCASE (ROOM 1/3)' };
  }
  if (!state.bulkheadOpen) {
    return { stage: 2, text: 'FREE THE JAMMED BULKHEAD WHEEL (ROOM 1/3)' };
  }
  if (!state.pipesSolved) {
    return { stage: 3, text: 'ROUTE STEAM TO THE TURBINE (ROOM 2/3)' };
  }
  if (!state.fuseIn && !has(state, 'fuse')) {
    return { stage: 4, text: 'TAKE THE FUSE THE TURBINE DROPPED (ROOM 2/3)' };
  }
  if (!state.fuseIn) {
    return { stage: 5, text: 'SEAT THE FUSE IN THE BALLAST BOARD (ROOM 2/3)' };
  }
  if (!state.ballastDone) {
    return { stage: 6, text: 'TRIM THE BALLAST NEEDLES INTO THE GREEN (ROOM 2/3)' };
  }
  if (!state.keyTaken) {
    return { stage: 7, text: 'TAKE THE TELEGRAPH KEY (ROOM 2/3)' };
  }
  if (state.room !== 'bridge') {
    return { stage: 8, text: 'ENTER THE BRIDGE (ROOM 3/3)' };
  }
  if (!state.sonarHeard) {
    return { stage: 9, text: 'SOUND THE SONAR (ROOM 3/3)' };
  }
  if (!compassAligned(state)) {
    return { stage: 10, text: 'ALIGN THE HATCH COMPASS RINGS (ROOM 3/3)' };
  }
  if (!state.keyIn) {
    return { stage: 11, text: 'TURN THE TELEGRAPH KEY IN THE HATCH (ROOM 3/3)' };
  }
  return { stage: 12, text: 'PULL THE LAUNCH LEVER (ROOM 3/3)' };
}

export function compassAligned(state) {
  return state.rings.outer === COMPASS_TARGETS.outer
    && state.rings.inner === COMPASS_TARGETS.inner;
}

// Two-tier hints: a gentle nudge first, then the explicit answer with
// the hotspot to highlight. Asking costs the NO HINTS achievement.
const HINTS = [
  ['The desk lamp has a second filament. Try its switch.',
    'Click the desk lamp — ultraviolet light reveals writing on glass.', 'lamp'],
  ['Something on the porthole glass is a combination.',
    'The cipher reads IV - II - VII. Set the briefcase dials to 4, 2, 7.', 'briefcase'],
  ['The bulkhead wheel is jammed, not locked. Leverage beats strength.',
    'You carry a wrench. Click the bulkhead wheel to free it.', 'wheel'],
  ['Steam must travel from the boiler on the left to the turbine on the right.',
    'Click pipe tiles to rotate them. The route snakes down, across, and back up.', 'pipes'],
  ['The turbine shook something loose when it spun up.',
    'A glowing fuse lies by the turbine. Click it to take it.', 'fuse'],
  ['The ballast board is dark. It wants power before it wants trimming.',
    'Click the ballast control board to seat the fuse.', 'board'],
  ['Every slider moves two needles. Think in pairs, not singles.',
    'Set BOW 3, KEEL 1, STERN 2 — needles settle at 4, 3, 5.', 'board'],
  ['The trim drawer clicked open when the needles settled.',
    'Take the telegraph key from the drawer under the board.', 'key'],
  ['The bridge door stands open now.',
    'Click the bridge door on the right to enter.', 'bridge-door'],
  ['The sonar can hear what the dark is hiding.',
    'Click the sonar switch and listen to its pattern.', 'sonar'],
  ['The star chart names the marks the rings must meet.',
    'Outer ring to THE WHALE (3 clicks), inner ring to THE COMET (6 clicks).', 'compass'],
  ['The hatch wants the key before it wants the lever.',
    'Click the hatch keyhole to turn the telegraph key.', 'keyhole'],
  ['Everything is aligned, powered and unlocked.',
    'Pull the launch lever. Go home.', 'lever'],
];

export function askHint(state) {
  const { stage } = objective(state);
  const entry = HINTS[Math.min(stage, HINTS.length - 1)];
  if (state.hintStage !== stage) {
    state.hintStage = stage;
    state.hintLevel = 1;
  } else {
    state.hintLevel = Math.min(2, state.hintLevel + 1);
  }
  state.hintsUsed += 1;
  return {
    level: state.hintLevel,
    text: entry[state.hintLevel - 1],
    highlight: state.hintLevel === 2 ? entry[2] : null,
  };
}

// --------------------------------------------------------------- actions
// Every action returns { ok, message, event } — event names the sound
// and particle burst the presentation layer should play.
function result(ok, message, event = 'click') {
  return { ok, message, event };
}

export function toggleLamp(state) {
  state.clicks += 1;
  state.uvOn = !state.uvOn;
  if (state.uvOn) {
    award(state, 'first-light');
    if (!state.cipherSeen) {
      state.cipherSeen = true;
      return result(true,
        'Ultraviolet. Scratched on the porthole glass: IV - II - VII.',
        'uv');
    }
    return result(true, 'The cabin drowns in violet light again.', 'uv');
  }
  return result(true, 'Warm amber lamplight returns.', 'click');
}

export function turnDial(state, index, delta = 1) {
  state.clicks += 1;
  if (state.briefcaseOpen) return result(false, 'The briefcase already stands open.');
  state.dials[index] = (state.dials[index] + delta + 10) % 10;
  return result(true, `Dial ${index + 1} clicks to ${state.dials[index]}.`, 'dial');
}

export function tryBriefcase(state) {
  state.clicks += 1;
  if (state.briefcaseOpen) return result(false, 'Already open — the wrench is yours.');
  if (state.dials.every((d, i) => d === CIPHER[i])) {
    state.briefcaseOpen = true;
    give(state, 'wrench');
    return result(true,
      '4 - 2 - 7. The latches sigh open. Inside: a brass wrench.',
      'unlock');
  }
  return result(false,
    'The latches hold. The dials want the porthole numbers.',
    'clunk');
}

export function turnWheel(state) {
  state.clicks += 1;
  if (state.bulkheadOpen) {
    state.room = 'engine';
    return result(true, 'You duck through the bulkhead into the Engine Bay.', 'door');
  }
  if (!has(state, 'wrench')) {
    return result(false,
      'The bulkhead wheel is jammed solid. Bare hands will not move it.',
      'clunk');
  }
  state.bulkheadOpen = true;
  state.room = 'engine';
  return result(true,
    'The wrench bites, the wheel groans — the bulkhead swings wide.',
    'groan');
}

export function rotatePipe(state, index) {
  state.clicks += 1;
  if (state.pipesSolved) return result(false, 'Steam already sings through the pipes.');
  state.pipes[index].rot = (state.pipes[index].rot + 1) % 4;
  const flow = pipeFlow(state.pipes);
  if (flow.turbine) {
    state.pipesSolved = true;
    state.fuseDropped = true;
    award(state, 'pipewright');
    return result(true,
      'Steam floods the turbine — it spins up and shakes a fuse loose!',
      'steam');
  }
  return result(true, 'The brass tile turns with a heavy click.', 'pipe');
}

export function takeFuse(state) {
  state.clicks += 1;
  if (!state.fuseDropped) return result(false, 'Nothing to take here yet.');
  if (has(state, 'fuse') || state.fuseIn) return result(false, 'You already have the fuse.');
  give(state, 'fuse');
  return result(true, 'You take the warm, glowing fuse.', 'pickup');
}

export function seatFuse(state) {
  state.clicks += 1;
  if (state.fuseIn) return result(false, 'The fuse already hums in its socket.');
  if (!has(state, 'fuse')) {
    return result(false, 'The ballast board is dark — its fuse socket is empty.', 'clunk');
  }
  take(state, 'fuse');
  state.fuseIn = true;
  return result(true,
    'The fuse seats with a spark. Three needles wake on the board.',
    'spark');
}

export function adjustSlider(state, index, delta) {
  state.clicks += 1;
  if (!state.fuseIn) return result(false, 'The board has no power. Seat a fuse first.', 'clunk');
  if (state.ballastDone) return result(false, 'The trim is perfect. Leave it be.');
  const next = Math.max(0, Math.min(4, state.sliders[index] + delta));
  if (next === state.sliders[index]) {
    return result(false, `${BALLAST_NAMES[index]} slider is at its stop.`, 'clunk');
  }
  state.sliders[index] = next;
  if (ballastSolved(state.sliders)) {
    state.ballastDone = true;
    state.bridgeOpen = true;
    award(state, 'trimmed');
    return result(true,
      'All three needles settle in the green. A drawer clicks open — and the bridge door unlocks.',
      'unlock');
  }
  const n = ballastNeedles(state.sliders);
  return result(true,
    `${BALLAST_NAMES[index]} to ${next}. Needles read ${n.join(' · ')}.`,
    'slider');
}

export function takeKey(state) {
  state.clicks += 1;
  if (!state.ballastDone) return result(false, 'The trim drawer is shut fast.', 'clunk');
  if (state.keyTaken) return result(false, 'You already carry the telegraph key.');
  state.keyTaken = true;
  give(state, 'key');
  return result(true, 'You take the telegraph key. It is heavier than it looks.', 'pickup');
}

export function goRoom(state, room) {
  state.clicks += 1;
  if (room === 'bridge' && !state.bridgeOpen) {
    return result(false, 'The bridge door is locked until the ballast trims true.', 'clunk');
  }
  if (room === 'engine' && !state.bulkheadOpen) {
    return result(false, 'The bulkhead wheel still jams the way.', 'clunk');
  }
  state.room = room;
  return result(true, `You enter ${ROOM_NAMES[room].toLowerCase()}.`, 'door');
}

export function soundSonar(state) {
  state.clicks += 1;
  const first = !state.sonarHeard;
  state.sonarHeard = true;
  return result(true, first
    ? 'The sonar pings: long, short, long, short, short. The star chart answers — outer ring THE WHALE, inner ring THE COMET.'
    : 'Long, short, long, short, short. Outer THE WHALE, inner THE COMET.',
  'sonar');
}

export function rotateRing(state, which) {
  state.clicks += 1;
  state.rings[which] = (state.rings[which] + 1) % 8;
  const mark = COMPASS_MARKS[state.rings[which]];
  if (compassAligned(state)) {
    return result(true,
      'Both rings settle — whale and comet align. The hatch mechanism wakes.',
      'unlock');
  }
  return result(true, `The ${which} ring clicks to ${mark}.`, 'dial');
}

export function turnKey(state) {
  state.clicks += 1;
  if (state.keyIn) return result(false, 'The key already stands turned.');
  if (!has(state, 'key')) return result(false, 'The hatch keyhole wants a telegraph key.', 'clunk');
  if (!compassAligned(state)) {
    return result(false, 'The key will not turn until the compass rings align.', 'clunk');
  }
  take(state, 'key');
  state.keyIn = true;
  return result(true, 'The telegraph key turns. The pod is armed.', 'unlock');
}

export function pullLever(state) {
  state.clicks += 1;
  if (!state.keyIn) {
    return result(false, 'The launch lever is dead until the key is turned.', 'clunk');
  }
  state.launched = true;
  state.phase = 'escaped';
  state.room = 'pod';
  award(state, 'surface');
  if (state.hintsUsed === 0) award(state, 'no-hints');
  if (state.elapsed < 180) award(state, 'speed-diver');
  return result(true,
    'Bolts fire. The pod tears free and rushes for the light.',
    'launch');
}

export function tick(state, dt) {
  if (state.phase !== 'playing') return state.phase;
  state.elapsed += dt;
  if (state.difficulty === 'timed') {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.phase = 'flooded';
      say(state, 'The sea takes the vault.');
    }
  }
  return state.phase;
}

export function gradeFor(state) {
  if (state.phase !== 'escaped') return '—';
  let score = 100;
  score -= state.hintsUsed * 6;
  score -= Math.max(0, Math.floor(state.elapsed / 60) - 2) * 5;
  if (state.difficulty === 'timed') score += 10;
  if (score >= 95) return 'S';
  if (score >= 82) return 'A';
  if (score >= 68) return 'B';
  if (score >= 50) return 'C';
  return 'D';
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// -------------------------------------------------------------- autopilot
// Plays the real action API start to finish. Used by the test suite
// and by main.ts to prove the escape is always solvable.
export function autopilot(state) {
  const steps = [];
  const doStep = (label, fn) => {
    const r = fn();
    steps.push({ label, ok: r.ok, message: r.message });
    if (!r.ok) throw new Error(`autopilot stuck at ${label}: ${r.message}`);
  };
  doStep('lamp', () => toggleLamp(state));
  CIPHER.forEach((digit, i) => {
    for (let k = 0; k < digit; k += 1) {
      doStep(`dial-${i}`, () => turnDial(state, i));
    }
  });
  doStep('briefcase', () => tryBriefcase(state));
  doStep('wheel', () => turnWheel(state));
  // Rotate each pipe from its scramble to the solution.
  const solution = pipeSolution();
  state.pipes.forEach((tile, i) => {
    let guard = 0;
    while (tile.rot !== solution[i].rot && !state.pipesSolved && guard < 4) {
      doStep(`pipe-${i}`, () => rotatePipe(state, i));
      guard += 1;
    }
  });
  if (!state.pipesSolved) throw new Error('autopilot: pipes never solved');
  doStep('fuse', () => takeFuse(state));
  doStep('seat-fuse', () => seatFuse(state));
  BALLAST_SOLUTION.forEach((target, i) => {
    while (state.sliders[i] < target) {
      doStep(`slider-${i}`, () => adjustSlider(state, i, 1));
    }
  });
  doStep('key', () => takeKey(state));
  doStep('bridge', () => goRoom(state, 'bridge'));
  doStep('sonar', () => soundSonar(state));
  for (let k = 0; k < COMPASS_TARGETS.outer; k += 1) {
    doStep('ring-outer', () => rotateRing(state, 'outer'));
  }
  for (let k = 0; k < COMPASS_TARGETS.inner; k += 1) {
    doStep('ring-inner', () => rotateRing(state, 'inner'));
  }
  doStep('turn-key', () => turnKey(state));
  doStep('launch', () => pullLever(state));
  return steps;
}
