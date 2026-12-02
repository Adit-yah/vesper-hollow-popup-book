import { C, pine, hills } from './draw.js';

const D = Math.PI / 180;
const HALF = 2.7, EXT = 0.035;
const ridge = (x) => 0.5 + 0.08 * Math.sin(1.1 * x + 2.0) + 0.04 * Math.sin(2.9 * x);
const RC = { y: 1.0, R: 1.5, r: 1.16 };
const PINES = [[-2.5, 0.3], [-2.15, 0.24], [-1.85, 0.34], [1.9, 0.3], [2.2, 0.22], [2.5, 0.32]];
const ridgeTop = (x) => {
  let h = ridge(x);
  for (const [px, ph] of PINES) { const d = Math.abs(x - px); if (d < 0.09) h = Math.max(h, ridge(px) + ph * (1 - d / 0.09)); }
  return h;
};

// x where a circle of radius R centred on the gutter dips under the ridge line
function meet(R) {
  let lo = 0, hi = R;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (ridge(m) - (RC.y - Math.sqrt(R * R - m * m)) > 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
const xo = meet(RC.R), xi = meet(RC.r);

// Each half is one outline: ridge, up the outside of the ring, down its inside, back along the ridge.
function outline(side) {
  const sgn = side === 'R' ? 1 : -1, pts = [[0, -EXT], [sgn * HALF, -EXT]];
  const along = (from, to) => {
    const n = Math.max(8, Math.round(Math.abs(to - from) * 110));
    for (let i = 0; i <= n; i++) { const x = from + ((to - from) * i) / n; pts.push([sgn * x, ridgeTop(x)]); }
  };
  const arc = (R, a0, a1) => {
    for (let i = 0; i <= 72; i++) { const a = a0 + ((a1 - a0) * i) / 72; pts.push([sgn * R * Math.cos(a), RC.y + R * Math.sin(a)]); }
  };
  along(HALF, xo);
  arc(RC.R, Math.asin((ridge(xo) - RC.y) / RC.R), Math.PI / 2);
  arc(RC.r, Math.PI / 2, Math.asin((ridge(xi) - RC.y) / RC.r));
  along(xi, 0);
  return pts;
}

export function drawRingWall(s) {
  const c = s.ctx;
  c.fillStyle = '#131c46'; c.beginPath(); c.arc(0, RC.y, RC.R + 0.02, 0, 6.2832); c.fill();
  const g = c.createRadialGradient(0, RC.y, RC.r, 0, RC.y, RC.R);
  g.addColorStop(0, 'rgba(125,245,232,0.26)'); g.addColorStop(0.5, 'rgba(125,245,232,0.05)'); g.addColorStop(1, 'rgba(125,245,232,0.22)');
  c.fillStyle = g; c.beginPath(); c.arc(0, RC.y, RC.R + 0.02, 0, 6.2832); c.fill();
  c.strokeStyle = C.cyan; c.lineWidth = 0.028; c.shadowColor = C.cyan; c.shadowBlur = 0.1 * s.scale;
  c.beginPath(); c.arc(0, RC.y, RC.R - 0.04, 0, 6.2832); c.stroke();
  c.beginPath(); c.arc(0, RC.y, RC.r + 0.04, 0, 6.2832); c.stroke();
  c.shadowBlur = 0;
  c.strokeStyle = 'rgba(184,255,244,0.55)'; c.lineWidth = 0.012; c.setLineDash([0.07, 0.05]);
  c.beginPath(); c.arc(0, RC.y, (RC.R + RC.r) / 2, 0, 6.2832); c.stroke();
  c.setLineDash([]);
  c.strokeStyle = 'rgba(125,245,232,0.5)'; c.lineWidth = 0.01;
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * 6.2832, pad = i % 5 === 0 ? 0.08 : 0.115, r0 = RC.r + pad, r1 = RC.R - pad;
    c.beginPath(); c.moveTo(r0 * Math.cos(a), RC.y + r0 * Math.sin(a)); c.lineTo(r1 * Math.cos(a), RC.y + r1 * Math.sin(a)); c.stroke();
  }
  hills(s, -HALF, HALF, ridge, '#0c1234');
  for (const [px, ph] of PINES) pine(s, px, ridge(px) - 0.04, ph + 0.04, 0.18, '#080d28');
  for (let i = 0; i < 9; i++) { c.fillStyle = C.amber; s.rect(-2.2 + i * 0.52 + ((i * 7) % 3) * 0.06, ridge(-2.2 + i * 0.52) - 0.1 - ((i * 5) % 4) * 0.03, 0.022, 0.022); }
  c.fillStyle = '#1a2250'; s.rect(-HALF, -EXT, HALF * 2, 0.07);
}

export const ringWall = {
  alpha: 100 * D, half: HALF, height: 2.5, apexZ: -1.0, outline, draw: drawRingWall,
  glows: [{ x: 0, y: 1.0, w: 3.6, h: 3.6, color: C.cyan, opacity: 0.2 }],
};
