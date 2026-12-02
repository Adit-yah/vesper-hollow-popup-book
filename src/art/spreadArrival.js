import { C, card, pine, pineTop, rng, stars } from './draw.js';

const D = Math.PI / 180;
const HALF = 2.7;
const BASE = 0.28; // height of the ground strip the trees stand on
const TIER = 4;

// [x, height, width]: a stand of pines either side of the beam, tallest nearest the light
const PINES = [];
{
  const r = rng(77);
  for (let i = 0; i < 7; i++) {
    const x = 0.98 + i * 0.235, fall = 1 - i * 0.085;
    PINES.push([-(x + r() * 0.05), (1.72 + r() * 0.28) * fall, 0.36 + r() * 0.1]);
    PINES.push([x + r() * 0.05, (1.72 + r() * 0.28) * fall, 0.36 + r() * 0.1]);
  }
}
const saucerTop = (x) => (Math.abs(x) < 0.62 ? 1.75 + 0.2 * Math.sqrt(1 - (x / 0.62) ** 2) : 0);
const domeTop = (x) => (Math.abs(x) < 0.22 ? 1.9 + 0.16 * Math.sqrt(1 - (x / 0.22) ** 2) : 0);
const beamProfile = (x) => {
  let h = BASE;
  for (const [px, ph, pw] of PINES) h = Math.max(h, BASE + pineTop(x, px, 0, ph, pw, TIER));
  return Math.max(h, saucerTop(x), domeTop(x));
};

function drawBeamWall(s) {
  const c = s.ctx;
  c.fillStyle = '#08161c'; c.fillRect(-HALF, 0, HALF * 2, 2.3);
  // the light behind the trees: they read as silhouettes against it
  const sky = c.createRadialGradient(0, 1.2, 0.05, 0, 1.2, 2.5);
  sky.addColorStop(0, 'rgba(125,245,232,0.34)'); sky.addColorStop(0.3, 'rgba(70,160,180,0.2)');
  sky.addColorStop(0.65, 'rgba(40,70,120,0.12)'); sky.addColorStop(1, 'rgba(20,30,70,0)');
  c.fillStyle = sky; c.fillRect(-HALF, 0, HALF * 2, 2.3);
  stars(s, -HALF, 0.6, HALF, 2.3, 70, 9, '#e6fffb');
  const pines = [...PINES].sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
  for (const [px, ph, pw] of pines) {
    c.fillStyle = s.vgrad(BASE, BASE + ph, [[0, '#0a1d25'], [1, '#1d505b']]);
    pine(s, px, BASE, ph, pw, c.fillStyle, TIER);
    c.strokeStyle = 'rgba(3,9,14,0.55)'; c.lineWidth = 0.008;
    c.beginPath();
    for (let i = 0; i <= 24; i++) {
      const x = px - pw / 2 + (pw * i) / 24, y = BASE + pineTop(x, px, 0, ph, pw, TIER);
      if (i) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.stroke();
  }
  c.fillStyle = '#0a1028'; s.rect(-HALF, 0, HALF * 2, BASE);
  c.fillStyle = 'rgba(125,245,232,0.22)'; s.rect(-HALF, BASE - 0.012, HALF * 2, 0.012);
  // the beam, from the saucer's belly down to the ground: soft at the sides so it reads as light, not a tube
  const beam = c.createLinearGradient(-0.5, 0, 0.5, 0);
  beam.addColorStop(0, 'rgba(125,245,232,0)'); beam.addColorStop(0.3, 'rgba(125,245,232,0.5)');
  beam.addColorStop(0.5, 'rgba(220,255,250,0.95)'); beam.addColorStop(0.7, 'rgba(125,245,232,0.5)'); beam.addColorStop(1, 'rgba(125,245,232,0)');
  c.save();
  c.beginPath(); c.moveTo(-0.52, BASE); c.lineTo(0.52, BASE); c.lineTo(0.2, 1.64); c.lineTo(-0.2, 1.64); c.closePath(); c.clip();
  c.fillStyle = beam; s.rect(-0.52, BASE, 1.04, 1.36);
  c.fillStyle = s.vgrad(BASE, 1.62, [[0, 'rgba(8,22,28,0.55)'], [0.6, 'rgba(8,22,28,0)']]); s.rect(-0.52, BASE, 1.04, 1.36);
  c.restore();
  c.fillStyle = s.vgrad(BASE, 1.62, [[0, 'rgba(255,255,255,0.25)'], [1, 'rgba(255,255,255,0.8)']]);
  c.beginPath(); c.moveTo(-0.07, BASE); c.lineTo(0.07, BASE); c.lineTo(0.035, 1.62); c.lineTo(-0.035, 1.62); c.closePath(); c.fill();
  // saucer
  c.fillStyle = s.vgrad(1.55, 1.95, [[0, '#10183c'], [1, '#2c3a7a']]);
  c.beginPath(); c.ellipse(0, 1.75, 0.62, 0.2, 0, 0, 6.2832); c.fill();
  c.strokeStyle = C.cyan; c.lineWidth = 0.018; c.shadowColor = C.cyan; c.shadowBlur = 0.08 * s.scale;
  c.beginPath(); c.ellipse(0, 1.75, 0.6, 0.185, 0, 0, 6.2832); c.stroke(); c.shadowBlur = 0;
  c.fillStyle = '#3a4a8e'; c.beginPath(); c.ellipse(0, 1.9, 0.22, 0.16, 0, 0, Math.PI); c.fill();
  c.strokeStyle = 'rgba(184,255,244,0.8)'; c.lineWidth = 0.012; c.stroke();
  c.fillStyle = C.amber;
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.2832; c.beginPath(); c.arc(0.5 * Math.cos(a), 1.72 + 0.12 * Math.sin(a), 0.02, 0, 6.2832); c.fill(); }
  c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, 1.75, 0.16, 0.075, 0, 0, 6.2832); c.fill();
  c.fillStyle = '#1c8f9c'; c.beginPath(); c.ellipse(0, 1.75, 0.07, 0.04, 0, 0, 6.2832); c.fill();
}

// the watcher: a kid on a boulder, face turned up toward the light
const ROCK = 0.27, FX = 0.05;
const rock = (x) => {
  const u = (x - 0.02) / 0.45;
  return Math.abs(u) < 1 ? ROCK * Math.sqrt(1 - u * u) * (1 + 0.05 * Math.cos(x * 19)) : 0;
};
const watcherProfile = (x) => {
  let h = rock(x);
  const d = Math.abs(x - FX);
  if (d < 0.055) h = Math.max(h, 0.46);
  if (d < 0.075) h = Math.max(h, 0.68);
  if (d < 0.05) h = Math.max(h, 0.68 + 0.115 * Math.sqrt(1 - ((x - FX) / 0.05) ** 2));
  return h;
};
function drawWatcher(s) {
  const c = s.ctx;
  c.fillStyle = '#141b40'; c.fillRect(-0.48, 0, 0.96, 0.82);
  c.fillStyle = s.vgrad(0, ROCK + 0.03, [[0, '#141b40'], [1, '#2c3870']]);
  c.beginPath(); c.moveTo(-0.48, 0);
  for (let i = 0; i <= 60; i++) { const x = 0.48 - (0.96 * i) / 60; c.lineTo(x, rock(x)); }
  c.lineTo(0.48, 0); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(184,255,244,0.4)'; c.lineWidth = 0.012;
  c.beginPath();
  for (let i = 0; i <= 60; i++) { const x = -0.3 + (0.64 * i) / 60, y = rock(x) - 0.01; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
  c.stroke();
  c.strokeStyle = 'rgba(8,12,32,0.55)'; c.lineWidth = 0.008;
  c.beginPath(); c.moveTo(-0.2, 0.2); c.lineTo(-0.12, 0.1); c.lineTo(-0.16, 0.02); c.moveTo(0.24, 0.18); c.lineTo(0.3, 0.08); c.stroke();
  c.fillStyle = '#1b2247'; s.rect(FX - 0.052, 0.26, 0.044, 0.2); s.rect(FX + 0.008, 0.26, 0.044, 0.2);
  c.fillStyle = '#b8433f'; s.rect(FX - 0.075, 0.44, 0.15, 0.24);
  c.fillStyle = '#8f3230'; s.rect(FX - 0.075, 0.44, 0.15, 0.03); s.rect(FX - 0.008, 0.47, 0.016, 0.2);
  c.fillStyle = C.amber; s.rect(FX - 0.062, 0.655, 0.124, 0.03);
  c.fillStyle = '#e8c9a8'; c.beginPath(); c.arc(FX, 0.73, 0.048, 0, 6.2832); c.fill();
  c.fillStyle = '#2a1c14'; c.beginPath(); c.arc(FX - 0.002, 0.736, 0.048, Math.PI * 0.5, Math.PI * 1.6); c.fill();
}

function drawCabinFront(s) {
  const c = s.ctx;
  c.fillStyle = '#4a3628'; s.rect(-0.475, 0, 0.95, 0.44);
  c.strokeStyle = '#2e2018'; c.lineWidth = 0.008;
  for (let y = 0.06; y < 0.44; y += 0.07) { c.beginPath(); c.moveTo(-0.475, y); c.lineTo(0.475, y); c.stroke(); }
  c.fillStyle = '#2a1c14'; s.rect(-0.32, 0, 0.17, 0.28);
  c.fillStyle = s.vgrad(0.13, 0.29, [[0, '#ffd98a'], [1, '#ffb54a']]); s.rect(0.05, 0.14, 0.27, 0.15);
  c.fillStyle = '#4a3628'; s.rect(0.18, 0.14, 0.012, 0.15); s.rect(0.05, 0.21, 0.27, 0.012);
  c.fillStyle = '#2e2018'; s.rect(-0.475, 0.4, 0.95, 0.04);
}
function drawCabinRoof(s) {
  const c = s.ctx;
  c.fillStyle = '#141a3a'; s.rect(-0.475, 0, 0.95, 0.46);
  c.strokeStyle = '#2a3468'; c.lineWidth = 0.01;
  for (let x = -0.4; x < 0.45; x += 0.16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 0.46); c.stroke(); }
  c.fillStyle = '#2a3468'; s.rect(0.2, 0.1, 0.13, 0.15);
  c.fillStyle = '#0a0e28'; s.rect(0.215, 0.115, 0.1, 0.12);
}
function drawCabinSide(s) {
  const c = s.ctx;
  c.fillStyle = '#3e2c20'; s.rect(0, 0, 0.46, 0.44);
  c.strokeStyle = '#2a1c14'; c.lineWidth = 0.008;
  for (let y = 0.06; y < 0.44; y += 0.07) { c.beginPath(); c.moveTo(0, y); c.lineTo(0.46, y); c.stroke(); }
  c.fillStyle = '#ffc768'; s.rect(0.14, 0.14, 0.16, 0.14);
}

const SIGN = [[-0.03, 0], [0.03, 0], [0.03, 0.34], [0.32, 0.34], [0.32, 0.62], [-0.32, 0.62], [-0.32, 0.34], [-0.03, 0.34]];
function drawSign(s) {
  const c = s.ctx;
  c.fillStyle = '#3a2a1e'; s.rect(-0.03, 0, 0.06, 0.36);
  c.fillStyle = '#1b2452'; s.rect(-0.32, 0.34, 0.64, 0.28);
  c.strokeStyle = '#4a5ab0'; c.lineWidth = 0.01; c.strokeRect(-0.305, 0.355, 0.61, 0.25);
  s.text('VESPER HOLLOW', 0, 0.5, { size: 0.068, align: 'center', spacing: 0.012 });
  s.text('POP. 412', 0, 0.4, { size: 0.05, align: 'center', color: C.amber, spacing: 0.02 });
}

function ground(s) {
  const c = s.ctx, { x0, x1 } = s, r = rng(x0 < 0 ? 31 : 32);
  c.fillStyle = s.vgrad(-1.8, 1.8, [[0, '#0e1738'], [0.5, '#0a1028'], [1, '#070b1c']]);
  c.fillRect(x0, -1.8, x1 - x0, 3.6);
  const g = c.createRadialGradient(0, -0.7, 0, 0, -0.7, 2.7);
  g.addColorStop(0, 'rgba(200,255,246,0.5)'); g.addColorStop(0.35, 'rgba(125,245,232,0.2)'); g.addColorStop(1, 'rgba(125,245,232,0)');
  c.fillStyle = g; c.fillRect(x0, -1.8, x1 - x0, 3.6);
  c.fillStyle = 'rgba(4,8,20,0.3)';
  for (let i = 0; i < 9; i++) {
    const x = -2.6 + i * 0.65;
    c.beginPath(); c.moveTo(x - 0.06, -1.2); c.lineTo(x + 0.06, -1.2); c.lineTo(x * 1.3 + 0.2, 1.75); c.lineTo(x * 1.3 - 0.2, 1.75); c.closePath(); c.fill();
  }
  c.strokeStyle = 'rgba(184,255,244,0.22)'; c.lineWidth = 0.16; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-0.7, 1.9); c.bezierCurveTo(-0.6, 1.1, -0.1, 0.6, 0, -0.5); c.stroke();
  c.lineCap = 'butt';
  c.fillStyle = C.mint;
  for (let i = 0; i < 70; i++) { c.globalAlpha = 0.2 + r() * 0.6; c.beginPath(); c.arc(x0 + r() * (x1 - x0), -1.6 + r() * 3.2, 0.008 + r() * 0.012, 0, 6.2832); c.fill(); }
  c.globalAlpha = 1;
  c.strokeStyle = 'rgba(244,234,214,0.16)'; c.lineWidth = 0.008; c.strokeRect(x0 + 0.1, -1.7, x1 - x0 - 0.2, 3.4);
  if (x0 < 0) s.text('III · THE ARRIVAL', -2.72, 1.62, { size: 0.075, spacing: 0.03, color: 'rgba(244,234,214,0.6)' });
  else s.text('3', 2.72, 1.62, { size: 0.085, align: 'right', color: 'rgba(244,234,214,0.6)' });
}

export const arrival = {
  pages(L, R) { ground(L); ground(R); },
  popups(api) {
    api.wall({ alpha: 100 * D, half: HALF, height: 2.3, apexZ: -1.0, profile: beamProfile, draw: drawBeamWall,
      glows: [{ x: 0, y: 1.75, w: 2.2, h: 1.0, color: C.mint, opacity: 0.3 }] });
    api.standup({ page: 'L', x: -0.55, z: 0.85, w: 0.96, h: 0.82, profile: watcherProfile, draw: drawWatcher });
    api.box({ page: 'R', x: 1.35, z: 0.6, w: 0.95, h: 0.44, d: 0.46, front: drawCabinFront, roof: drawCabinRoof, side: drawCabinSide,
      glows: [{ x: 0.18, y: 0.21, w: 0.7, h: 0.5, color: C.amber, opacity: 0.3 }] });
    api.standup({ page: 'L', x: -2.25, z: 0.55, w: 0.7, h: 0.64, outline: SIGN, draw: drawSign });
    api.standup({ page: 'R', x: 2.05, z: 1.5, w: 1.5, h: 0.76, profile: () => 0.76, lean: 0.42, strut: false,
      draw: (s) => card(s, 1.5, 0.76, { kicker: 'SCENE THREE', heading: 'THE ARRIVAL', body: 'It came down like a slow lantern between the pines. The whole town held its breath, and the light opened its eye.' }) });
  },
};
