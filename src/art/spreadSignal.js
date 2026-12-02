import { C, card, rng } from './draw.js';
import { ringWall } from './signalWall.js';

const bowl = (x) => 0.72 + 0.38 * (x / 0.7) ** 2;
const under = (x) => bowl(x) - 0.09;
const DISH = (() => {
  const pts = [[-0.26, 0], [-0.26, under(-0.26)]];
  for (let i = 0; i <= 30; i++) { const x = -0.7 + (0.44 * i) / 30; pts.push([x, under(x)]); }
  pts.push([-0.7, 1.1]);
  for (let i = 1; i <= 40; i++) { const x = -0.7 + (0.68 * i) / 40; pts.push([x, bowl(x)]); }
  pts.push([-0.02, bowl(-0.02)], [-0.02, 1.3], [-0.08, 1.3], [-0.08, 1.38], [0.08, 1.38], [0.08, 1.3], [0.02, 1.3], [0.02, bowl(0.02)]);
  for (let i = 1; i <= 40; i++) { const x = 0.02 + (0.68 * i) / 40; pts.push([x, bowl(x)]); }
  pts.push([0.7, under(0.7)]);
  for (let i = 1; i <= 30; i++) { const x = 0.7 - (0.44 * i) / 30; pts.push([x, under(x)]); }
  pts.push([0.26, 0]);
  return pts;
})();

function drawDish(s) {
  const c = s.ctx;
  c.fillStyle = '#0f1638'; s.rect(-0.75, 0, 1.5, 1.38);
  c.fillStyle = s.vgrad(0.72, 1.1, [[0, '#1a4a66'], [1, '#4a9db4']]);
  c.beginPath(); c.moveTo(-0.7, bowl(-0.7));
  for (let i = 0; i <= 60; i++) { const x = -0.7 + (1.4 * i) / 60; c.lineTo(x, bowl(x)); }
  for (let i = 60; i >= 0; i--) { const x = -0.7 + (1.4 * i) / 60; c.lineTo(x, bowl(x) - 0.06); }
  c.closePath(); c.fill();
  c.strokeStyle = 'rgba(184,255,244,0.7)'; c.lineWidth = 0.012;
  c.beginPath(); c.moveTo(-0.7, bowl(-0.7));
  for (let i = 0; i <= 60; i++) { const x = -0.7 + (1.4 * i) / 60; c.lineTo(x, bowl(x)); }
  c.stroke();
  c.strokeStyle = 'rgba(184,255,244,0.25)'; c.lineWidth = 0.006;
  for (let i = -3; i <= 3; i++) { if (i) { c.beginPath(); c.moveTo(i * 0.19, bowl(i * 0.19)); c.lineTo(i * 0.19, bowl(i * 0.19) - 0.06); c.stroke(); } }
  c.fillStyle = '#c9c2b0'; s.rect(-0.02, 0.74, 0.04, 0.58);
  c.fillStyle = '#222c60'; s.rect(-0.08, 1.3, 0.16, 0.08);
  c.fillStyle = C.amber; s.rect(-0.03, 1.325, 0.06, 0.03);
  c.fillStyle = '#1b2452'; s.rect(-0.26, 0, 0.52, 0.7);
  c.strokeStyle = '#3d4c92'; c.lineWidth = 0.012;
  for (let y = 0.04; y < 0.6; y += 0.22) { c.beginPath(); c.moveTo(-0.26, y); c.lineTo(0.26, y + 0.22); c.moveTo(0.26, y); c.lineTo(-0.26, y + 0.22); c.stroke(); }
  c.fillStyle = '#0a0e28'; s.rect(-0.05, 0, 0.1, 0.14);
}

function mast(h) {
  const holes = [];
  for (let y = 0.16; y + 0.12 < h - 0.1; y += 0.17) holes.push([[-0.042, y], [0.042, y], [0.042, y + 0.11], [-0.042, y + 0.11]]);
  return {
    w: 0.2, h, holes, strut: false,
    profile: (x) => (Math.abs(x) < 0.07 ? h - 0.07 : Math.abs(x) < 0.028 ? h : 0),
    draw(s) {
      const c = s.ctx;
      c.fillStyle = '#1b2452'; s.rect(-0.07, 0, 0.14, h);
      c.strokeStyle = '#4a5ab0'; c.lineWidth = 0.008;
      for (let y = 0.05; y < h - 0.1; y += 0.17) { c.beginPath(); c.moveTo(-0.07, y); c.lineTo(0.07, y + 0.17); c.moveTo(0.07, y); c.lineTo(-0.07, y + 0.17); c.stroke(); }
      c.fillStyle = C.red; c.beginPath(); c.arc(0, h - 0.03, 0.024, 0, 6.2832); c.fill();
    },
    glows: [{ x: 0, y: h - 0.03, w: 0.5, h: 0.5, color: C.red, opacity: 0.55 }],
  };
}

function drawShedFront(s) {
  const c = s.ctx;
  c.fillStyle = '#1c2a55'; s.rect(-0.425, 0, 0.85, 0.4);
  c.fillStyle = '#121c40'; s.rect(-0.425, 0, 0.85, 0.04);
  c.fillStyle = '#0c1130'; s.rect(-0.31, 0.04, 0.16, 0.24);
  c.fillStyle = s.vgrad(0.13, 0.27, [[0, '#ffd98a'], [1, '#ffb54a']]); s.rect(0.02, 0.13, 0.28, 0.14);
  c.fillStyle = '#1c2a55'; s.rect(0.155, 0.13, 0.01, 0.14);
  c.fillStyle = '#0c1130'; s.rect(-0.4, 0.3, 0.8, 0.085);
  s.text('STATION 7', 0, 0.318, { size: 0.07, align: 'center', color: C.cream, spacing: 0.02 });
}
function drawShedRoof(s) {
  const c = s.ctx;
  c.fillStyle = '#141c44'; s.rect(-0.425, 0, 0.85, 0.4);
  c.strokeStyle = '#3d4c92'; c.lineWidth = 0.01; c.strokeRect(-0.4, 0.025, 0.8, 0.35);
  c.fillStyle = '#0a0e28'; c.beginPath(); c.arc(-0.2, 0.2, 0.09, 0, 6.2832); c.fill();
  c.fillStyle = '#3d4c92'; s.rect(0.15, 0.12, 0.14, 0.16);
}
function drawShedSide(s) {
  const c = s.ctx;
  c.fillStyle = '#18244c'; s.rect(0, 0, 0.4, 0.4);
  c.fillStyle = '#121c40'; s.rect(0, 0, 0.4, 0.04);
  c.fillStyle = '#ffc768'; s.rect(0.12, 0.13, 0.16, 0.13);
}

const pairProfile = (x) => {
  if (x > -0.24 && x < -0.06) return 0.37 + (Math.abs(x + 0.15) < 0.05 ? 0.2 * Math.sqrt(1 - ((x + 0.15) / 0.05) ** 2) : 0);
  if (x >= 0.02 && x < 0.06) return 0.3;
  if (x >= 0.06 && x < 0.24) return 0.2;
  if (x >= 0.24 && x <= 0.3) return 0.3;
  return 0;
};
function drawPair(s) {
  const c = s.ctx;
  c.fillStyle = '#3b4a8e'; s.rect(-0.24, 0, 0.18, 0.37);
  c.fillStyle = '#28336a'; s.rect(-0.24, 0, 0.18, 0.05); s.rect(-0.16, 0, 0.022, 0.14);
  c.fillStyle = '#e8c9a8'; c.beginPath(); c.arc(-0.15, 0.47, 0.044, 0, 6.2832); c.fill();
  c.strokeStyle = C.cyan; c.lineWidth = 0.014;
  c.beginPath(); c.arc(-0.15, 0.475, 0.056, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  c.fillStyle = C.cyan; s.rect(-0.215, 0.44, 0.02, 0.05); s.rect(-0.105, 0.44, 0.02, 0.05);
  c.fillStyle = '#5a4332'; s.rect(0.06, 0.08, 0.18, 0.12); s.rect(0.22, 0.16, 0.08, 0.14); s.rect(0.02, 0.2, 0.03, 0.1);
  for (const lx of [0.07, 0.12, 0.18, 0.22]) s.rect(lx, 0, 0.028, 0.09);
  c.fillStyle = '#3a2a1e'; s.rect(0.225, 0.24, 0.03, 0.07);
  c.fillStyle = '#e8c9a8'; s.rect(0.29, 0.2, 0.012, 0.03);
}

function ground(s) {
  const c = s.ctx, { x0, x1 } = s, r = rng(x0 < 0 ? 21 : 22);
  c.fillStyle = s.vgrad(-1.8, 1.8, [[0, '#101a40'], [0.5, '#0b1230'], [1, '#080c1e']]);
  c.fillRect(x0, -1.8, x1 - x0, 3.6);
  c.strokeStyle = 'rgba(125,245,232,0.16)'; c.lineWidth = 0.012; c.setLineDash([0.09, 0.07]);
  for (const rad of [0.7, 1.1, 1.5, 1.9, 2.3, 2.7, 3.1]) { c.beginPath(); c.arc(0, -1.0, rad, 0, 6.2832); c.stroke(); }
  c.setLineDash([]);
  c.strokeStyle = '#1b2450'; c.lineWidth = 0.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(1.2, 1.9); c.bezierCurveTo(0.9, 1.1, -0.2, 0.9, -1.2, -0.1); c.stroke();
  c.strokeStyle = 'rgba(160,140,110,0.18)'; c.lineWidth = 0.02;
  c.beginPath(); c.moveTo(1.2, 1.9); c.bezierCurveTo(0.9, 1.1, -0.2, 0.9, -1.2, -0.1); c.stroke();
  c.lineCap = 'butt';
  c.strokeStyle = 'rgba(70,130,115,0.5)'; c.lineWidth = 0.008;
  for (let i = 0; i < 90; i++) {
    const x = x0 + r() * (x1 - x0), z = -1.7 + r() * 3.4;
    c.beginPath(); c.moveTo(x - 0.03, z); c.lineTo(x - 0.045, z - 0.07); c.moveTo(x, z); c.lineTo(x, z - 0.09); c.moveTo(x + 0.03, z); c.lineTo(x + 0.045, z - 0.07); c.stroke();
  }
  const cx = 2.25, cz = -1.12;
  c.strokeStyle = 'rgba(244,234,214,0.4)'; c.lineWidth = 0.008;
  c.beginPath(); c.arc(cx, cz, 0.36, 0, 6.2832); c.stroke();
  const pts = [[-0.2, -0.1], [-0.05, 0.16], [0.12, 0.05], [0.24, -0.14], [0.02, -0.24], [-0.24, 0.12]].map(([a, b]) => [cx + a, cz + b]);
  c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); c.stroke();
  c.fillStyle = 'rgba(244,234,214,0.85)'; pts.forEach(([a, b]) => { c.beginPath(); c.arc(a, b, 0.014, 0, 6.2832); c.fill(); });
  c.strokeStyle = 'rgba(244,234,214,0.16)'; c.lineWidth = 0.008; c.strokeRect(x0 + 0.1, -1.7, x1 - x0 - 0.2, 3.4);
  if (x0 < 0) s.text('II · THE SIGNAL', -2.72, 1.62, { size: 0.075, spacing: 0.03, color: 'rgba(244,234,214,0.6)' });
  else s.text('2', 2.72, 1.62, { size: 0.085, align: 'right', color: 'rgba(244,234,214,0.6)' });
}

export const signal = {
  pages(L, R) { ground(L); ground(R); },
  popups(api) {
    api.wall(ringWall);
    api.standup({ page: 'L', x: -1.45, z: -0.15, w: 1.5, h: 1.38, outline: DISH, draw: drawDish,
      glows: [{ x: 0, y: 1.34, w: 0.5, h: 0.5, color: C.amber, opacity: 0.5 }] });
    api.standup({ page: 'R', x: 1.35, z: 0.2, ...mast(1.3) });
    api.standup({ page: 'R', x: 1.85, z: 0.45, ...mast(1.05) });
    api.standup({ page: 'R', x: 2.35, z: 0.15, ...mast(0.85) });
    api.box({ page: 'R', x: 0.55, z: 0.95, w: 0.85, h: 0.4, d: 0.4, front: drawShedFront, roof: drawShedRoof, side: drawShedSide,
      glows: [{ x: 0.16, y: 0.2, w: 0.7, h: 0.5, color: C.amber, opacity: 0.3 }] });
    api.standup({ page: 'L', x: -0.45, z: 0.95, w: 0.6, h: 0.58, profile: pairProfile, draw: drawPair,
      glows: [{ x: -0.15, y: 0.47, w: 0.3, h: 0.3, color: C.cyan, opacity: 0.4 }] });
    api.standup({ page: 'R', x: 2.05, z: 1.5, w: 1.5, h: 0.76, profile: () => 0.76, lean: 0.42, strut: false,
      draw: (s) => card(s, 1.5, 0.76, { kicker: 'SCENE TWO', heading: 'THE SIGNAL', body: 'On the ridge, the old dish began to hum. It had been listening for forty years. Tonight, something answered.' }) });
  },
};
