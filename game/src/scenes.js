// The four pictures. Each builder returns a backdrop, a list of painted
// objects (with ids) and a pool of candidate differences. A difference knows
// where it sits and how to mutate the right-hand copy of the object list.
import { paintGarland } from './paint.js';

const byId = (list, id) => list.find((o) => o.id === id);
const recolor = (id, patch) => (right) => Object.assign(byId(right, id), patch);
const remove = (id) => (right) => { const i = right.findIndex((o) => o.id === id); if (i >= 0) right.splice(i, 1); };
const move = (id, dx, dy) => (right) => { const o = byId(right, id); o.x += dx; o.y += dy; };
const add = (obj) => (right) => right.push({ ...obj });

function waves(rng, y0, y1, n) {
  return Array.from({ length: n }, () => ({
    x: rng.range(10, 550), y: rng.range(y0, y1), w: rng.range(16, 42),
  }));
}
function drawWaves(ctx, list, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (const w of list) {
    ctx.beginPath();
    ctx.moveTo(w.x - w.w / 2, w.y);
    ctx.quadraticCurveTo(w.x - w.w / 4, w.y - 4, w.x, w.y);
    ctx.quadraticCurveTo(w.x + w.w / 4, w.y + 4, w.x + w.w / 2, w.y);
    ctx.stroke();
  }
}
function speckles(rng, y0, y1, n, colors) {
  return Array.from({ length: n }, () => ({
    x: rng.range(8, 552), y: rng.range(y0, y1), r: rng.range(1.6, 3.4), c: rng.pick(colors),
  }));
}
function drawSpeckles(ctx, list) {
  for (const s of list) {
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = s.c; ctx.fill();
  }
}

function harbor(rng) {
  const sea = waves(rng, 330, 438, 26);
  const sparkle = speckles(rng, 322, 446, 40, ['rgba(255,220,160,0.8)', 'rgba(255,255,255,0.65)']);
  return {
    sky: ['#7fb2d9', '#f6c98b'],
    backdrop(ctx) {
      const seaG = ctx.createLinearGradient(0, 312, 0, 452);
      seaG.addColorStop(0, '#4a90b8'); seaG.addColorStop(1, '#2e6b94');
      ctx.fillStyle = seaG; ctx.fillRect(0, 312, 560, 140);
      ctx.fillStyle = 'rgba(255,214,140,0.35)'; ctx.fillRect(238, 312, 84, 140);
      drawWaves(ctx, sea, 'rgba(230,245,255,0.55)');
      drawSpeckles(ctx, sparkle);
      ctx.fillStyle = '#8a6a4e'; ctx.fillRect(0, 392, 560, 60); // dock
      ctx.strokeStyle = 'rgba(90,62,38,0.7)'; ctx.lineWidth = 2;
      for (let x = 28; x < 560; x += 56) { ctx.beginPath(); ctx.moveTo(x, 392); ctx.lineTo(x, 452); ctx.stroke(); }
      ctx.fillStyle = '#77573d'; ctx.fillRect(0, 392, 560, 8);
    },
    garlands: [
      { x1: 30, y1: 150, x2: 300, y2: 128, sag: 34, kind: 'bulb', items: ['#ffd76e', '#ffb84d', '#ffd76e', '#ffb84d', '#ffd76e', '#ffb84d', '#ffd76e'] },
    ],
    objects: [
      { id: 'sun', kind: 'sun', x: 280, y: 92, s: 1.15 },
      { id: 'cloud1', kind: 'cloud', x: 96, y: 58, s: 1 },
      { id: 'cloud2', kind: 'cloud', x: 452, y: 44, s: 0.8, c: 'rgba(255,244,230,0.95)' },
      { id: 'bird1', kind: 'bird', x: 168, y: 96, s: 1 },
      { id: 'bird2', kind: 'bird', x: 392, y: 74, s: 0.85 },
      { id: 'bird3', kind: 'bird', x: 428, y: 112, s: 0.7 },
      { id: 'house1', kind: 'house', x: 78, y: 262, s: 1, c: '#f2d8a7', roof: '#b0523f', chimney: true },
      { id: 'house2', kind: 'house', x: 196, y: 272, s: 0.88, c: '#cfe0ea', roof: '#5b7a99', door: '#7a4a21' },
      { id: 'lighthouse', kind: 'lighthouse', x: 492, y: 238, s: 1.05 },
      { id: 'tree', kind: 'tree', x: 330, y: 272, s: 0.9, fruit: '#e2543e' },
      { id: 'boat1', kind: 'boat', x: 150, y: 356, s: 1 },
      { id: 'boat2', kind: 'boat', x: 398, y: 368, s: 0.82, flip: true, c: '#3e7cb1', sail: '#fdeeda', flag: '#3e7cb1' },
      { id: 'crate1', kind: 'crate', x: 66, y: 420, s: 1, top: '#f2a541' },
      { id: 'crate2', kind: 'crate', x: 112, y: 428, s: 0.85 },
      { id: 'barrel1', kind: 'barrel', x: 486, y: 420, s: 1 },
      { id: 'barrel2', kind: 'barrel', x: 522, y: 426, s: 0.85, c: '#7d5233' },
      { id: 'cat', kind: 'cat', x: 292, y: 428, s: 0.95, c: '#e08a4c' },
      { id: 'lantern1', kind: 'lantern', x: 356, y: 196, s: 1 },
      { id: 'sign', kind: 'sign', x: 250, y: 404, s: 0.9, text: 'PIER 9' },
    ],
    diffs: [
      { x: 280, y: 92, r: 30, label: 'the sun changed colour', apply: recolor('sun', { c: '#ff9d5c' }) },
      { x: 150, y: 326, r: 34, label: 'a sail turned blue', apply: recolor('boat1', { sail: '#a8cdea' }) },
      { x: 398, y: 330, r: 30, label: 'a boat flag changed', apply: recolor('boat2', { flag: '#e2543e' }) },
      { x: 492, y: 238, r: 36, label: 'the lighthouse stripes changed', apply: recolor('lighthouse', { c: '#3e7cb1' }) },
      { x: 78, y: 232, r: 34, label: 'a roof changed colour', apply: recolor('house1', { roof: '#5b7a99' }) },
      { x: 196, y: 272, r: 32, label: 'the windows went dark', apply: recolor('house2', { win: '#33415e' }) },
      { x: 292, y: 428, r: 28, label: 'the cat wandered off', apply: remove('cat') },
      { x: 356, y: 196, r: 26, label: 'a lantern changed colour', apply: recolor('lantern1', { c: '#e87aa1', tassel: '#3e7cb1' }) },
      { x: 392, y: 74, r: 24, label: 'a gull flew away', apply: remove('bird2') },
      { x: 66, y: 406, r: 28, label: 'the crate fruit changed', apply: recolor('crate1', { top: '#7fb069' }) },
      { x: 250, y: 392, r: 30, label: 'the pier sign changed', apply: recolor('sign', { text: 'PIER 6' }) },
      { x: 330, y: 246, r: 34, label: 'the tree fruit changed', apply: recolor('tree', { fruit: '#f2d16b' }) },
    ],
  };
}

function market(rng) {
  const cobbles = speckles(rng, 356, 446, 90, ['rgba(120,96,78,0.5)', 'rgba(160,132,104,0.5)', 'rgba(96,76,60,0.45)']);
  return {
    sky: ['#8ec9e8', '#e8f3d8'],
    backdrop(ctx) {
      ctx.fillStyle = '#b8d69a'; ctx.fillRect(0, 300, 560, 60);
      ctx.fillStyle = '#c9b18c'; ctx.fillRect(0, 356, 560, 96);
      drawSpeckles(ctx, cobbles);
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(0, 356, 560, 6);
    },
    garlands: [
      { x1: 16, y1: 96, x2: 280, y2: 74, sag: 40, kind: 'flag', items: ['#e2543e', '#f2a541', '#7fb069', '#3e7cb1', '#e87aa1', '#f2d16b', '#e2543e'] },
      { x1: 280, y1: 74, x2: 544, y2: 96, sag: 40, kind: 'flag', items: ['#3e7cb1', '#f2d16b', '#e87aa1', '#7fb069', '#f2a541', '#e2543e', '#3e7cb1'] },
    ],
    objects: [
      { id: 'sun', kind: 'sun', x: 70, y: 62, s: 0.95 },
      { id: 'cloud1', kind: 'cloud', x: 300, y: 48, s: 0.9 },
      { id: 'cloud2', kind: 'cloud', x: 478, y: 66, s: 0.75 },
      { id: 'bird1', kind: 'bird', x: 196, y: 70, s: 0.9 },
      { id: 'tree', kind: 'tree', x: 512, y: 250, s: 1.05, fruit: '#f2a541' },
      { id: 'stall1', kind: 'stall', x: 104, y: 286, s: 1, c: '#d8544a' },
      { id: 'stall2', kind: 'stall', x: 280, y: 296, s: 1.08, c: '#3e7cb1', goods: ['#9b7ec8', '#e87aa1', '#f2d16b', '#7fb069', '#e2543e'] },
      { id: 'stall3', kind: 'stall', x: 448, y: 286, s: 0.94, c: '#7fb069', goods: ['#f2d16b', '#e2543e', '#f2a541', '#e87aa1', '#9b7ec8'] },
      { id: 'sign', kind: 'sign', x: 280, y: 196, s: 1, text: 'MARKET' },
      { id: 'balloon1', kind: 'balloon', x: 176, y: 168, s: 1, c: '#e2543e' },
      { id: 'balloon2', kind: 'balloon', x: 392, y: 156, s: 0.9, c: '#3e7cb1' },
      { id: 'crate1', kind: 'crate', x: 52, y: 404, s: 1, top: '#e2543e' },
      { id: 'crate2', kind: 'crate', x: 506, y: 410, s: 0.9, top: '#f2d16b' },
      { id: 'barrel', kind: 'barrel', x: 200, y: 414, s: 0.95 },
      { id: 'cat', kind: 'cat', x: 338, y: 424, s: 1, c: '#4a4a58', flip: true },
      { id: 'lamp', kind: 'lamp', x: 24, y: 330, s: 0.9 },
      { id: 'flag', kind: 'flag', x: 280, y: 128, s: 1, c: '#e87aa1', dot: '#fdf3dd' },
      { id: 'bush', kind: 'bush', x: 140, y: 352, s: 0.9, berry: '#e2543e' },
    ],
    diffs: [
      { x: 104, y: 240, r: 40, label: 'an awning changed colour', apply: recolor('stall1', { c: '#7fb069' }) },
      { x: 280, y: 250, r: 42, label: 'an awning changed colour', apply: recolor('stall2', { c: '#e87aa1' }) },
      { x: 448, y: 244, r: 38, label: 'an awning changed colour', apply: recolor('stall3', { c: '#f2a541' }) },
      { x: 280, y: 184, r: 34, label: 'the market sign changed', apply: recolor('sign', { text: 'BAZAAR' }) },
      { x: 176, y: 168, r: 28, label: 'a balloon changed colour', apply: recolor('balloon1', { c: '#7fb069' }) },
      { x: 392, y: 156, r: 26, label: 'a balloon floated away', apply: remove('balloon2') },
      { x: 338, y: 424, r: 28, label: 'the cat changed colour', apply: recolor('cat', { c: '#e08a4c' }) },
      { x: 512, y: 216, r: 36, label: 'the tree fruit changed', apply: recolor('tree', { fruit: '#e2543e' }) },
      { x: 52, y: 390, r: 28, label: 'the crate fruit changed', apply: recolor('crate1', { top: '#7fb069' }) },
      { x: 280, y: 116, r: 26, label: 'the flag changed colour', apply: recolor('flag', { c: '#3e7cb1' }) },
      { x: 196, y: 70, r: 24, label: 'a bird flew away', apply: remove('bird1') },
      { x: 140, y: 352, r: 28, label: 'the berries changed', apply: recolor('bush', { berry: '#9b7ec8' }) },
      { x: 200, y: 414, r: 26, label: 'the barrel moved', apply: move('barrel', 34, 0) },
    ],
  };
}

function garden(rng) {
  const grass = speckles(rng, 320, 446, 110, ['rgba(70,130,80,0.55)', 'rgba(110,170,105,0.5)', 'rgba(50,105,64,0.5)']);
  const petals = speckles(rng, 330, 446, 26, ['#e87aa1', '#f2d16b', '#fdf3dd', '#9b7ec8']);
  return {
    sky: ['#5a6fb0', '#e8a87c'],
    backdrop(ctx) {
      ctx.fillStyle = '#5d9c63'; ctx.fillRect(0, 312, 560, 140);
      drawSpeckles(ctx, grass);
      const pond = ctx.createRadialGradient(408, 398, 8, 408, 398, 120);
      pond.addColorStop(0, '#7fc4d9'); pond.addColorStop(1, '#4a90b8');
      ctx.fillStyle = pond;
      ctx.beginPath(); ctx.ellipse(408, 398, 122, 42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(230,245,255,0.6)'; ctx.lineWidth = 2;
      for (const [x, y, w] of [[350, 388, 34], [440, 404, 44], [398, 420, 28]]) {
        ctx.beginPath(); ctx.moveTo(x - w / 2, y);
        ctx.quadraticCurveTo(x, y - 4, x + w / 2, y); ctx.stroke();
      }
      ctx.fillStyle = '#d9c49a';
      ctx.beginPath();
      ctx.moveTo(96, 452); ctx.quadraticCurveTo(150, 380, 176, 318);
      ctx.lineTo(216, 318); ctx.quadraticCurveTo(196, 384, 168, 452);
      ctx.closePath(); ctx.fill();
      drawSpeckles(ctx, petals);
    },
    garlands: [
      { x1: 330, y1: 120, x2: 548, y2: 150, sag: 36, kind: 'bulb', items: ['#ffd76e', '#ffb84d', '#ffd76e', '#ffb84d', '#ffd76e', '#ffb84d'] },
    ],
    objects: [
      { id: 'sun', kind: 'sun', x: 84, y: 86, s: 1, c: '#ffb84d' },
      { id: 'cloud1', kind: 'cloud', x: 250, y: 56, s: 0.9, c: 'rgba(250,230,220,0.92)' },
      { id: 'cloud2', kind: 'cloud', x: 452, y: 44, s: 0.7, c: 'rgba(240,220,225,0.9)' },
      { id: 'bird1', kind: 'bird', x: 340, y: 92, s: 0.9, c: '#2e3350' },
      { id: 'house', kind: 'house', x: 128, y: 238, s: 1.1, c: '#f6e3c2', roof: '#7a5a8c', chimney: true },
      { id: 'tree1', kind: 'tree', x: 300, y: 252, s: 1.15, fruit: '#e2543e' },
      { id: 'tree2', kind: 'tree', x: 498, y: 262, s: 0.95 },
      { id: 'fence', kind: 'fence', x: 128, y: 332, s: 1, n: 9 },
      { id: 'duck1', kind: 'duck', x: 372, y: 392, s: 1 },
      { id: 'duck2', kind: 'duck', x: 448, y: 410, s: 0.85, flip: true, c: '#f2d16b', wing: '#e0b84f' },
      { id: 'cat', kind: 'cat', x: 238, y: 414, s: 1, c: '#8a8a9a' },
      { id: 'lantern1', kind: 'lantern', x: 268, y: 168, s: 1 },
      { id: 'lantern2', kind: 'lantern', x: 420, y: 196, s: 0.9, c: '#e87aa1', tassel: '#3e7cb1' },
      { id: 'flower1', kind: 'flower', x: 56, y: 392, s: 1, c: '#e87aa1' },
      { id: 'flower2', kind: 'flower', x: 96, y: 420, s: 0.9, c: '#9b7ec8' },
      { id: 'flower3', kind: 'flower', x: 520, y: 356, s: 0.95, c: '#f2d16b', center: '#e08a4c' },
      { id: 'bush1', kind: 'bush', x: 216, y: 330, s: 1, berry: '#e2543e' },
      { id: 'bush2', kind: 'bush', x: 356, y: 338, s: 0.9 },
      { id: 'sign', kind: 'sign', x: 176, y: 366, s: 0.85, text: 'GARDEN' },
      { id: 'balloon', kind: 'balloon', x: 486, y: 128, s: 0.85, c: '#9b7ec8' },
    ],
    diffs: [
      { x: 128, y: 196, r: 38, label: 'the roof changed colour', apply: recolor('house', { roof: '#b0523f' }) },
      { x: 300, y: 212, r: 38, label: 'the apples changed colour', apply: recolor('tree1', { fruit: '#f2d16b' }) },
      { x: 372, y: 392, r: 28, label: 'a duck changed colour', apply: recolor('duck1', { c: '#a8cdea', wing: '#7fb0d9' }) },
      { x: 448, y: 410, r: 26, label: 'a duckling swam off', apply: remove('duck2') },
      { x: 238, y: 414, r: 28, label: 'the cat changed colour', apply: recolor('cat', { c: '#4a4a58' }) },
      { x: 268, y: 168, r: 26, label: 'a lantern changed colour', apply: recolor('lantern1', { c: '#7fb069', tassel: '#f2a541' }) },
      { x: 420, y: 196, r: 24, label: 'a lantern went out', apply: remove('lantern2') },
      { x: 56, y: 384, r: 24, label: 'a flower changed colour', apply: recolor('flower1', { c: '#e2543e' }) },
      { x: 96, y: 412, r: 22, label: 'a flower changed colour', apply: recolor('flower2', { c: '#f2d16b', center: '#e2543e' }) },
      { x: 216, y: 330, r: 28, label: 'the berries changed', apply: recolor('bush1', { berry: '#f2d16b' }) },
      { x: 176, y: 354, r: 28, label: 'the garden sign changed', apply: recolor('sign', { text: 'ORCHARD' }) },
      { x: 486, y: 128, r: 26, label: 'the balloon changed colour', apply: recolor('balloon', { c: '#e2543e' }) },
      { x: 84, y: 86, r: 30, label: 'the sun changed colour', apply: recolor('sun', { c: '#ffd76e' }) },
      { x: 340, y: 92, r: 24, label: 'a bird flew away', apply: remove('bird1') },
    ],
  };
}

function fair(rng) {
  const stars = speckles(rng, 14, 210, 70, ['rgba(255,240,200,0.9)', 'rgba(255,255,255,0.75)', 'rgba(200,215,255,0.8)']);
  const confetti = speckles(rng, 372, 446, 60, ['#e2543e', '#f2a541', '#7fb069', '#3e7cb1', '#e87aa1', '#f2d16b']);
  return {
    sky: ['#1d2447', '#4a3566'],
    backdrop(ctx) {
      drawSpeckles(ctx, stars);
      ctx.fillStyle = '#3d3358'; ctx.fillRect(0, 368, 560, 84);
      ctx.fillStyle = 'rgba(255,220,160,0.16)'; ctx.fillRect(0, 368, 560, 5);
      drawSpeckles(ctx, confetti);
    },
    garlands: [
      { x1: 8, y1: 84, x2: 280, y2: 58, sag: 44, kind: 'bulb', items: ['#ffd76e', '#e87aa1', '#7fc4d9', '#f2a541', '#a8e063', '#ffd76e', '#e87aa1', '#7fc4d9'] },
      { x1: 280, y1: 58, x2: 552, y2: 84, sag: 44, kind: 'bulb', items: ['#f2a541', '#a8e063', '#ffd76e', '#e87aa1', '#7fc4d9', '#f2a541', '#a8e063', '#ffd76e'] },
    ],
    objects: [
      { id: 'moon', kind: 'moon', x: 500, y: 58, s: 1.1 },
      { id: 'star1', kind: 'star', x: 90, y: 52, s: 1.1 },
      { id: 'star2', kind: 'star', x: 210, y: 34, s: 0.85 },
      { id: 'star3', kind: 'star', x: 356, y: 46, s: 1 },
      { id: 'wheel', kind: 'wheel', x: 150, y: 212, s: 1.12 },
      { id: 'tent1', kind: 'tent', x: 384, y: 300, s: 1.05, c: '#c94f4f' },
      { id: 'tent2', kind: 'tent', x: 510, y: 322, s: 0.78, c: '#3e7cb1', flag: '#e87aa1' },
      { id: 'stall', kind: 'stall', x: 88, y: 372, s: 0.92, c: '#9b7ec8', goods: ['#e87aa1', '#f2d16b', '#7fc4d9', '#e2543e', '#a8e063'] },
      { id: 'sign', kind: 'sign', x: 280, y: 150, s: 1.05, text: 'FAIR', c: '#3a2c44', ink: '#ffd76e' },
      { id: 'balloon1', kind: 'balloon', x: 268, y: 238, s: 1, c: '#e87aa1' },
      { id: 'balloon2', kind: 'balloon', x: 308, y: 262, s: 0.85, c: '#7fc4d9' },
      { id: 'lantern1', kind: 'lantern', x: 238, y: 330, s: 1 },
      { id: 'lantern2', kind: 'lantern', x: 452, y: 196, s: 0.9, c: '#7fc4d9', tassel: '#e87aa1' },
      { id: 'cat', kind: 'cat', x: 196, y: 428, s: 0.95, c: '#2e2a3a' },
      { id: 'crate', kind: 'crate', x: 330, y: 424, s: 0.95, top: '#e87aa1' },
      { id: 'lamp', kind: 'lamp', x: 540, y: 392, s: 0.9 },
      { id: 'flag', kind: 'flag', x: 24, y: 300, s: 1, c: '#f2a541', dot: '#c94f4f' },
      { id: 'bush', kind: 'bush', x: 452, y: 428, s: 0.9, c: '#3d5c46', berry: '#ffd76e' },
    ],
    diffs: [
      { x: 150, y: 128, r: 34, label: 'a cabin changed colour', apply: (right) => { byId(right, 'wheel').cabins = ['#7fc4d9', '#f2a541', '#7fb069', '#3e7cb1', '#e87aa1', '#f2d16b', '#9b7ec8', '#e2543e']; } },
      { x: 384, y: 262, r: 42, label: 'a tent changed colour', apply: recolor('tent1', { c: '#3e7cb1' }) },
      { x: 510, y: 296, r: 34, label: 'a tent flag changed', apply: recolor('tent2', { flag: '#f2d16b' }) },
      { x: 280, y: 138, r: 34, label: 'the fair sign changed', apply: recolor('sign', { text: 'FETE' }) },
      { x: 268, y: 238, r: 28, label: 'a balloon changed colour', apply: recolor('balloon1', { c: '#f2d16b' }) },
      { x: 308, y: 262, r: 26, label: 'a balloon floated away', apply: remove('balloon2') },
      { x: 238, y: 330, r: 26, label: 'a lantern changed colour', apply: recolor('lantern1', { c: '#e87aa1', tassel: '#7fc4d9' }) },
      { x: 452, y: 196, r: 24, label: 'a lantern went out', apply: remove('lantern2') },
      { x: 196, y: 428, r: 28, label: 'the cat changed colour', apply: recolor('cat', { c: '#e08a4c' }) },
      { x: 88, y: 332, r: 38, label: 'an awning changed colour', apply: recolor('stall', { c: '#e2543e' }) },
      { x: 500, y: 58, r: 28, label: 'the moon changed colour', apply: recolor('moon', { c: '#ffd76e' }) },
      { x: 90, y: 52, r: 22, label: 'a star vanished', apply: remove('star1') },
      { x: 330, y: 410, r: 28, label: 'the crate treats changed', apply: recolor('crate', { top: '#7fc4d9' }) },
      { x: 24, y: 286, r: 26, label: 'the flag changed colour', apply: recolor('flag', { c: '#7fb069' }) },
      { x: 452, y: 428, r: 28, label: 'the bush lights changed', apply: recolor('bush', { berry: '#e87aa1' }) },
    ],
  };
}

const BUILDERS = { harbor, market, garden, fair };

// Build one level: pick `count` differences from the pool (seeded), clone the
// object list for the right picture and apply each chosen mutation.
export function buildLevel(sceneName, count, rng) {
  const scene = BUILDERS[sceneName](rng);
  const chosen = rng.shuffle(scene.diffs).slice(0, count)
    .map((d) => ({ ...d, found: false, pop: 0 }));
  const right = scene.objects.map((o) => ({ ...o }));
  for (const d of chosen) d.apply(right);
  return { ...scene, left: scene.objects, right, diffs: chosen };
}

export function drawBackdrop(ctx, scene) {
  const g = ctx.createLinearGradient(0, 0, 0, 452);
  g.addColorStop(0, scene.sky[0]);
  g.addColorStop(1, scene.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 560, 452);
  scene.backdrop(ctx);
  for (const gar of scene.garlands) {
    paintGarland(ctx, gar.x1, gar.y1, gar.x2, gar.y2, gar.sag, gar.items, gar.kind);
  }
}
