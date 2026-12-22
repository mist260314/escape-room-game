// ABYSSAL VAULT — Canvas 2D presentation.
//
// A 2.5D Art Deco diorama: front wall, slanted side walls and floor,
// framed by abyssal black. Deep-sea teal fights Edison amber in every
// frame; brass panels get fake bevels (pale top-left, dark
// bottom-right), lamps pool radial light, and anything glowing is
// composited with 'lighter' so tubes, steam and bioluminescence burn
// through the gloom. Hotspot rectangles live here, next to the art
// they cover, so hover glow and click targets can never drift apart.

import {
  ROOM_NAMES, CIPHER_ROMAN, ACHIEVEMENTS, COMPASS_MARKS,
  pipeFlow, tilePorts, ballastNeedles, BALLAST_TARGETS, BALLAST_NAMES,
  objective, compassAligned, formatTime, has,
} from './engine.js';

export const W = 1280;
export const H = 720;

const TEAL_DARK = '#06222b';
const TEAL = '#0b3d4a';
const TEAL_LIT = '#14606f';
const CYAN = '#57e6d9';
const BRASS = '#c9973f';
const BRASS_LIT = '#ffe4a0';
const BRASS_DARK = '#3d280e';
const AMBER = '#ffb347';
const WOOD = '#4a2c17';
const WOOD_LIT = '#6d4423';
const CREAM = '#f3e5c3';
const VIOLET = '#b78cff';

// ------------------------------------------------------------ hotspots
export function hotspots(state, ui) {
  if (ui.screen === 'title') {
    return [
      { id: 'title-relaxed', x: 440, y: 452, w: 400, h: 56, label: 'PLAY — RELAXED' },
      { id: 'title-timed', x: 440, y: 520, w: 400, h: 56, label: 'PLAY — TIMED 5:00' },
      { id: 'title-achievements', x: 540, y: 592, w: 200, h: 40, label: 'ACHIEVEMENTS' },
    ];
  }
  if (ui.screen === 'achievements') {
    return [{ id: 'close-overlay', x: 565, y: 596, w: 150, h: 44, label: 'CLOSE' }];
  }
  if (state.phase === 'escaped' || state.phase === 'flooded') {
    return [{ id: 'play-again', x: 490, y: 602, w: 300, h: 54, label: 'DIVE AGAIN' }];
  }
  if (ui.panel === 'briefcase') {
    return [
      { id: 'dial-0', x: 516, y: 300, w: 104, h: 146, label: 'First dial — click to turn' },
      { id: 'dial-1', x: 656, y: 300, w: 104, h: 146, label: 'Second dial — click to turn' },
      { id: 'dial-2', x: 796, y: 300, w: 104, h: 146, label: 'Third dial — click to turn' },
      { id: 'briefcase-open', x: 588, y: 486, w: 240, h: 54, label: 'TRY THE LATCHES' },
      { id: 'close-panel', x: 922, y: 168, w: 44, h: 44, label: 'Close' },
    ];
  }
  const list = [
    { id: 'hint', x: 1088, y: 18, w: 80, h: 38, label: 'HINT' },
    { id: 'mute', x: 1176, y: 18, w: 88, h: 38, label: ui.muted ? 'SOUND ON' : 'MUTE' },
  ];
  // Room tabs appear once the way onward exists.
  if (state.bulkheadOpen) {
    list.push(
      { id: 'nav-cabin', x: 760, y: 18, w: 104, h: 38, label: 'CABIN' },
      { id: 'nav-engine', x: 872, y: 18, w: 112, h: 38, label: 'ENGINE' },
    );
    if (state.bridgeOpen) {
      list.push({ id: 'nav-bridge', x: 992, y: 18, w: 96, h: 38, label: 'BRIDGE' });
    }
  }
  if (state.room === 'cabin') {
    list.push(
      { id: 'porthole', x: 212, y: 182, w: 236, h: 236, label: 'The porthole' },
      { id: 'lamp', x: 736, y: 286, w: 132, h: 196, label: 'Desk lamp — click the switch' },
      { id: 'briefcase', x: 520, y: 424, w: 216, h: 112, label: 'Brass briefcase' },
      { id: 'wheel', x: 952, y: 218, w: 196, h: 348, label: 'Bulkhead wheel' },
    );
  } else if (state.room === 'engine') {
    for (let i = 0; i < 16; i += 1) {
      list.push({
        id: `pipe-${i}`,
        x: 312 + (i % 4) * 100,
        y: 162 + Math.floor(i / 4) * 100,
        w: 94,
        h: 94,
        label: 'Pipe tile — click to rotate',
      });
    }
    for (let i = 0; i < 3; i += 1) {
      list.push(
        { id: `slider-${i}-up`, x: 782 + i * 104, y: 318, w: 72, h: 96, label: `${BALLAST_NAMES[i]} slider up` },
        { id: `slider-${i}-down`, x: 782 + i * 104, y: 424, w: 72, h: 96, label: `${BALLAST_NAMES[i]} slider down` },
      );
    }
    list.push({ id: 'board', x: 740, y: 150, w: 330, h: 150, label: 'Ballast control board' });
    if (state.fuseDropped && !state.fuseIn && !has(state, 'fuse')) {
      list.push({ id: 'fuse', x: 862, y: 566, w: 110, h: 62, label: 'Glowing fuse' });
    }
    if (state.ballastDone && !state.keyTaken) {
      list.push({ id: 'key', x: 740, y: 556, w: 330, h: 72, label: 'Telegraph key in the drawer' });
    }
    list.push({ id: 'bridge-door', x: 1096, y: 218, w: 116, h: 348, label: 'Bridge door' });
  } else if (state.room === 'bridge') {
    list.push(
      { id: 'chart', x: 132, y: 132, w: 178, h: 238, label: 'Star chart' },
      { id: 'sonar', x: 132, y: 420, w: 268, h: 160, label: 'Sonar switch' },
      { id: 'compass-inner', x: 588, y: 448, w: 104, h: 104, label: 'Inner compass ring — click to turn' },
      { id: 'compass-outer', x: 516, y: 376, w: 248, h: 248, label: 'Outer compass ring — click to turn' },
      { id: 'keyhole', x: 800, y: 486, w: 96, h: 96, label: 'Hatch keyhole' },
      { id: 'lever', x: 952, y: 396, w: 168, h: 228, label: 'Launch lever' },
    );
  }
  return list;
}

// ------------------------------------------------------------- helpers
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function brassPanel(ctx, x, y, w, h, fill = '#7a5a24') {
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, 'rgba(255,240,200,0.22)');
  grad.addColorStop(0.45, 'rgba(255,240,200,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = BRASS_LIT;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 3, y + h - 4);
  ctx.lineTo(x + 3, y + 3);
  ctx.lineTo(x + w - 4, y + 3);
  ctx.stroke();
  ctx.strokeStyle = BRASS_DARK;
  ctx.beginPath();
  ctx.moveTo(x + w - 3, y + 4);
  ctx.lineTo(x + w - 3, y + h - 3);
  ctx.lineTo(x + 4, y + h - 3);
  ctx.stroke();
  // corner rivets (skipped on slim buttons, where they eat the label)
  if (h < 46) return;
  ctx.fillStyle = BRASS_LIT;
  for (const [rx, ry] of [[x + 14, y + 14], [x + w - 14, y + 14], [x + 14, y + h - 14], [x + w - 14, y + h - 14]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function glowDot(ctx, x, y, r, color, alpha = 0.55) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, color);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function text(ctx, str, x, y, { size = 20, color = CREAM, align = 'center', font = 'Georgia', weight = 'bold', spacing = 0 } = {}) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (spacing && 'letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(str, x, y);
  ctx.restore();
}

function decoSunburst(ctx, cx, cy, r, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55);
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- rooms
function drawShell(ctx, state, t) {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#03141a');
  bg.addColorStop(1, '#010a0e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  // drifting plankton outside the hull
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i += 1) {
    const x = (i * 173 + Math.sin(t * 0.3 + i) * 14) % W;
    const y = (i * 97 + t * (4 + (i % 5))) % H;
    ctx.globalAlpha = 0.12 + 0.1 * Math.sin(t * 2 + i * 1.7);
    ctx.fillStyle = CYAN;
    ctx.beginPath();
    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // side walls + floor + ceiling (the diorama slant)
  ctx.fillStyle = '#12333d';
  ctx.beginPath();
  ctx.moveTo(56, 128); ctx.lineTo(150, 84); ctx.lineTo(150, 560); ctx.lineTo(56, 648);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1224, 128); ctx.lineTo(1130, 84); ctx.lineTo(1130, 560); ctx.lineTo(1224, 648);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0d2a33';
  ctx.beginPath();
  ctx.moveTo(56, 128); ctx.lineTo(150, 84); ctx.lineTo(1130, 84); ctx.lineTo(1224, 128);
  ctx.closePath(); ctx.fill();
  const floor = ctx.createLinearGradient(0, 560, 0, 648);
  floor.addColorStop(0, WOOD_LIT);
  floor.addColorStop(1, WOOD);
  ctx.fillStyle = floor;
  ctx.beginPath();
  ctx.moveTo(150, 560); ctx.lineTo(1130, 560); ctx.lineTo(1224, 648); ctx.lineTo(56, 648);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 9; i += 1) {
    const xTop = 150 + i * 122.5;
    const xBot = 56 + i * 146;
    ctx.beginPath();
    ctx.moveTo(xTop, 560);
    ctx.lineTo(xBot, 648);
    ctx.stroke();
  }
  // back wall with panel seams
  const wall = ctx.createLinearGradient(0, 84, 0, 560);
  wall.addColorStop(0, state.uvOn && state.room === 'cabin' ? '#2a2350' : TEAL);
  wall.addColorStop(1, TEAL_DARK);
  ctx.fillStyle = wall;
  ctx.fillRect(150, 84, 980, 476);
  ctx.strokeStyle = 'rgba(201,151,63,0.28)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 8; i += 1) {
    ctx.beginPath();
    ctx.moveTo(150 + i * 122.5, 84);
    ctx.lineTo(150 + i * 122.5, 560);
    ctx.stroke();
  }
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3;
  ctx.strokeRect(150, 84, 980, 476);
  // hanging Edison bulbs
  for (const bx of [330, 640, 950]) {
    ctx.strokeStyle = '#1c1206';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx, 84);
    ctx.lineTo(bx, 128);
    ctx.stroke();
    glowDot(ctx, bx, 142, 92, 'rgba(255,179,71,0.85)', 0.34);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(bx, 142, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = BRASS_DARK;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawPorthole(ctx, state, t) {
  const cx = 330;
  const cy = 300;
  const r = 104;
  glowDot(ctx, cx, cy, 190, 'rgba(87,230,217,0.8)', 0.3);
  const sea = ctx.createRadialGradient(cx - 30, cy - 40, 10, cx, cy, r);
  sea.addColorStop(0, '#1b7f8c');
  sea.addColorStop(0.6, '#0a4256');
  sea.addColorStop(1, '#04222e');
  ctx.fillStyle = sea;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  // bioluminescent motes
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i += 1) {
    const x = cx - r + ((i * 61 + t * (6 + (i % 4) * 3)) % (r * 2));
    const y = cy - r + ((i * 83) % (r * 2)) + Math.sin(t + i) * 6;
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(t * 2.4 + i * 2.1);
    ctx.fillStyle = i % 3 ? CYAN : '#9dffb0';
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  // the giant tentacle, drifting past
  const sway = Math.sin(t * 0.45) * 16;
  ctx.strokeStyle = '#0a2e3a';
  ctx.lineCap = 'round';
  for (let seg = 0; seg < 7; seg += 1) {
    ctx.lineWidth = 34 - seg * 4;
    ctx.beginPath();
    const x0 = cx - 130 + seg * 34;
    const y0 = cy + 78 - seg * 16 + Math.sin(t * 0.9 + seg * 0.8) * 12 + sway * (seg / 7);
    const x1 = cx - 130 + (seg + 1) * 34;
    const y1 = cy + 78 - (seg + 1) * 16 + Math.sin(t * 0.9 + (seg + 1) * 0.8) * 12 + sway * ((seg + 1) / 7);
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(160,240,230,0.5)';
  for (let seg = 1; seg < 7; seg += 1) {
    const x = cx - 130 + seg * 34;
    const y = cy + 92 - seg * 16 + Math.sin(t * 0.9 + seg * 0.8) * 12 + sway * (seg / 7);
    ctx.beginPath();
    ctx.arc(x, y, 5 - seg * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // UV cipher scratched on the glass
  if (state.uvOn) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.shadowColor = VIOLET;
    ctx.shadowBlur = 18;
    text(ctx, CIPHER_ROMAN.join(' — '), cx, cy - 58, { size: 27, color: '#e6d6ff' });
    ctx.restore();
  }
  ctx.restore();
  // brass rim + bolts
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = BRASS_LIT;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 11, Math.PI * 0.9, Math.PI * 1.6);
  ctx.stroke();
  ctx.fillStyle = BRASS_DARK;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (r + 4), cy + Math.sin(a) * (r + 4), 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCabin(ctx, state, t) {
  drawPorthole(ctx, state, t);
  // desk
  ctx.fillStyle = WOOD;
  ctx.fillRect(486, 536, 380, 24);
  ctx.fillStyle = '#38200f';
  ctx.fillRect(510, 560, 26, 70);
  ctx.fillRect(816, 560, 26, 70);
  ctx.fillStyle = WOOD_LIT;
  ctx.fillRect(486, 530, 380, 8);
  // briefcase on the desk
  brassPanel(ctx, 520, 424, 216, 112, '#6d4f1e');
  ctx.strokeStyle = BRASS_DARK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(520, 462);
  ctx.lineTo(736, 462);
  ctx.stroke();
  ctx.strokeStyle = BRASS_LIT;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(628, 424, 26, Math.PI, 0);
  ctx.stroke();
  for (const lx of [566, 690]) {
    brassPanel(ctx, lx - 16, 448, 32, 30, '#8a6a2a');
  }
  text(ctx, state.briefcaseOpen ? 'OPEN' : state.dials.join(' · '), 628, 504, { size: 22, color: AMBER });
  // desk lamp with the UV switch
  const lampX = 802;
  ctx.strokeStyle = BRASS_DARK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(lampX, 530);
  ctx.quadraticCurveTo(lampX - 6, 440, lampX - 34, 392);
  ctx.stroke();
  ctx.fillStyle = BRASS;
  ctx.beginPath();
  ctx.ellipse(lampX, 534, 40, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  const shade = ctx.createLinearGradient(lampX - 70, 340, lampX, 400);
  shade.addColorStop(0, state.uvOn ? '#5a4390' : '#a87e33');
  shade.addColorStop(1, state.uvOn ? '#322257' : '#5d431a');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(lampX - 78, 398);
  ctx.lineTo(lampX - 44, 330);
  ctx.lineTo(lampX + 6, 330);
  ctx.lineTo(lampX + 18, 398);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = BRASS_LIT;
  ctx.lineWidth = 2;
  ctx.stroke();
  glowDot(ctx, lampX - 30, 410, 150,
    state.uvOn ? 'rgba(183,140,255,0.9)' : 'rgba(255,179,71,0.9)', 0.5);
  ctx.fillStyle = state.uvOn ? '#e6d6ff' : '#ffd98a';
  ctx.beginPath();
  ctx.arc(lampX - 30, 404, 13, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, state.uvOn ? 'UV' : 'LAMP', lampX - 30, 452, { size: 16, color: state.uvOn ? VIOLET : AMBER, spacing: 3 });
  // bulkhead door with wheel
  brassPanel(ctx, 952, 218, 196, 348, '#31525e');
  ctx.fillStyle = TEAL_DARK;
  rr(ctx, 972, 238, 156, 308, 60);
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 4;
  ctx.stroke();
  const wheelCx = 1050;
  const wheelCy = 392;
  const spin = state.bulkheadOpen ? t * 0.4 : 0.3;
  ctx.strokeStyle = state.bulkheadOpen ? CYAN : BRASS;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(wheelCx, wheelCy, 58, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 7;
  for (let i = 0; i < 4; i += 1) {
    const a = spin + (i / 4) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(wheelCx, wheelCy);
    ctx.lineTo(wheelCx + Math.cos(a) * 58, wheelCy + Math.sin(a) * 58);
    ctx.stroke();
  }
  ctx.fillStyle = BRASS_LIT;
  ctx.beginPath();
  ctx.arc(wheelCx, wheelCy, 13, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, state.bulkheadOpen ? 'ENGINE BAY →' : 'BULKHEAD', wheelCx, 268, { size: 17, color: CREAM, spacing: 2 });
  if (!state.bulkheadOpen) {
    text(ctx, has(state, 'wrench') ? 'USE THE WRENCH' : 'JAMMED', wheelCx, 502, { size: 15, color: AMBER, spacing: 2 });
  }
  // framed chart on the wall
  brassPanel(ctx, 196, 452, 268, 92, '#274b57');
  text(ctx, 'S.S. VAULT — DEPTH 412 M', 330, 482, { size: 16, color: CREAM, spacing: 1 });
  text(ctx, 'air for one hour. perhaps.', 330, 514, { size: 15, color: '#b9d6d2', weight: 'normal' });
}

function drawPipeTile(ctx, tile, x, y, size, powered, t) {
  brassPanel(ctx, x, y, size, size, powered ? '#7a5a24' : '#3a2c14');
  const cx = x + size / 2;
  const cy = y + size / 2;
  const ports = tilePorts(tile);
  ctx.lineCap = 'round';
  // pipe body
  ctx.strokeStyle = powered ? '#e8b45a' : '#8a6a35';
  ctx.lineWidth = 26;
  for (const d of ports) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + [0, 1, 0, -1][d] * size * 0.5, cy + [-1, 0, 1, 0][d] * size * 0.5);
    ctx.stroke();
  }
  ctx.strokeStyle = powered ? '#ffe4a0' : '#a87e33';
  ctx.lineWidth = 8;
  for (const d of ports) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + [0, 1, 0, -1][d] * size * 0.5, cy + [-1, 0, 1, 0][d] * size * 0.5);
    ctx.stroke();
  }
  if (powered) {
    glowDot(ctx, cx, cy, 52, 'rgba(255,200,110,0.9)', 0.4 + 0.14 * Math.sin(t * 6 + x));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255,244,214,0.85)';
    for (let i = 0; i < 3; i += 1) {
      const ph = (t * 1.6 + i / 3 + (x + y) / 900) % 1;
      ctx.globalAlpha = 0.5 * (1 - ph);
      ctx.beginPath();
      ctx.arc(cx + (ph - 0.5) * 30, cy - ph * 26, 4 + ph * 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.fillStyle = BRASS_DARK;
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = BRASS_LIT;
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawEngine(ctx, state, t) {
  // boiler (steam source, west)
  brassPanel(ctx, 150, 230, 140, 330, '#6d3b1e');
  ctx.fillStyle = '#2a1408';
  rr(ctx, 176, 420, 88, 104, 8);
  ctx.fill();
  glowDot(ctx, 220, 472, 74, 'rgba(255,120,40,0.95)', 0.55 + 0.12 * Math.sin(t * 7));
  ctx.fillStyle = '#ff9a3c';
  ctx.beginPath();
  ctx.ellipse(220, 486, 26, 34 + Math.sin(t * 9) * 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.ellipse(220, 496, 13, 20 + Math.cos(t * 11) * 4, 0, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'BOILER', 220, 272, { size: 17, color: CREAM, spacing: 3 });
  // steam feed pipe into the board
  ctx.strokeStyle = state.pipesSolved ? '#ffe4a0' : '#8a6a35';
  ctx.lineWidth = 20;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(290, 309);
  ctx.lineTo(312, 309);
  ctx.stroke();
  // the 4x4 pipe board
  brassPanel(ctx, 296, 146, 428, 428, '#1d3a44');
  const flow = pipeFlow(state.pipes);
  for (let i = 0; i < 16; i += 1) {
    drawPipeTile(ctx, state.pipes[i],
      312 + (i % 4) * 100, 162 + Math.floor(i / 4) * 100, 94,
      flow.powered.has(i), t);
  }
  text(ctx, state.pipesSolved ? 'STEAM ROUTED — TURBINE LIVE' : 'ROUTE STEAM: BOILER → TURBINE',
    510, 600, { size: 17, color: state.pipesSolved ? CYAN : CREAM, spacing: 1 });

  // turbine above the ballast board
  const tx = 905;
  const ty = 118;
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(tx, ty, 46, 0, Math.PI * 2);
  ctx.stroke();
  const spin = state.pipesSolved ? t * 5 : 0.4;
  ctx.lineWidth = 8;
  for (let i = 0; i < 6; i += 1) {
    const a = spin + (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(
      tx + Math.cos(a + 0.5) * 30, ty + Math.sin(a + 0.5) * 30,
      tx + Math.cos(a) * 44, ty + Math.sin(a) * 44);
    ctx.stroke();
  }
  if (state.pipesSolved) glowDot(ctx, tx, ty, 90, 'rgba(87,230,217,0.85)', 0.35);

  // ballast control board
  brassPanel(ctx, 740, 150, 330, 390, '#274b57');
  text(ctx, 'BALLAST TRIM', 762, 182, { size: 18, color: CREAM, align: 'left', spacing: 2 });
  const needles = ballastNeedles(state.sliders);
  for (let i = 0; i < 3; i += 1) {
    const gx = 818 + i * 104;
    const gy = 252;
    ctx.fillStyle = '#0a1e26';
    ctx.beginPath();
    ctx.arc(gx, gy, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 4;
    ctx.stroke();
    // green zone at the target
    const targetA = Math.PI * 0.75 + (BALLAST_TARGETS[i] / 8) * Math.PI * 1.5;
    ctx.strokeStyle = '#57e68a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(gx, gy, 34, targetA - 0.16, targetA + 0.16);
    ctx.stroke();
    const a = Math.PI * 0.75 + (Math.min(8, needles[i]) / 8) * Math.PI * 1.5;
    const inGreen = needles[i] === BALLAST_TARGETS[i];
    ctx.strokeStyle = state.fuseIn ? (inGreen ? '#57e68a' : AMBER) : '#5a6a6e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + Math.cos(a) * 32, gy + Math.sin(a) * 32);
    ctx.stroke();
    text(ctx, BALLAST_NAMES[i], gx, gy + 60, { size: 14, color: CREAM, spacing: 2 });
    // slider track + handle
    const trackY = 330;
    ctx.fillStyle = '#0a1e26';
    rr(ctx, gx - 12, trackY, 24, 176, 12);
    ctx.fill();
    ctx.strokeStyle = BRASS_DARK;
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let s = 0; s <= 4; s += 1) {
      const sy = trackY + 160 - s * 40;
      ctx.strokeStyle = 'rgba(243,229,195,0.4)';
      ctx.beginPath();
      ctx.moveTo(gx - 20, sy);
      ctx.lineTo(gx + 20, sy);
      ctx.stroke();
    }
    const hy = trackY + 160 - state.sliders[i] * 40;
    brassPanel(ctx, gx - 30, hy - 15, 60, 30, state.fuseIn ? '#8a6a2a' : '#54401c');
    text(ctx, String(state.sliders[i]), gx, hy, { size: 17, color: '#1c1206' });
  }
  if (!state.fuseIn) {
    // empty fuse socket, begging for the fuse
    ctx.strokeStyle = AMBER;
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    rr(ctx, 946, 164, 104, 34, 8);
    ctx.stroke();
    ctx.setLineDash([]);
    text(ctx, 'FUSE ?', 998, 182, { size: 15, color: AMBER, spacing: 2 });
  } else {
    glowDot(ctx, 998, 182, 54, 'rgba(255,200,110,0.9)', 0.4);
    drawFuseIcon(ctx, 998, 182, 0.9);
  }

  // dropped fuse / key drawer
  if (state.fuseDropped && !state.fuseIn && !has(state, 'fuse')) {
    glowDot(ctx, 917, 596, 72, 'rgba(255,200,110,0.95)', 0.55 + 0.15 * Math.sin(t * 5));
    drawFuseIcon(ctx, 917, 596, 1.5);
    text(ctx, 'FUSE', 917, 630, { size: 14, color: AMBER, spacing: 3 });
  }
  if (state.ballastDone && !state.keyTaken) {
    brassPanel(ctx, 740, 556, 330, 72, '#6d4f1e');
    drawKeyIcon(ctx, 850, 592, 1.4);
    text(ctx, 'TELEGRAPH KEY', 950, 592, { size: 17, color: AMBER, spacing: 2 });
  }

  // bridge door
  brassPanel(ctx, 1096, 218, 116, 348, state.bridgeOpen ? '#31525e' : '#3a3a42');
  ctx.fillStyle = TEAL_DARK;
  rr(ctx, 1112, 238, 84, 308, 38);
  ctx.fill();
  ctx.strokeStyle = state.bridgeOpen ? CYAN : BRASS_DARK;
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, 'BRIDGE', 1154, 300, { size: 16, color: CREAM, spacing: 2 });
  text(ctx, state.bridgeOpen ? 'OPEN →' : 'LOCKED', 1154, 500,
    { size: 14, color: state.bridgeOpen ? CYAN : AMBER, spacing: 1 });
  if (state.bridgeOpen) glowDot(ctx, 1154, 392, 80, 'rgba(87,230,217,0.8)', 0.3);
}

function drawBridge(ctx, state, t) {
  // great window: sea, stars of plankton, a passing whale
  brassPanel(ctx, 330, 100, 620, 264, '#274b57');
  const sea = ctx.createLinearGradient(0, 116, 0, 348);
  sea.addColorStop(0, '#0e5566');
  sea.addColorStop(1, '#03202c');
  ctx.fillStyle = sea;
  rr(ctx, 346, 116, 588, 232, 10);
  ctx.fill();
  ctx.save();
  rr(ctx, 346, 116, 588, 232, 10);
  ctx.clip();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 60; i += 1) {
    const x = 346 + ((i * 89 + t * (3 + (i % 4))) % 588);
    const y = 116 + ((i * 53) % 232) + Math.sin(t + i) * 5;
    ctx.globalAlpha = 0.25 + 0.3 * Math.abs(Math.sin(t * 1.8 + i));
    ctx.fillStyle = i % 4 ? CYAN : '#ffd98a';
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  // whale silhouette
  const wx = 640 + Math.sin(t * 0.16) * 190;
  const wy = 238 + Math.sin(t * 0.5) * 14;
  ctx.fillStyle = '#06232e';
  ctx.beginPath();
  ctx.ellipse(wx, wy, 150, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(wx - 140, wy);
  ctx.lineTo(wx - 205, wy - 44 + Math.sin(t * 1.4) * 10);
  ctx.lineTo(wx - 196, wy + 6);
  ctx.lineTo(wx - 205, wy + 40 + Math.sin(t * 1.4) * 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = CYAN;
  ctx.beginPath();
  ctx.arc(wx + 108, wy - 6, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(346 + i * 147, 116);
    ctx.lineTo(346 + i * 147, 348);
    ctx.stroke();
  }

  // star chart
  brassPanel(ctx, 132, 132, 178, 238, '#1d3a44');
  text(ctx, 'STAR CHART', 221, 162, { size: 16, color: CREAM, spacing: 2 });
  decoSunburst(ctx, 221, 240, 58, BRASS, 0.5);
  ctx.strokeStyle = CYAN;
  ctx.lineWidth = 2;
  ctx.beginPath();
  const stars = [[186, 268], [206, 232], [232, 246], [254, 214], [240, 196]];
  stars.forEach(([x, y], i) => {
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.fillStyle = '#eafffb';
  for (const [x, y] of stars) {
    ctx.beginPath();
    ctx.arc(x, y, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.sonarHeard) {
    text(ctx, 'OUTER: THE WHALE', 221, 322, { size: 14, color: AMBER });
    text(ctx, 'INNER: THE COMET', 221, 346, { size: 14, color: AMBER });
  } else {
    text(ctx, 'the sonar knows', 221, 330, { size: 14, color: '#b9d6d2', weight: 'normal' });
  }

  // sonar console with vacuum tubes
  brassPanel(ctx, 132, 420, 268, 160, '#274b57');
  text(ctx, 'SONAR', 266, 448, { size: 18, color: CREAM, spacing: 4 });
  for (let i = 0; i < 3; i += 1) {
    const tubeX = 196 + i * 70;
    const lit = state.sonarHeard && Math.sin(t * 4 + i * 2) > -0.2;
    if (lit) glowDot(ctx, tubeX, 512, 52, 'rgba(255,160,60,0.95)', 0.55);
    ctx.strokeStyle = 'rgba(220,240,240,0.7)';
    ctx.lineWidth = 2;
    rr(ctx, tubeX - 16, 478, 32, 62, 14);
    ctx.stroke();
    ctx.strokeStyle = lit ? '#ffb347' : '#6a5a3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tubeX - 8, 534);
    ctx.lineTo(tubeX, 492);
    ctx.lineTo(tubeX + 8, 534);
    ctx.stroke();
  }
  text(ctx, state.sonarHeard ? 'LONG SHORT LONG SHORT SHORT' : 'CLICK TO SOUND',
    266, 562, { size: 12, color: state.sonarHeard ? CYAN : AMBER });

  // compass hatch: two concentric rings
  const cx = 640;
  const cy = 500;
  decoSunburst(ctx, cx, cy, 138, BRASS, 0.35);
  const aligned = compassAligned(state);
  if (aligned) glowDot(ctx, cx, cy, 170, 'rgba(87,230,138,0.85)', 0.35);
  // outer ring
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.arc(cx, cy, 104, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = BRASS_DARK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 119, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 89, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const a = -Math.PI / 2 + ((i - state.rings.outer) / 8) * Math.PI * 2;
    const x = cx + Math.cos(a) * 104;
    const y = cy + Math.sin(a) * 104;
    ctx.fillStyle = i === 3 ? '#57e68a' : CREAM;
    ctx.beginPath();
    ctx.arc(x, y, i === 3 ? 8 : 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // inner ring
  ctx.strokeStyle = '#a87e33';
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.arc(cx, cy, 66, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const a = -Math.PI / 2 + ((i - state.rings.inner) / 8) * Math.PI * 2;
    const x = cx + Math.cos(a) * 66;
    const y = cy + Math.sin(a) * 66;
    ctx.fillStyle = i === 6 ? '#57e68a' : AMBER;
    ctx.beginPath();
    ctx.arc(x, y, i === 6 ? 7 : 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = TEAL_DARK;
  ctx.beginPath();
  ctx.arc(cx, cy, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = aligned ? '#57e68a' : BRASS;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'POD', cx, cy - 22, { size: 16, color: CREAM, spacing: 3 });
  text(ctx, aligned ? 'ALIGNED' : 'HATCH', cx, cy + 2,
    { size: 12, color: aligned ? '#57e68a' : AMBER, spacing: 2 });
  text(ctx, `${COMPASS_MARKS[state.rings.outer].replace('THE ', '')} · ${COMPASS_MARKS[state.rings.inner].replace('THE ', '')}`,
    cx, cy + 24, { size: 11, color: '#b9d6d2', spacing: 1 });
  // alignment notch at top
  ctx.fillStyle = '#57e68a';
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy - 132);
  ctx.lineTo(cx + 10, cy - 132);
  ctx.lineTo(cx, cy - 114);
  ctx.closePath();
  ctx.fill();
  // keyhole
  brassPanel(ctx, 800, 486, 96, 96, state.keyIn ? '#2e5e3a' : '#54401c');
  if (state.keyIn) {
    drawKeyIcon(ctx, 848, 534, 1.2);
  } else {
    ctx.fillStyle = '#0a1e26';
    ctx.beginPath();
    ctx.arc(848, 520, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(842, 520, 12, 30);
  }
  text(ctx, state.keyIn ? 'ARMED' : 'KEY', 848, 600, { size: 14, color: state.keyIn ? '#57e68a' : AMBER, spacing: 2 });

  // launch lever
  brassPanel(ctx, 952, 396, 168, 228, '#4a2c17');
  text(ctx, 'LAUNCH', 1036, 428, { size: 19, color: CREAM, spacing: 4 });
  ctx.strokeStyle = '#1c1206';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(1036, 580);
  ctx.lineTo(1036, 470);
  ctx.stroke();
  ctx.strokeStyle = state.keyIn ? '#e8b45a' : '#6a5a3a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(1036, 580);
  ctx.lineTo(1036, 472);
  ctx.stroke();
  if (state.keyIn) glowDot(ctx, 1036, 462, 64, 'rgba(255,90,60,0.95)', 0.55 + 0.2 * Math.sin(t * 6));
  ctx.fillStyle = state.keyIn ? '#ff5a3c' : '#7a4a3a';
  ctx.beginPath();
  ctx.arc(1036, 462, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = BRASS_LIT;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, state.keyIn ? 'PULL!' : 'LOCKED', 1036, 606,
    { size: 15, color: state.keyIn ? '#ff8a6a' : '#b9a68a', spacing: 2 });
}

// ---------------------------------------------------------------- icons
function drawWrenchIcon(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(-0.7);
  ctx.strokeStyle = '#e8b45a';
  ctx.lineCap = 'round';
  // handle
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.lineTo(8, 0);
  ctx.stroke();
  // open jaw: a ring with a wedge cut toward the handle's far end
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(20, 0, 12, 0.65, Math.PI * 2 - 0.65);
  ctx.stroke();
  ctx.restore();
}

function drawFuseIcon(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(190,240,240,0.35)';
  rr(ctx, -26, -11, 52, 22, 10);
  ctx.fill();
  ctx.strokeStyle = '#cfe8e4';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(-6, -6);
  ctx.lineTo(4, 6);
  ctx.lineTo(18, 0);
  ctx.stroke();
  ctx.fillStyle = BRASS;
  ctx.fillRect(-34, -9, 9, 18);
  ctx.fillRect(25, -9, 9, 18);
  ctx.restore();
}

function drawKeyIcon(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#e8b45a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(-20, 0, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.lineTo(30, 0);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(18, 12);
  ctx.moveTo(29, 0);
  ctx.lineTo(29, 15);
  ctx.stroke();
  ctx.restore();
}

const ITEM_DRAW = { wrench: drawWrenchIcon, fuse: drawFuseIcon, key: drawKeyIcon };
const ITEM_NAMES = { wrench: 'WRENCH', fuse: 'FUSE', key: 'KEY' };

// ------------------------------------------------------------------ HUD
function drawHud(ctx, state, ui, t) {
  // objective pill, top-left
  const obj = objective(state);
  ctx.save();
  rr(ctx, 18, 16, 700, 42, 21);
  ctx.fillStyle = 'rgba(4,26,33,0.88)';
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  text(ctx, 'OBJECTIVE:', 38, 38, { size: 16, color: AMBER, align: 'left', spacing: 1 });
  text(ctx, obj.text, 168, 38, { size: 16, color: CREAM, align: 'left' });
  // timer under the pill
  const timeText = state.difficulty === 'timed'
    ? `AIR ${formatTime(state.timeLeft)}`
    : formatTime(state.elapsed);
  const danger = state.difficulty === 'timed' && state.timeLeft < 60;
  text(ctx, `${ROOM_NAMES[state.room]} · ${timeText}`, 38, 78,
    { size: 15, color: danger ? '#ff8a6a' : '#b9d6d2', align: 'left', spacing: 2 });

  // inventory: five riveted slots
  const invY = 656;
  for (let i = 0; i < 5; i += 1) {
    const x = 400 + i * 100;
    brassPanel(ctx, x, invY, 88, 56, '#274b57');
    const item = state.inventory[i];
    if (item) {
      if (item === 'fuse') glowDot(ctx, x + 44, invY + 24, 40, 'rgba(255,200,110,0.9)', 0.5);
      ITEM_DRAW[item](ctx, x + 44, invY + 21, 0.62);
      text(ctx, ITEM_NAMES[item], x + 44, invY + 47, { size: 11, color: AMBER, spacing: 2 });
    }
  }
  text(ctx, 'INVENTORY', 340, invY + 28, { size: 13, color: '#b9d6d2', align: 'right', spacing: 2 });

  // message toast
  if (ui.message) {
    ctx.save();
    rr(ctx, 150, 606, 760, 40, 12);
    ctx.fillStyle = 'rgba(4,26,33,0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,151,63,0.7)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
    text(ctx, ui.message, 530, 627, { size: 16, color: CREAM, weight: 'normal' });
  }
  if (ui.hintText) {
    ctx.save();
    rr(ctx, 150, 560, 760, 40, 12);
    ctx.fillStyle = 'rgba(38,28,64,0.92)';
    ctx.fill();
    ctx.strokeStyle = VIOLET;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
    text(ctx, `HINT: ${ui.hintText}`, 530, 581, { size: 15, color: '#e6d6ff', weight: 'normal' });
  }
}

function drawButtons(ctx, state, ui) {
  for (const spot of hotspots(state, ui)) {
    const isButton = spot.id.startsWith('title-') || spot.id === 'hint'
      || spot.id === 'mute' || spot.id.startsWith('nav-')
      || spot.id === 'play-again' || spot.id === 'close-overlay'
      || spot.id === 'briefcase-open';
    if (isButton) {
      const active = (spot.id === `nav-${state.room}`);
      brassPanel(ctx, spot.x, spot.y, spot.w, spot.h, active ? '#8a6a2a' : '#274b57');
      text(ctx, spot.label, spot.x + spot.w / 2, spot.y + spot.h / 2,
        { size: spot.h > 44 ? 21 : 14, color: active ? '#1c1206' : CREAM, spacing: 1 });
    }
    if (ui.hoverId === spot.id && !isButton) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,228,160,0.95)';
      ctx.lineWidth = 3;
      ctx.shadowColor = AMBER;
      ctx.shadowBlur = 14;
      rr(ctx, spot.x, spot.y, spot.w, spot.h, 12);
      ctx.stroke();
      ctx.restore();
      if (spot.label) {
        ctx.save();
        const w = Math.max(150, spot.label.length * 9 + 24);
        rr(ctx, 640 - w / 2, 66, w, 32, 16);
        ctx.fillStyle = 'rgba(4,26,33,0.9)';
        ctx.fill();
        ctx.strokeStyle = BRASS;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
        text(ctx, spot.label, 640, 83, { size: 15, color: CREAM, weight: 'normal' });
      }
    }
    if (ui.highlightId === spot.id) {
      ctx.save();
      ctx.strokeStyle = VIOLET;
      ctx.lineWidth = 4;
      ctx.shadowColor = VIOLET;
      ctx.shadowBlur = 22;
      const pulse = 4 + Math.sin(ui.t * 6) * 3;
      rr(ctx, spot.x - pulse, spot.y - pulse, spot.w + pulse * 2, spot.h + pulse * 2, 14);
      ctx.stroke();
      ctx.restore();
    }
  }
}

// --------------------------------------------------------------- panels
function drawBriefcasePanel(ctx, state, t) {
  // Offset right so the glowing porthole and its visitor stay in frame.
  ctx.fillStyle = 'rgba(2,12,16,0.55)';
  ctx.fillRect(0, 0, W, H);
  brassPanel(ctx, 462, 140, 520, 440, '#6d4f1e');
  text(ctx, 'THE BRASS BRIEFCASE', 722, 192, { size: 27, color: CREAM, spacing: 2 });
  text(ctx, state.cipherSeen
    ? 'the porthole cipher: IV — II — VII'
    : 'three dials. somewhere, three numbers.',
  722, 232, { size: 17, color: state.cipherSeen ? '#d9c2ff' : '#b9d6d2', weight: 'normal' });
  for (let i = 0; i < 3; i += 1) {
    const x = 516 + i * 140;
    // Nixie tube
    glowDot(ctx, x + 52, 373, 92, 'rgba(255,140,50,0.9)', 0.5);
    ctx.strokeStyle = 'rgba(230,245,245,0.75)';
    ctx.lineWidth = 3;
    rr(ctx, x, 300, 104, 146, 50);
    ctx.stroke();
    ctx.save();
    ctx.shadowColor = '#ff8c32';
    ctx.shadowBlur = 24;
    text(ctx, String(state.dials[i]), x + 52, 376, { size: 88, color: '#ffb347' });
    ctx.restore();
    text(ctx, '▲ click', x + 52, 468, { size: 14, color: CREAM });
  }
  if (state.briefcaseOpen) {
    drawWrenchIcon(ctx, 722, 516, 1.2);
    text(ctx, 'the wrench is yours', 722, 554, { size: 16, color: AMBER, weight: 'normal' });
  }
  text(ctx, '✕', 944, 191, { size: 24, color: CREAM });
}

function drawTitle(ctx, state, ui, t) {
  ctx.fillStyle = 'rgba(2,12,16,0.45)';
  ctx.fillRect(0, 0, W, H);
  brassPanel(ctx, 330, 108, 620, 544, '#12333d');
  decoSunburst(ctx, 640, 238, 96, BRASS, 0.55);
  text(ctx, 'ABYSSAL', 640, 206, { size: 64, color: CREAM, spacing: 10 });
  text(ctx, 'VAULT', 640, 272, { size: 64, color: AMBER, spacing: 18 });
  text(ctx, 'a 1920s bathysphere escape in three rooms', 640, 330,
    { size: 18, color: '#b9d6d2', weight: 'normal' });
  text(ctx, 'Read the porthole. Route the steam. Trim the ballast.', 640, 366,
    { size: 17, color: CREAM, weight: 'normal' });
  text(ctx, 'Align the compass — and ride the pod home.', 640, 394,
    { size: 17, color: CREAM, weight: 'normal' });
  if (ui.best) {
    text(ctx, `best escape ${formatTime(ui.best)}`, 640, 428, { size: 15, color: CYAN });
  }
}

function drawAchievements(ctx, state) {
  ctx.fillStyle = 'rgba(2,12,16,0.78)';
  ctx.fillRect(0, 0, W, H);
  brassPanel(ctx, 340, 96, 600, 548, '#12333d');
  text(ctx, 'ACHIEVEMENTS', 640, 140, { size: 30, color: CREAM, spacing: 4 });
  ACHIEVEMENTS.forEach((ach, i) => {
    const y = 196 + i * 64;
    const got = state.achievements.includes(ach.id) || (uiUnlocked(state, ach.id));
    brassPanel(ctx, 392, y - 26, 496, 54, got ? '#6d4f1e' : '#1d3a44');
    text(ctx, got ? '★' : '☆', 430, y, { size: 26, color: got ? AMBER : '#5a6a6e' });
    text(ctx, ach.name, 462, y - 10, { size: 17, color: got ? CREAM : '#8aa5a2', align: 'left', spacing: 1 });
    text(ctx, ach.how, 462, y + 14, { size: 14, color: '#b9d6d2', align: 'left', weight: 'normal' });
  });
}

function uiUnlocked(state, id) {
  return (state.savedAchievements || []).includes(id);
}

function drawEnding(ctx, state, ui, t) {
  // the pod rushes up through brightening water
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  if (state.phase === 'escaped') {
    grad.addColorStop(0, '#bfeef2');
    grad.addColorStop(0.45, '#2a8aa0');
    grad.addColorStop(1, '#04222e');
  } else {
    grad.addColorStop(0, '#06222b');
    grad.addColorStop(1, '#010a0e');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 70; i += 1) {
    const x = (i * 137) % W;
    const y = ((i * 71 + t * (30 + (i % 5) * 18)) % H);
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#eafffb';
    ctx.beginPath();
    ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  if (state.phase === 'escaped') {
    const py = 330 + Math.sin(t * 1.6) * 10;
    glowDot(ctx, 640, py, 220, 'rgba(255,220,150,0.9)', 0.4);
    // brass pod
    ctx.fillStyle = '#a87e33';
    ctx.beginPath();
    ctx.ellipse(640, py, 92, 118, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = BRASS_DARK;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#0a4256';
    ctx.beginPath();
    ctx.arc(640, py - 26, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = BRASS_LIT;
    ctx.lineWidth = 6;
    ctx.stroke();
    glowDot(ctx, 640, py - 26, 60, 'rgba(255,200,110,0.9)', 0.6);
    ctx.fillStyle = '#7a5a24';
    ctx.beginPath();
    ctx.moveTo(560, py + 86);
    ctx.lineTo(720, py + 86);
    ctx.lineTo(680, py + 140);
    ctx.lineTo(600, py + 140);
    ctx.closePath();
    ctx.fill();
    text(ctx, 'YOU ESCAPED THE ABYSSAL VAULT', 640, 120, { size: 38, color: '#08303e', spacing: 2 });
    text(ctx, `time ${formatTime(state.elapsed)} · hints ${state.hintsUsed} · clicks ${state.clicks} · grade ${ui.grade}`,
      640, 518, { size: 21, color: '#eafffb' });
    const got = ACHIEVEMENTS.filter((a) => state.achievements.includes(a.id));
    text(ctx, got.slice(0, 3).map((a) => `★ ${a.name}`).join('    '), 640, 548, { size: 15, color: '#ffd98a' });
    text(ctx, got.slice(3).map((a) => `★ ${a.name}`).join('    '), 640, 574, { size: 15, color: '#ffd98a' });
  } else {
    text(ctx, 'THE VAULT HAS FLOODED', 640, 260, { size: 42, color: CREAM, spacing: 3 });
    text(ctx, 'The sea is patient. Dive again — the puzzles remember you not.',
      640, 330, { size: 19, color: '#b9d6d2', weight: 'normal' });
    text(ctx, `you reached ${ROOM_NAMES[state.room]} in ${formatTime(state.elapsed)}`,
      640, 380, { size: 17, color: AMBER });
  }
}

// ----------------------------------------------------------------- main
export function draw(ctx, state, ui) {
  const t = ui.t;
  ctx.save();
  if (ui.shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * ui.shake, (Math.random() - 0.5) * ui.shake);
  }
  if (state.phase === 'escaped' || state.phase === 'flooded') {
    drawEnding(ctx, state, ui, t);
    drawButtons(ctx, state, ui);
    ctx.restore();
    return;
  }
  drawShell(ctx, state, t);
  if (state.room === 'cabin') drawCabin(ctx, state, t);
  else if (state.room === 'engine') drawEngine(ctx, state, t);
  else drawBridge(ctx, state, t);

  // floating dust motes in the lamplight
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 34; i += 1) {
    const x = 160 + ((i * 211 + t * 7) % 960);
    const y = 110 + ((i * 67 + Math.sin(t * 0.6 + i) * 18) % 430);
    ctx.globalAlpha = 0.1 + 0.08 * Math.sin(t * 1.7 + i * 2.3);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // particles from the last interaction
  for (const p of ui.particles) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (ui.screen === 'playing') {
    drawHud(ctx, state, ui, t);
    drawButtons(ctx, state, ui);
    if (ui.panel === 'briefcase') {
      drawBriefcasePanel(ctx, state, t);
      drawButtons(ctx, state, ui);
    }
  } else if (ui.screen === 'title') {
    drawTitle(ctx, state, ui, t);
    drawButtons(ctx, state, ui);
  } else if (ui.screen === 'achievements') {
    drawAchievements(ctx, state);
    drawButtons(ctx, state, ui);
  }
  ctx.restore();
}
