import { C, stars, pine, hills, windows } from './draw.js';

const D = Math.PI / 180;

// ---- sky backdrop: an arch of night sky with the first ring in it ----
const hill = (x) => 0.8 + 0.1 * Math.sin(1.25 * x + 0.6) + 0.05 * Math.sin(3.3 * x + 1.0);
const PINES = [[-2.45, 0.34], [-2.05, 0.26], [-1.6, 0.4], [-1.1, 0.3], [1.2, 0.3], [1.65, 0.42], [2.15, 0.3], [2.5, 0.36]];

export function drawSkyWall(s) {
  const c = s.ctx;
  c.fillStyle = s.vgrad(0, 2.15, [[0, '#6b3f8c'], [0.32, '#3d2d78'], [0.62, '#1c2260'], [1, '#0b1034']]);
  c.fillRect(-2.7, 0, 5.4, 2.15);
  stars(s, -2.7, 1.0, 2.7, 2.15, 190, 11);
  c.fillStyle = s.vgrad(0.75, 1.35, [[0, 'rgba(255,150,80,0.42)'], [1, 'rgba(255,150,80,0)']]);
  c.fillRect(-2.7, 0.75, 5.4, 0.6);
  const rx = 0.62, ry = 1.5;
  c.strokeStyle = 'rgba(125,245,232,0.95)'; c.lineWidth = 0.05; c.shadowColor = C.cyan; c.shadowBlur = 0.16 * s.scale;
  c.beginPath(); c.arc(rx, ry, 0.46, 0, 6.2832); c.stroke();
  c.shadowBlur = 0; c.lineWidth = 0.018; c.strokeStyle = 'rgba(125,245,232,0.45)';
  c.beginPath(); c.arc(rx, ry, 0.68, 0, 6.2832); c.stroke();
  hills(s, -2.7, 2.7, hill, '#141a40');
  for (const [px, ph] of PINES) pine(s, px, hill(px) - 0.04, ph + 0.04, 0.18, '#0b1030');
  const r = (i) => (Math.sin(i * 91.7) + 1) / 2;
  for (let i = 0; i < 16; i++) {
    const x = -2.3 + i * 0.3 + r(i + 3) * 0.1;
    c.fillStyle = C.amber; c.globalAlpha = 0.5 + r(i) * 0.5;
    s.rect(x, hill(x) - 0.1 - r(i + 7) * 0.12, 0.024, 0.024);
  }
  c.globalAlpha = 1;
  c.strokeStyle = '#0b1030'; c.lineWidth = 0.022;
  c.beginPath(); c.moveTo(-1.75, hill(-1.75)); c.lineTo(-1.75, hill(-1.75) + 0.5); c.stroke();
  c.strokeStyle = 'rgba(255,90,95,0.9)'; c.lineWidth = 0.02;
  c.beginPath(); c.moveTo(-1.82, hill(-1.75) + 0.3); c.lineTo(-1.68, hill(-1.75) + 0.3); c.stroke();
}

export const skyWall = {
  alpha: 100 * D, half: 2.7, height: 2.15, apexZ: -1.0, profile: (x) => 2.12 - 0.115 * x * x, draw: drawSkyWall,
  glows: [{ x: 0.62, y: 1.5, w: 1.5, h: 1.5, color: C.cyan, opacity: 0.28 }],
};

// ---- main street: a row of facades ----
const BLOCKS = [
  { x0: -2.6, x1: -1.98, h: 0.8, fill: '#1b2452', sign: 'HARDWARE', cols: 3, rows: 2, seed: 2 },
  { x0: -1.92, x1: -1.06, h: 0.62, fill: '#222c60', sign: 'HOLLOW MOTORS', cols: 3, rows: 1, seed: 5 },
  { x0: -0.26, x1: 0.42, h: 0.92, fill: '#202a5c', sign: 'THE GAZETTE', cols: 3, rows: 2, seed: 7 },
  { x0: 0.5, x1: 1.6, h: 1.12, fill: '#1d2657', cinema: true },
  { x0: 1.68, x1: 2.6, h: 0.72, fill: '#232d62', sign: 'PINES MOTEL', cols: 4, rows: 1, seed: 9 },
];
const TOWER = { x0: -1.0, x1: -0.3, cx: -0.65, tank: 1.36 };
const BLADE = { x0: 1.22, x1: 1.4, h: 1.5 };
const townProfile = (x) => {
  let h = 0;
  for (const b of BLOCKS) if (x >= b.x0 && x <= b.x1) h = Math.max(h, b.h);
  if (x >= TOWER.x0 && x <= TOWER.x1) { const u = Math.abs(x - TOWER.cx) / 0.35; h = Math.max(h, u < 1 ? TOWER.tank + 0.2 * (1 - u) : TOWER.tank); }
  if (x >= BLADE.x0 && x <= BLADE.x1) h = Math.max(h, BLADE.h);
  return h;
};

function facade(s, b) {
  const c = s.ctx, w = b.x1 - b.x0, band = 0.15;
  c.fillStyle = b.fill; s.rect(b.x0, 0, w, b.h);
  c.fillStyle = 'rgba(255,255,255,0.05)'; s.rect(b.x0, b.h * 0.5, w, b.h * 0.5);
  if (b.sign) {
    c.fillStyle = '#0c1130'; s.rect(b.x0 + 0.04, b.h - band - 0.03, w - 0.08, band);
    s.text(b.sign, b.x0 + w / 2, b.h - band / 2 - 0.035, { size: band * 0.7, align: 'center', baseline: 'middle', color: C.amber, spacing: 0.012, glow: { color: 'rgba(255,181,74,0.6)', blur: 0.03 } });
  }
  windows(s, b.x0 + 0.06, 0.08, w - 0.12, b.h - band - 0.2, b.cols, b.rows, { lit: 0.6, seed: b.seed });
  c.fillStyle = '#3d4c92'; s.rect(b.x0, b.h - 0.022, w, 0.022);
  c.fillStyle = '#111737'; s.rect(b.x0, 0, w, 0.05);
}

export function drawTownWall(s) {
  const c = s.ctx;
  for (const b of BLOCKS) if (!b.cinema) facade(s, b);
  c.fillStyle = '#171e46'; s.rect(TOWER.x0, 0, 0.7, TOWER.tank);
  c.strokeStyle = '#2f3b78'; c.lineWidth = 0.014;
  for (const [a, b] of [[-0.93, -0.68], [-0.62, -0.37]]) { c.beginPath(); c.moveTo(a, 0.05); c.lineTo(b, 0.82); c.moveTo(b, 0.05); c.lineTo(a, 0.82); c.stroke(); }
  c.fillStyle = '#222e66'; s.rect(TOWER.x0, 0.86, 0.7, 0.5);
  c.fillStyle = '#3d4c92'; s.rect(TOWER.x0, 0.86, 0.7, 0.02); s.rect(TOWER.x0, 1.34, 0.7, 0.02);
  c.beginPath(); c.moveTo(TOWER.x0, 1.36); c.lineTo(TOWER.cx, 1.56); c.lineTo(TOWER.x1, 1.36); c.closePath(); c.fillStyle = '#1a2350'; c.fill();
  s.text('VESPER', TOWER.cx, 1.2, { size: 0.115, align: 'center', spacing: 0.012 });
  s.text('HOLLOW', TOWER.cx, 1.03, { size: 0.115, align: 'center', spacing: 0.012 });
  const k = BLOCKS.find((b) => b.cinema);
  c.fillStyle = k.fill; s.rect(k.x0, 0, k.x1 - k.x0, k.h);
  c.fillStyle = '#3d4c92'; s.rect(k.x0, k.h - 0.025, k.x1 - k.x0, 0.025);
  c.fillStyle = '#0c1130'; s.rect(k.x0 + 0.05, 0.36, 1.0, 0.24);
  c.fillStyle = C.amber;
  for (let i = 0; i < 14; i++) { s.rect(k.x0 + 0.08 + i * 0.071, 0.575, 0.022, 0.022); s.rect(k.x0 + 0.08 + i * 0.071, 0.365, 0.022, 0.022); }
  s.text('NOW SHOWING', k.x0 + 0.55, 0.455, { size: 0.1, align: 'center', baseline: 'middle', spacing: 0.02, glow: { color: 'rgba(255,181,74,0.6)', blur: 0.03 } });
  c.fillStyle = '#0a0e28'; s.rect(k.x0 + 0.12, 0.05, 0.2, 0.28); s.rect(k.x0 + 0.42, 0.05, 0.2, 0.28);
  c.fillStyle = 'rgba(125,245,232,0.35)'; s.rect(k.x0 + 0.08, 0.7, 0.26, 0.3); s.rect(k.x0 + 0.72, 0.7, 0.26, 0.3);
  c.fillStyle = '#0c1130'; s.rect(BLADE.x0, 0.62, 0.18, 0.88);
  c.strokeStyle = '#3d4c92'; c.lineWidth = 0.012; c.strokeRect(BLADE.x0 + 0.012, 0.632, 0.156, 0.856);
  'LYRIC'.split('').forEach((ch, i) => s.text(ch, 1.31, 1.38 - i * 0.19, { size: 0.2, align: 'center', color: C.amber, glow: { color: 'rgba(255,125,59,0.9)', blur: 0.05 } }));
  c.fillStyle = '#2a3468'; s.rect(-2.6, -0.035, 5.2, 0.07);
}

export const townWall = {
  alpha: 96 * D, half: 2.6, height: 1.6, apexZ: -0.45, profile: townProfile, draw: drawTownWall,
  holes: [
    [[-0.93, 0.03], [-0.68, 0.03], [-0.68, 0.84], [-0.93, 0.84]],
    [[-0.62, 0.03], [-0.37, 0.03], [-0.37, 0.84], [-0.62, 0.84]],
  ],
  glows: [{ x: 1.05, y: 0.48, w: 1.5, h: 0.7, color: C.amber, opacity: 0.32 }, { x: -0.65, y: 1.1, w: 1.1, h: 0.8, color: '#9fb4ff', opacity: 0.18 }],
};
