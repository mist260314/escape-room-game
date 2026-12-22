// ABYSSAL VAULT engine tests — run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame, toggleLamp, turnDial, tryBriefcase, turnWheel,
  rotatePipe, takeFuse, seatFuse, adjustSlider, takeKey, goRoom,
  soundSonar, rotateRing, turnKey, pullLever, tick, askHint,
  objective, compassAligned, gradeFor, formatTime, autopilot,
  freshPipes, pipeSolution, pipeFlow, ballastNeedles, ballastSolved,
  BALLAST_SOLUTION, BALLAST_TARGETS, CIPHER, ACHIEVEMENTS, has,
} from '../game/src/engine.js';

test('the pipe board never starts solved, and its solution routes steam', () => {
  assert.equal(pipeFlow(freshPipes()).turbine, false);
  const flow = pipeFlow(pipeSolution());
  assert.equal(flow.turbine, true);
  for (const i of [4, 5, 9, 10, 6, 7]) {
    assert.ok(flow.powered.has(i), `route tile ${i} powered`);
  }
});

test('pipe scramble is deterministic and every tile is off-solution', () => {
  assert.deepEqual(freshPipes(), freshPipes());
  const solution = pipeSolution();
  freshPipes().forEach((tile, i) => {
    if (tile.type === 'straight') {
      assert.notEqual(tile.rot % 2, solution[i].rot % 2, `tile ${i}`);
    } else {
      assert.notEqual(tile.rot, solution[i].rot, `tile ${i}`);
    }
  });
});

test('ballast trim has exactly one solution in range', () => {
  assert.deepEqual(ballastNeedles(BALLAST_SOLUTION), BALLAST_TARGETS);
  const solutions = [];
  for (let a = 0; a <= 4; a += 1) {
    for (let b = 0; b <= 4; b += 1) {
      for (let c = 0; c <= 4; c += 1) {
        if (ballastSolved([a, b, c])) solutions.push([a, b, c]);
      }
    }
  }
  assert.deepEqual(solutions, [BALLAST_SOLUTION]);
});

test('the cabin chain: UV cipher opens the briefcase for the wrench', () => {
  const s = createGame();
  assert.equal(turnWheel(s).ok, false, 'wheel jammed without wrench');
  assert.equal(tryBriefcase(s).ok, false, 'dials at 0-0-0 refuse');
  toggleLamp(s);
  assert.equal(s.uvOn, true);
  assert.equal(s.cipherSeen, true);
  CIPHER.forEach((d, i) => { for (let k = 0; k < d; k += 1) turnDial(s, i); });
  assert.equal(tryBriefcase(s).ok, true);
  assert.ok(has(s, 'wrench'));
  assert.equal(turnWheel(s).ok, true);
  assert.equal(s.room, 'engine');
});

test('wrong dials refuse, dials wrap around', () => {
  const s = createGame();
  for (let k = 0; k < 10; k += 1) turnDial(s, 0);
  assert.equal(s.dials[0], 0);
  turnDial(s, 0, -1);
  assert.equal(s.dials[0], 9);
  assert.equal(tryBriefcase(s).ok, false);
});

test('engine chain: pipes drop the fuse, fuse wakes the board', () => {
  const s = createGame();
  toggleLamp(s);
  CIPHER.forEach((d, i) => { for (let k = 0; k < d; k += 1) turnDial(s, i); });
  tryBriefcase(s);
  turnWheel(s);
  assert.equal(takeFuse(s).ok, false, 'no fuse before steam');
  assert.equal(adjustSlider(s, 0, 1).ok, false, 'board dark without fuse');
  const solution = pipeSolution();
  s.pipes.forEach((tile, i) => {
    let guard = 0;
    while (tile.rot !== solution[i].rot && !s.pipesSolved && guard < 4) {
      rotatePipe(s, i);
      guard += 1;
    }
  });
  assert.equal(s.pipesSolved, true);
  assert.equal(s.fuseDropped, true);
  assert.equal(takeFuse(s).ok, true);
  assert.ok(has(s, 'fuse'));
  assert.equal(seatFuse(s).ok, true);
  assert.equal(has(s, 'fuse'), false);
});

test('ballast trim unlocks the key drawer and the bridge', () => {
  const s = createGame();
  autopilotToBallast(s);
  assert.equal(goRoom(s, 'bridge').ok, false, 'bridge locked before trim');
  assert.equal(takeKey(s).ok, false, 'drawer shut before trim');
  BALLAST_SOLUTION.forEach((target, i) => {
    while (s.sliders[i] < target) adjustSlider(s, i, 1);
  });
  assert.equal(s.ballastDone, true);
  assert.equal(s.bridgeOpen, true);
  assert.equal(takeKey(s).ok, true);
  assert.ok(has(s, 'key'));
  assert.equal(goRoom(s, 'bridge').ok, true);
});

function autopilotToBallast(s) {
  toggleLamp(s);
  CIPHER.forEach((d, i) => { for (let k = 0; k < d; k += 1) turnDial(s, i); });
  tryBriefcase(s);
  turnWheel(s);
  const solution = pipeSolution();
  s.pipes.forEach((tile, i) => {
    let guard = 0;
    while (tile.rot !== solution[i].rot && !s.pipesSolved && guard < 4) {
      rotatePipe(s, i);
      guard += 1;
    }
  });
  takeFuse(s);
  seatFuse(s);
}

test('bridge chain: sonar, compass rings, key, lever', () => {
  const s = createGame();
  autopilotToBallast(s);
  BALLAST_SOLUTION.forEach((target, i) => {
    while (s.sliders[i] < target) adjustSlider(s, i, 1);
  });
  takeKey(s);
  goRoom(s, 'bridge');
  assert.equal(pullLever(s).ok, false, 'lever dead before key');
  assert.equal(turnKey(s).ok, false, 'key refuses before alignment');
  soundSonar(s);
  assert.equal(s.sonarHeard, true);
  for (let k = 0; k < 3; k += 1) rotateRing(s, 'outer');
  assert.equal(compassAligned(s), false);
  for (let k = 0; k < 6; k += 1) rotateRing(s, 'inner');
  assert.equal(compassAligned(s), true);
  assert.equal(turnKey(s).ok, true);
  assert.equal(pullLever(s).ok, true);
  assert.equal(s.phase, 'escaped');
  assert.ok(s.achievements.includes('surface'));
});

test('autopilot escapes from a fresh game on both difficulties', () => {
  for (const difficulty of ['relaxed', 'timed']) {
    const s = createGame(difficulty);
    const steps = autopilot(s);
    assert.ok(steps.length > 30, `${difficulty}: ${steps.length} steps`);
    assert.ok(steps.every((step) => step.ok));
    assert.equal(s.phase, 'escaped');
    assert.equal(s.room, 'pod');
  }
});

test('objective always names the next step and advances monotonically', () => {
  const s = createGame();
  const stages = [objective(s).stage];
  const record = () => stages.push(objective(s).stage);
  toggleLamp(s); record();
  CIPHER.forEach((d, i) => { for (let k = 0; k < d; k += 1) turnDial(s, i); });
  tryBriefcase(s); record();
  turnWheel(s); record();
  const solution = pipeSolution();
  s.pipes.forEach((tile, i) => {
    let guard = 0;
    while (tile.rot !== solution[i].rot && !s.pipesSolved && guard < 4) {
      rotatePipe(s, i);
      guard += 1;
    }
  });
  record();
  takeFuse(s); record();
  seatFuse(s); record();
  BALLAST_SOLUTION.forEach((target, i) => {
    while (s.sliders[i] < target) adjustSlider(s, i, 1);
  });
  record();
  takeKey(s); record();
  goRoom(s, 'bridge'); record();
  soundSonar(s); record();
  for (let k = 0; k < 3; k += 1) rotateRing(s, 'outer');
  for (let k = 0; k < 6; k += 1) rotateRing(s, 'inner');
  record();
  turnKey(s); record();
  for (let i = 1; i < stages.length; i += 1) {
    assert.ok(stages[i] > stages[i - 1], `stage ${stages[i - 1]} -> ${stages[i]}`);
  }
  assert.ok(objective(s).text.includes('LAUNCH'));
});

test('hints escalate from nudge to explicit answer with a highlight', () => {
  const s = createGame();
  const first = askHint(s);
  assert.equal(first.level, 1);
  assert.equal(first.highlight, null);
  const second = askHint(s);
  assert.equal(second.level, 2);
  assert.equal(second.highlight, 'lamp');
  assert.equal(s.hintsUsed, 2);
});

test('timed mode floods at zero; relaxed never does', () => {
  const timed = createGame('timed');
  tick(timed, 299);
  assert.equal(timed.phase, 'playing');
  tick(timed, 2);
  assert.equal(timed.phase, 'flooded');
  const relaxed = createGame('relaxed');
  tick(relaxed, 100000);
  assert.equal(relaxed.phase, 'playing');
});

test('achievements and grading reward a clean fast escape', () => {
  const s = createGame('timed');
  s.elapsed = 120;
  autopilot(s);
  for (const id of ['first-light', 'pipewright', 'trimmed', 'no-hints', 'speed-diver', 'surface']) {
    assert.ok(s.achievements.includes(id), id);
  }
  assert.equal(gradeFor(s), 'S');
  assert.equal(ACHIEVEMENTS.length, 6);
});

test('formatTime renders m:ss', () => {
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(65), '1:05');
  assert.equal(formatTime(300), '5:00');
});
