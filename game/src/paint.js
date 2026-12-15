// Object painters. Every scene is a list of objects {kind,x,y,s,c,...};
// paintObject draws one in scene space. The right picture reuses the same
// list with a few objects mutated, which is what makes a difference.
const OUT = 'rgba(38,26,52,0.45)';

function shape(ctx, fill, path) {
  ctx.beginPath();
  path();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}
function circle(ctx, x, y, r, fill) { shape(ctx, fill, () => ctx.arc(x, y, r, 0, Math.PI * 2)); }
function rect(ctx, x, y, w, h, fill, r = 3) {
  shape(ctx, fill, () => ctx.roundRect(x, y, w, h, r));
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  shape(ctx, fill, () => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); });
}
function line(ctx, x1, y1, x2, y2, color, w = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}

const painters = {
  sun(ctx, o) {
    const g = ctx.createRadialGradient(o.x, o.y, 4, o.x, o.y, 46 * o.s);
    g.addColorStop(0, 'rgba(255,236,170,0.95)');
    g.addColorStop(0.45, 'rgba(255,196,96,0.55)');
    g.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(o.x, o.y, 46 * o.s, 0, Math.PI * 2); ctx.fill();
    circle(ctx, o.x, o.y, 21 * o.s, o.c || '#ffd76e');
  },
  moon(ctx, o) {
    circle(ctx, o.x, o.y, 17 * o.s, o.c || '#f4ecd8');
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(o.x + 9 * o.s, o.y - 5 * o.s, 14 * o.s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    circle(ctx, o.x - 6 * o.s, o.y + 6 * o.s, 3 * o.s, 'rgba(200,190,160,0.7)');
  },
  star(ctx, o) {
    const r = 5 * o.s;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 ? r * 0.45 : r;
      const px = o.x + Math.cos(a) * rad, py = o.y + Math.sin(a) * rad;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = o.c || '#ffe9a8'; ctx.fill();
  },
  cloud(ctx, o) {
    ctx.fillStyle = o.c || 'rgba(255,255,255,0.92)';
    for (const [dx, dy, r] of [[-26, 4, 15], [-8, -6, 20], [12, -4, 17], [28, 5, 13], [2, 7, 18]]) {
      ctx.beginPath(); ctx.arc(o.x + dx * o.s, o.y + dy * o.s, r * o.s, 0, Math.PI * 2); ctx.fill();
    }
  },
  bird(ctx, o) {
    const w = 13 * o.s, f = o.flip ? -1 : 1;
    ctx.strokeStyle = o.c || '#33415e'; ctx.lineWidth = 2.4 * o.s; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(o.x - w, o.y);
    ctx.quadraticCurveTo(o.x - w * 0.4, o.y - 7 * o.s, o.x, o.y);
    ctx.quadraticCurveTo(o.x + w * 0.4 * f, o.y - 7 * o.s, o.x + w * f, o.y - 2 * o.s);
    ctx.stroke();
    circle(ctx, o.x, o.y + 1, 2.6 * o.s, o.c || '#33415e');
  },
  house(ctx, o) {
    const w = 86 * o.s, h = 74 * o.s, x = o.x - w / 2, y = o.y - h / 2;
    rect(ctx, x, y + 22 * o.s, w, h - 22 * o.s, o.c);
    tri(ctx, x - 8 * o.s, y + 26 * o.s, o.x, y - 14 * o.s, x + w + 8 * o.s, y + 26 * o.s, o.roof || '#8a4a3a');
    rect(ctx, o.x - 9 * o.s, y + h - 34 * o.s, 18 * o.s, 34 * o.s, o.door || '#5b3a2e', 6 * o.s);
    circle(ctx, o.x + 5 * o.s, y + h - 17 * o.s, 2.2 * o.s, '#ffd76e');
    for (const dx of [-27, 27]) {
      rect(ctx, o.x + dx * o.s - 10 * o.s, y + 34 * o.s, 20 * o.s, 20 * o.s, o.win || '#ffe6a3', 2);
      line(ctx, o.x + dx * o.s, y + 34 * o.s, o.x + dx * o.s, y + 54 * o.s, OUT, 1.6);
      line(ctx, o.x + dx * o.s - 10 * o.s, y + 44 * o.s, o.x + dx * o.s + 10 * o.s, y + 44 * o.s, OUT, 1.6);
    }
    if (o.chimney) {
      rect(ctx, o.x + 22 * o.s, y - 16 * o.s, 13 * o.s, 24 * o.s, '#9a6a58', 1);
      for (let i = 0; i < 3; i++) circle(ctx, o.x + 29 * o.s + i * 5 * o.s, y - 24 * o.s - i * 9 * o.s, (4 + i * 2) * o.s, 'rgba(240,240,245,0.75)');
    }
  },
  lighthouse(ctx, o) {
    const w = 34 * o.s, h = 128 * o.s, x = o.x - w / 2, y = o.y - h / 2;
    for (let i = 0; i < 4; i++) {
      const t = i / 4, bw = w * (1 - t * 0.34);
      rect(ctx, o.x - bw / 2, y + h - (i + 1) * (h / 4) + 14 * o.s, bw, h / 4, i % 2 ? '#f2ede2' : (o.c || '#d8544a'), 1);
    }
    rect(ctx, o.x - 13 * o.s, y + 2 * o.s, 26 * o.s, 16 * o.s, '#2e2a3a', 2);
    circle(ctx, o.x, y + 10 * o.s, 6.5 * o.s, o.lamp || '#ffe98a');
    tri(ctx, o.x - 17 * o.s, y + 3 * o.s, o.x, y - 15 * o.s, o.x + 17 * o.s, y + 3 * o.s, '#2e2a3a');
    rect(ctx, o.x - 6 * o.s, y + h - 24 * o.s, 12 * o.s, 24 * o.s, '#4a3428', 5 * o.s);
  },
  boat(ctx, o) {
    const w = 92 * o.s, f = o.flip ? -1 : 1;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(f, 1);
    shape(ctx, o.c || '#a85b3f', () => {
      ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2 - 14 * o.s, 20 * o.s);
      ctx.lineTo(-w / 2 + 16 * o.s, 20 * o.s); ctx.closePath();
    });
    rect(ctx, -w / 2, -5 * o.s, w, 6 * o.s, o.trim || '#e8d9b0', 2);
    line(ctx, 0, 0, 0, -58 * o.s, '#5b4632', 3.4 * o.s);
    tri(ctx, 2 * o.s, -56 * o.s, 2 * o.s, -6 * o.s, 34 * o.s, -6 * o.s, o.sail || '#fdf6e3');
    tri(ctx, -2 * o.s, -50 * o.s, -2 * o.s, -6 * o.s, -26 * o.s, -6 * o.s, o.sail2 || '#f3d9a4');
    tri(ctx, 0, -58 * o.s, 0, -48 * o.s, 15 * o.s, -53 * o.s, o.flag || '#d8544a');
    circle(ctx, -22 * o.s, 9 * o.s, 4.5 * o.s, '#ffe6a3');
    circle(ctx, 0, 10 * o.s, 4.5 * o.s, '#ffe6a3');
    circle(ctx, 22 * o.s, 9 * o.s, 4.5 * o.s, '#ffe6a3');
    ctx.restore();
  },
  tree(ctx, o) {
    rect(ctx, o.x - 5 * o.s, o.y + 6 * o.s, 10 * o.s, 42 * o.s, '#6b4630', 3);
    const greens = o.c ? [o.c, o.c, o.c] : ['#3f7d4e', '#4c9159', '#5da568'];
    const blobs = [[0, -34, 34], [-26, -12, 25], [26, -12, 25], [0, -6, 30]];
    blobs.forEach(([dx, dy, r], i) => circle(ctx, o.x + dx * o.s, o.y + dy * o.s, r * o.s, greens[i % 3]));
    if (o.fruit) for (const [dx, dy] of [[-18, -30], [14, -42], [24, -8], [-28, -4], [2, -18]]) {
      circle(ctx, o.x + dx * o.s, o.y + dy * o.s, 4.4 * o.s, o.fruit);
    }
  },
  lantern(ctx, o) {
    const r = 11 * o.s;
    const g = ctx.createRadialGradient(o.x, o.y, 2, o.x, o.y, r * 2.6);
    g.addColorStop(0, 'rgba(255,214,120,0.75)');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(o.x, o.y, r * 2.6, 0, Math.PI * 2); ctx.fill();
    shape(ctx, o.c || '#ffb84d', () => ctx.ellipse(o.x, o.y, r * 0.82, r, 0, 0, Math.PI * 2));
    for (const dx of [-0.45, 0, 0.45]) {
      ctx.beginPath();
      ctx.ellipse(o.x, o.y, r * Math.abs(dx) + 1.5, r, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(146,84,20,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
    }
    rect(ctx, o.x - 5 * o.s, o.y - r - 4 * o.s, 10 * o.s, 5 * o.s, '#7a4a21', 1);
    line(ctx, o.x, o.y + r, o.x, o.y + r + 9 * o.s, o.tassel || '#d8544a', 2.4 * o.s);
  },
  stall(ctx, o) {
    const w = 104 * o.s;
    rect(ctx, o.x - w / 2, o.y + 6 * o.s, w, 44 * o.s, '#8a5f43', 3);
    rect(ctx, o.x - w / 2 - 4 * o.s, o.y, w + 8 * o.s, 10 * o.s, '#6f4a33', 3);
    for (const dx of [-w / 2 + 6 * o.s, w / 2 - 10 * o.s]) rect(ctx, o.x + dx, o.y - 52 * o.s, 5 * o.s, 56 * o.s, '#6f4a33', 2);
    for (let i = 0; i < 6; i++) {
      const ax = o.x - w / 2 - 8 * o.s + i * ((w + 16 * o.s) / 6);
      shape(ctx, i % 2 ? '#fdf3dd' : (o.c || '#d8544a'), () => {
        ctx.moveTo(ax, o.y - 34 * o.s);
        ctx.lineTo(ax + (w + 16 * o.s) / 6, o.y - 34 * o.s);
        ctx.lineTo(o.x, o.y - 66 * o.s);
        ctx.closePath();
      });
    }
    const goods = o.goods || ['#e2543e', '#f2a541', '#7fb069', '#e2543e', '#f2d16b'];
    goods.forEach((g, i) => {
      const gx = o.x - 36 * o.s + i * 18 * o.s;
      circle(ctx, gx, o.y - 4 * o.s, 8 * o.s, g);
      circle(ctx, gx - 3 * o.s, o.y - 8 * o.s, 2.4 * o.s, 'rgba(255,255,255,0.55)');
    });
  },
  crate(ctx, o) {
    const w = 40 * o.s, h = 32 * o.s;
    rect(ctx, o.x - w / 2, o.y - h / 2, w, h, o.c || '#b07d4f', 2);
    line(ctx, o.x - w / 2, o.y - h / 6, o.x + w / 2, o.y - h / 6, 'rgba(90,58,32,0.6)', 2);
    line(ctx, o.x - w / 2, o.y + h / 6, o.x + w / 2, o.y + h / 6, 'rgba(90,58,32,0.6)', 2);
    if (o.top) for (let i = 0; i < 4; i++) circle(ctx, o.x - 13 * o.s + i * 9 * o.s, o.y - h / 2 - 3 * o.s, 5.5 * o.s, o.top);
  },
  cat(ctx, o) {
    const f = o.flip ? -1 : 1;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(f, 1);
    shape(ctx, o.c || '#4a4a58', () => ctx.ellipse(0, 4 * o.s, 17 * o.s, 11 * o.s, 0, 0, Math.PI * 2));
    circle(ctx, 15 * o.s, -6 * o.s, 9.5 * o.s, o.c || '#4a4a58');
    tri(ctx, 8 * o.s, -13 * o.s, 10 * o.s, -22 * o.s, 15 * o.s, -14 * o.s, o.c || '#4a4a58');
    tri(ctx, 16 * o.s, -14 * o.s, 21 * o.s, -22 * o.s, 23 * o.s, -12 * o.s, o.c || '#4a4a58');
    circle(ctx, 18 * o.s, -7 * o.s, 1.7 * o.s, '#ffd76e');
    ctx.beginPath();
    ctx.moveTo(-16 * o.s, 2 * o.s);
    ctx.quadraticCurveTo(-30 * o.s, -4 * o.s, -27 * o.s, -18 * o.s);
    ctx.strokeStyle = o.c || '#4a4a58'; ctx.lineWidth = 4.5 * o.s; ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();
  },
  duck(ctx, o) {
    const f = o.flip ? -1 : 1;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(f, 1);
    shape(ctx, o.c || '#fdf6e3', () => ctx.ellipse(0, 0, 17 * o.s, 10 * o.s, 0, 0, Math.PI * 2));
    circle(ctx, 14 * o.s, -9 * o.s, 7.5 * o.s, o.c || '#fdf6e3');
    tri(ctx, 20 * o.s, -10 * o.s, 29 * o.s, -7 * o.s, 20 * o.s, -5 * o.s, '#f2a541');
    circle(ctx, 16 * o.s, -11 * o.s, 1.6 * o.s, '#2e2a3a');
    shape(ctx, o.wing || '#e8dcc0', () => ctx.ellipse(-3 * o.s, -1 * o.s, 10 * o.s, 6 * o.s, -0.3, 0, Math.PI * 2));
    ctx.restore();
  },
  flower(ctx, o) {
    line(ctx, o.x, o.y + 16 * o.s, o.x, o.y, '#3f7d4e', 2.6 * o.s);
    shape(ctx, '#4c9159', () => ctx.ellipse(o.x + 6 * o.s, o.y + 9 * o.s, 7 * o.s, 3.4 * o.s, -0.6, 0, Math.PI * 2));
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      circle(ctx, o.x + Math.cos(a) * 7 * o.s, o.y - 4 * o.s + Math.sin(a) * 7 * o.s, 5.6 * o.s, o.c || '#e87aa1');
    }
    circle(ctx, o.x, o.y - 4 * o.s, 4.6 * o.s, o.center || '#ffd76e');
  },
  balloon(ctx, o) {
    shape(ctx, o.c || '#e2543e', () => ctx.ellipse(o.x, o.y, 15 * o.s, 18 * o.s, 0, 0, Math.PI * 2));
    shape(ctx, 'rgba(255,255,255,0.5)', () => ctx.ellipse(o.x - 5 * o.s, o.y - 7 * o.s, 4.5 * o.s, 7 * o.s, -0.4, 0, Math.PI * 2));
    tri(ctx, o.x - 3 * o.s, o.y + 18 * o.s, o.x + 3 * o.s, o.y + 18 * o.s, o.x, o.y + 23 * o.s, o.c || '#e2543e');
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + 23 * o.s);
    ctx.quadraticCurveTo(o.x + 6 * o.s, o.y + 38 * o.s, o.x - 2 * o.s, o.y + 52 * o.s);
    ctx.strokeStyle = 'rgba(60,50,80,0.7)'; ctx.lineWidth = 1.4; ctx.stroke();
  },
  flag(ctx, o) {
    line(ctx, o.x, o.y + 26 * o.s, o.x, o.y - 26 * o.s, '#6f4a33', 3 * o.s);
    shape(ctx, o.c || '#3e7cb1', () => {
      ctx.moveTo(o.x, o.y - 26 * o.s);
      ctx.quadraticCurveTo(o.x + 16 * o.s, o.y - 22 * o.s, o.x + 30 * o.s, o.y - 17 * o.s);
      ctx.quadraticCurveTo(o.x + 16 * o.s, o.y - 12 * o.s, o.x, o.y - 8 * o.s);
      ctx.closePath();
    });
    if (o.dot) circle(ctx, o.x + 11 * o.s, o.y - 17 * o.s, 4 * o.s, o.dot);
  },
  sign(ctx, o) {
    rect(ctx, o.x - 3 * o.s, o.y, 6 * o.s, 34 * o.s, '#6f4a33', 2);
    rect(ctx, o.x - 30 * o.s, o.y - 26 * o.s, 60 * o.s, 28 * o.s, o.c || '#f2d8a7', 5 * o.s);
    ctx.fillStyle = o.ink || '#5b3a2e';
    ctx.font = `bold ${15 * o.s}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(o.text || 'LANE', o.x, o.y - 11 * o.s);
  },
  tent(ctx, o) {
    const w = 118 * o.s, h = 96 * o.s;
    for (let i = 0; i < 6; i++) {
      const x1 = o.x - w / 2 + (i * w) / 6, x2 = o.x - w / 2 + ((i + 1) * w) / 6;
      shape(ctx, i % 2 ? '#fdf3dd' : (o.c || '#c94f4f'), () => {
        ctx.moveTo(x1, o.y + h / 2); ctx.lineTo(x2, o.y + h / 2); ctx.lineTo(o.x, o.y - h / 2); ctx.closePath();
      });
    }
    shape(ctx, '#3a2c44', () => {
      ctx.moveTo(o.x - 15 * o.s, o.y + h / 2);
      ctx.quadraticCurveTo(o.x, o.y + 2 * o.s, o.x + 15 * o.s, o.y + h / 2);
      ctx.closePath();
    });
    line(ctx, o.x, o.y - h / 2, o.x, o.y - h / 2 - 18 * o.s, '#6f4a33', 2.6 * o.s);
    tri(ctx, o.x, o.y - h / 2 - 18 * o.s, o.x, o.y - h / 2 - 8 * o.s, o.x + 17 * o.s, o.y - h / 2 - 13 * o.s, o.flag || '#f2a541');
  },
  wheel(ctx, o) {
    const r = 74 * o.s;
    ctx.strokeStyle = o.c || '#e8d9b0'; ctx.lineWidth = 3.4 * o.s;
    ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2 * o.s;
    ctx.beginPath(); ctx.arc(o.x, o.y, r * 0.72, 0, Math.PI * 2); ctx.stroke();
    const cabins = o.cabins || ['#e2543e', '#f2a541', '#7fb069', '#3e7cb1', '#e87aa1', '#f2d16b', '#9b7ec8', '#e2543e'];
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + (o.rot || 0);
      const px = o.x + Math.cos(a) * r, py = o.y + Math.sin(a) * r;
      line(ctx, o.x, o.y, px, py, 'rgba(232,217,176,0.8)', 1.8 * o.s);
      rect(ctx, px - 9 * o.s, py - 2 * o.s, 18 * o.s, 15 * o.s, cabins[i], 4 * o.s);
      rect(ctx, px - 9 * o.s, py - 6 * o.s, 18 * o.s, 5 * o.s, '#3a2c44', 2 * o.s);
    }
    circle(ctx, o.x, o.y, 8 * o.s, '#f2a541');
    line(ctx, o.x, o.y, o.x - 34 * o.s, o.y + r + 26 * o.s, '#8a7a5c', 4 * o.s);
    line(ctx, o.x, o.y, o.x + 34 * o.s, o.y + r + 26 * o.s, '#8a7a5c', 4 * o.s);
  },
  fence(ctx, o) {
    const n = o.n || 7, w = 17 * o.s;
    for (let i = 0; i < n; i++) {
      const x = o.x + (i - (n - 1) / 2) * w;
      shape(ctx, o.c || '#e8e0cc', () => {
        ctx.moveTo(x - 6 * o.s, o.y + 20 * o.s);
        ctx.lineTo(x - 6 * o.s, o.y - 12 * o.s);
        ctx.lineTo(x, o.y - 20 * o.s);
        ctx.lineTo(x + 6 * o.s, o.y - 12 * o.s);
        ctx.lineTo(x + 6 * o.s, o.y + 20 * o.s);
        ctx.closePath();
      });
    }
    rect(ctx, o.x - (n * w) / 2, o.y - 4 * o.s, n * w, 5 * o.s, o.c || '#e8e0cc', 2);
  },
  lamp(ctx, o) {
    line(ctx, o.x, o.y + 44 * o.s, o.x, o.y - 30 * o.s, '#3a3f52', 4.4 * o.s);
    const g = ctx.createRadialGradient(o.x, o.y - 38 * o.s, 2, o.x, o.y - 38 * o.s, 34 * o.s);
    g.addColorStop(0, 'rgba(255,224,150,0.85)');
    g.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(o.x, o.y - 38 * o.s, 34 * o.s, 0, Math.PI * 2); ctx.fill();
    circle(ctx, o.x, o.y - 38 * o.s, 9 * o.s, o.c || '#ffe6a3');
    tri(ctx, o.x - 13 * o.s, o.y - 44 * o.s, o.x, o.y - 58 * o.s, o.x + 13 * o.s, o.y - 44 * o.s, '#3a3f52');
  },
  barrel(ctx, o) {
    const w = 30 * o.s, h = 40 * o.s;
    shape(ctx, o.c || '#96613c', () => {
      ctx.moveTo(o.x - w / 2, o.y - h / 2);
      ctx.quadraticCurveTo(o.x - w / 2 - 5 * o.s, o.y, o.x - w / 2, o.y + h / 2);
      ctx.lineTo(o.x + w / 2, o.y + h / 2);
      ctx.quadraticCurveTo(o.x + w / 2 + 5 * o.s, o.y, o.x + w / 2, o.y - h / 2);
      ctx.closePath();
    });
    for (const dy of [-12, 0, 12]) line(ctx, o.x - w / 2 - 2 * o.s, o.y + dy * o.s, o.x + w / 2 + 2 * o.s, o.y + dy * o.s, '#5b4632', 3 * o.s);
  },
  bush(ctx, o) {
    const greens = o.c ? [o.c, o.c, o.c] : ['#477f52', '#558f5e', '#639f6c'];
    [[-20, 4, 17], [0, -6, 21], [20, 4, 17]].forEach(([dx, dy, r], i) =>
      circle(ctx, o.x + dx * o.s, o.y + dy * o.s, r * o.s, greens[i]));
    if (o.berry) for (const [dx, dy] of [[-14, -2], [6, -12], [18, 2], [-2, 6]]) {
      circle(ctx, o.x + dx * o.s, o.y + dy * o.s, 3.4 * o.s, o.berry);
    }
  },
};

export function paintObject(ctx, o) {
  const fn = painters[o.kind];
  if (fn) fn(ctx, o);
}

// A string of bunting/lights between two points, sagging in the middle.
export function paintGarland(ctx, x1, y1, x2, y2, sag, items, kind) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.strokeStyle = 'rgba(50,40,66,0.65)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  items.forEach((it, i) => {
    const t = (i + 1) / (items.length + 1);
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    if (kind === 'flag') {
      tri(ctx, px - 8, py, px + 8, py, px, py + 15, it);
    } else {
      const g = ctx.createRadialGradient(px, py + 6, 1, px, py + 6, 15);
      g.addColorStop(0, 'rgba(255,220,140,0.8)');
      g.addColorStop(1, 'rgba(255,200,100,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(px, py + 6, 15, 0, Math.PI * 2); ctx.fill();
      circle(ctx, px, py + 6, 4.6, it);
    }
  });
}
