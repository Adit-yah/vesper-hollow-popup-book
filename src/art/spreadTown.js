import { C, card } from './draw.js';
import { skyWall, townWall } from './townWalls.js';

const truckProfile = (x) => {
  if (x < -0.18) return 0.2;
  if (x < -0.07) return 0.2 + ((x + 0.18) / 0.11) * 0.22;
  if (x < 0.16) return 0.42;
  if (x < 0.2) return 0.42 - ((x - 0.16) / 0.04) * 0.18;
  return 0.24;
};
function drawTruck(s) {
  const c = s.ctx;
  c.fillStyle = '#8f3d3d';
  c.beginPath(); c.moveTo(-0.525, 0.05);
  for (let i = 0; i <= 80; i++) { const x = -0.525 + (1.05 * i) / 80; c.lineTo(x, truckProfile(x)); }
  c.lineTo(0.525, 0.05); c.closePath(); c.fill();
  c.fillStyle = '#5e2424'; s.rect(-0.525, 0.05, 1.05, 0.045);
  c.fillStyle = '#a9dcea'; s.rect(-0.1, 0.25, 0.22, 0.12);
  c.fillStyle = '#111737'; s.rect(-0.02, 0.12, 0.012, 0.1);
  c.fillStyle = '#c9c2b0'; s.rect(-0.54, 0.06, 0.03, 0.045); s.rect(0.515, 0.06, 0.025, 0.04);
  c.fillStyle = C.amber; s.rect(-0.525, 0.13, 0.028, 0.04);
  c.fillStyle = C.red; s.rect(0.5, 0.13, 0.025, 0.05);
  for (const wx of [-0.32, 0.3]) {
    c.fillStyle = '#0a0d1f'; c.beginPath(); c.arc(wx, 0.085, 0.085, 0, 6.2832); c.fill();
    c.fillStyle = '#c9c2b0'; c.beginPath(); c.arc(wx, 0.085, 0.034, 0, 6.2832); c.fill();
  }
}

const figureProfile = (x) => (Math.abs(x) < 0.085 ? 0.37 : 0) + (Math.abs(x) < 0.05 ? 0.2 * Math.sqrt(1 - (x / 0.05) ** 2) : 0) + (x > 0.085 && x < 0.15 ? 0.24 : 0);
function drawFigure(s) {
  const c = s.ctx;
  c.fillStyle = '#3b4a8e'; s.rect(-0.085, 0, 0.17, 0.37);
  c.fillStyle = '#28336a'; s.rect(-0.085, 0, 0.17, 0.05); s.rect(-0.012, 0, 0.024, 0.14);
  c.fillStyle = '#5668b8'; s.rect(0.073, 0.05, 0.012, 0.32);
  c.fillStyle = '#e8c9a8'; c.beginPath(); c.arc(0, 0.47, 0.044, 0, 6.2832); c.fill();
  c.fillStyle = '#2a1c14'; c.beginPath(); c.arc(0, 0.482, 0.047, 0.1, Math.PI - 0.1); c.fill();
  c.fillStyle = C.amber; s.rect(-0.07, 0.335, 0.14, 0.04);
  c.fillStyle = '#3b4a8e'; s.rect(0.08, 0.21, 0.07, 0.03);
  c.fillStyle = '#ffe2a0'; s.rect(0.115, 0.12, 0.034, 0.075);
}

const LAMP_OUTLINE = [[-0.12, 0], [-0.08, 0], [-0.08, 0.97], [0.05, 0.97], [0.05, 0.88], [0.13, 0.88], [0.13, 1.05], [-0.12, 1.05]];
function drawLamp(s) {
  const c = s.ctx;
  c.fillStyle = '#222c60'; s.rect(-0.12, 0, 0.04, 1.05); s.rect(-0.12, 0.97, 0.25, 0.08);
  c.fillStyle = '#4a5ab0'; s.rect(-0.12, 0, 0.008, 1.05);
  c.fillStyle = '#ffe2a0'; s.rect(0.058, 0.885, 0.064, 0.02);
}

function drawDinerFront(s) {
  const c = s.ctx;
  c.fillStyle = '#223a66'; s.rect(-0.625, 0, 1.25, 0.46);
  c.fillStyle = '#16264a'; s.rect(-0.625, 0, 1.25, 0.05);
  c.fillStyle = s.vgrad(0.11, 0.28, [[0, '#ffd98a'], [1, '#ffb54a']]); s.rect(-0.56, 0.11, 0.76, 0.17);
  c.fillStyle = '#223a66'; for (let i = 1; i < 4; i++) s.rect(-0.56 + i * 0.19 - 0.008, 0.11, 0.016, 0.17);
  c.fillStyle = '#0f1a36'; s.rect(0.3, 0.05, 0.17, 0.25);
  c.fillStyle = '#ffd98a'; s.rect(0.33, 0.16, 0.11, 0.1);
  c.fillStyle = '#0c1130'; s.rect(-0.6, 0.31, 1.2, 0.12);
  s.text('STARLITE DINER', 0, 0.335, { size: 0.105, align: 'center', color: C.cyan, spacing: 0.02, glow: { color: 'rgba(125,245,232,0.9)', blur: 0.05 } });
  c.fillStyle = C.amber; for (let i = 0; i < 12; i++) s.rect(-0.585 + i * 0.103, 0.438, 0.02, 0.016);
}
function drawDinerRoof(s) {
  const c = s.ctx;
  c.fillStyle = '#18264d'; s.rect(-0.625, 0, 1.25, 0.42);
  c.strokeStyle = '#3d4c92'; c.lineWidth = 0.012; c.strokeRect(-0.6, 0.03, 1.2, 0.36);
  c.fillStyle = '#0f1838'; s.rect(-0.4, 0.14, 0.2, 0.14); s.rect(0.2, 0.16, 0.16, 0.1);
}
function drawDinerSide(s) {
  const c = s.ctx;
  c.fillStyle = '#1c3059'; s.rect(0, 0, 0.42, 0.46);
  c.fillStyle = '#16264a'; s.rect(0, 0, 0.42, 0.05);
  c.fillStyle = '#ffc768'; s.rect(0.1, 0.12, 0.2, 0.15);
  c.fillStyle = '#0c1130'; s.rect(0.06, 0.31, 0.3, 0.1);
}

function ground(s) {
  const c = s.ctx, { x0, x1 } = s;
  c.fillStyle = s.vgrad(-1.8, 1.8, [[0, '#1b2352'], [0.45, '#121939'], [1, '#0b1028']]);
  c.fillRect(x0, -1.8, x1 - x0, 3.6);
  c.fillStyle = '#1d2654'; c.fillRect(x0, -1.8, x1 - x0, 1.72);
  c.strokeStyle = 'rgba(8,12,32,0.45)'; c.lineWidth = 0.006;
  for (let x = Math.ceil(x0 * 4) / 4; x < x1; x += 0.25) { c.beginPath(); c.moveTo(x, -1.8); c.lineTo(x, -0.08); c.stroke(); }
  c.fillStyle = '#3a4888'; c.fillRect(x0, -0.1, x1 - x0, 0.03);
  c.fillStyle = '#0a0e24'; c.fillRect(x0, -0.07, x1 - x0, 1.12);
  for (const lx of [-2.5, 2.45]) {
    const g = c.createRadialGradient(lx, 0.5, 0, lx, 0.5, 1.0);
    g.addColorStop(0, 'rgba(255,181,74,0.34)'); g.addColorStop(1, 'rgba(255,181,74,0)');
    c.fillStyle = g; c.fillRect(x0, -0.07, x1 - x0, 1.12);
  }
  const rg = c.createRadialGradient(0.6, 0.2, 0, 0.6, 0.2, 1.3);
  rg.addColorStop(0, 'rgba(125,245,232,0.14)'); rg.addColorStop(1, 'rgba(125,245,232,0)');
  c.fillStyle = rg; c.fillRect(x0, -0.07, x1 - x0, 1.12);
  c.fillStyle = 'rgba(255,181,74,0.6)';
  for (let k = Math.ceil((x0 - 0.1) / 0.55); k * 0.55 < x1; k++) c.fillRect(Math.max(k * 0.55, x0), 0.47, Math.min(0.3, x1 - Math.max(k * 0.55, x0)), 0.03);
  c.fillStyle = '#141c44'; c.fillRect(x0, 1.05, x1 - x0, 0.75);
  c.fillStyle = '#3a4888'; c.fillRect(x0, 1.05, x1 - x0, 0.025);
  c.strokeStyle = 'rgba(244,234,214,0.16)'; c.lineWidth = 0.008; c.strokeRect(x0 + 0.1, -1.7, x1 - x0 - 0.2, 3.4);
  if (x0 < 0) s.text('I · THE TOWN', -2.72, 1.62, { size: 0.075, spacing: 0.03, color: 'rgba(244,234,214,0.6)' });
  else s.text('1', 2.72, 1.62, { size: 0.085, align: 'right', color: 'rgba(244,234,214,0.6)' });
}

export const town = {
  pages(L, R) { ground(L); ground(R); },
  popups(api) {
    api.wall(skyWall);
    api.wall(townWall);
    api.box({ page: 'L', x: -1.35, z: 0.32, w: 1.25, h: 0.46, d: 0.42, front: drawDinerFront, roof: drawDinerRoof, side: drawDinerSide,
      glows: [{ x: 0, y: 0.2, w: 1.5, h: 0.6, color: C.amber, opacity: 0.3 }] });
    api.standup({ page: 'R', x: 0.95, z: 0.85, w: 1.05, h: 0.44, profile: truckProfile, draw: drawTruck });
    api.standup({ page: 'R', x: 0.2, z: 1.2, w: 0.3, h: 0.58, profile: figureProfile, draw: drawFigure,
      glows: [{ x: 0.13, y: 0.15, w: 0.5, h: 0.5, color: C.amber, opacity: 0.5 }] });
    api.standup({ page: 'L', x: -2.5, z: 0.6, w: 0.3, h: 1.05, outline: LAMP_OUTLINE, draw: drawLamp, strut: false,
      glows: [{ x: 0.09, y: 0.88, w: 0.9, h: 0.9, color: C.amber, opacity: 0.5 }] });
    api.standup({ page: 'R', x: 2.45, z: 0.5, w: 0.3, h: 1.05, outline: LAMP_OUTLINE, draw: drawLamp, strut: false,
      glows: [{ x: 0.09, y: 0.88, w: 0.9, h: 0.9, color: C.amber, opacity: 0.5 }] });
    api.standup({ page: 'R', x: 1.9, z: 1.5, w: 1.5, h: 0.76, profile: () => 0.76, lean: 0.42, strut: false,
      draw: (s) => card(s, 1.5, 0.76, { kicker: 'SCENE ONE', heading: 'THE TOWN', body: 'Vesper Hollow, population 412. The streetlights came on at dusk, same as always. Nobody looked up. Nobody saw the ring.' }) });
  },
};
