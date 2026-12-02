import { C, stars, pine, hills, ring } from './draw.js';

function cloth(s, color) {
  const c = s.ctx;
  c.fillStyle = color; s.rect(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0);
  c.strokeStyle = 'rgba(255,255,255,0.035)'; c.lineWidth = 0.004;
  for (let y = s.y0; y < s.y1; y += 0.018) { c.beginPath(); c.moveTo(s.x0, y); c.lineTo(s.x1, y); c.stroke(); }
  c.strokeStyle = 'rgba(0,0,0,0.08)';
  for (let x = s.x0; x < s.x1; x += 0.018) { c.beginPath(); c.moveTo(x, s.y0); c.lineTo(x, s.y1); c.stroke(); }
}

/** Front cover, drawn in world (x, z) with x in [0, W]. */
export function drawFrontCover(s, W, H) {
  const c = s.ctx, z0 = -H / 2, z1 = H / 2;
  cloth(s, '#0d1330');
  const px0 = 0.24, px1 = W - 0.24, pz0 = z0 + 0.34, pz1 = 0.74;
  c.save();
  c.beginPath(); c.rect(px0, pz0, px1 - px0, pz1 - pz0); c.clip();
  c.fillStyle = s.vgrad(pz0, pz1, [[0, '#090d26'], [0.5, '#1a1e54'], [0.85, '#3d2c6c'], [1, '#5a3a78']]);
  c.fillRect(px0, pz0, px1 - px0, pz1 - pz0);
  stars(s, px0, pz0, px1, pz1 - 0.7, 120, 5);
  const rx = W / 2, rz = pz0 + 0.82;
  c.fillStyle = s.vgrad(rz, pz1, [[0, 'rgba(125,245,232,0)'], [0.5, 'rgba(125,245,232,0.16)'], [1, 'rgba(125,245,232,0)']]);
  c.fillRect(rx - 0.16, rz, 0.32, pz1 - rz);
  ring(s, rx, rz, 0.54, 0.05, C.cyan, 0.95, 0.1);
  ring(s, rx, rz, 0.78, 0.016, C.cyan, 0.35, 0.05);
  const hill = (x) => 0.32 + 0.05 * Math.sin(x * 3.1) + 0.03 * Math.sin(x * 7.3);
  hills(s, px0, px1, (x) => pz1 - hill(x), '#0e1334', pz1);
  for (const [x, h] of [[0.5, 0.34], [0.78, 0.26], [2.28, 0.3], [2.56, 0.38]]) pine(s, x, pz1 - 0.3, h, 0.2, '#090d26');
  const bl = [[1.0, 0.5, 0.22], [1.52, 0.4, 0.3], [2.02, 0.46, 0.2]];
  for (const [x, w, h] of bl) {
    c.fillStyle = '#0a0e28'; s.rect(x - w / 2, pz1 - 0.34, w, h);
    c.fillStyle = C.amber;
    for (let i = 0; i < 3; i++) s.rect(x - w / 2 + 0.04 + i * (w - 0.08) / 3, pz1 - 0.3, 0.035, 0.05);
  }
  c.restore();
  c.strokeStyle = 'rgba(244,234,214,0.5)'; c.lineWidth = 0.012; c.strokeRect(px0, pz0, px1 - px0, pz1 - pz0);
  c.strokeStyle = 'rgba(244,234,214,0.18)'; c.lineWidth = 0.005; c.strokeRect(px0 - 0.05, pz0 - 0.05, px1 - px0 + 0.1, pz1 - pz0 + 0.1);
  const o = { align: 'center', color: C.cream, spacing: 0.035, glow: { color: 'rgba(125,245,232,0.85)', blur: 0.09 } };
  s.text('VESPER', W / 2, 1.26, { ...o, size: 0.5 });
  s.text('HOLLOW', W / 2, 1.68, { ...o, size: 0.5 });
  s.text('A POP-UP BOOK IN THREE SCENES', W / 2, z0 + 0.19, { size: 0.085, align: 'center', spacing: 0.03, color: 'rgba(244,234,214,0.72)' });
}

/** Back cover, drawn in world (x, z) with x in [-W, 0]. */
export function drawBackCover(s, W, H) {
  const c = s.ctx, z0 = -H / 2;
  cloth(s, '#0d1330');
  const cx = -W / 2;
  ring(s, cx, z0 + 0.95, 0.3, 0.022, C.cyan, 0.8, 0.06);
  ring(s, cx, z0 + 0.95, 0.44, 0.008, C.cyan, 0.35);
  c.fillStyle = 'rgba(244,234,214,0.8)'; c.beginPath(); c.arc(cx, z0 + 0.95, 0.045, 0, 6.2832); c.fill();
  s.text('THREE SCENES. ONE LONG NIGHT.', cx, z0 + 1.85, { size: 0.15, align: 'center', spacing: 0.03 });
  s.para('Something is listening over Vesper Hollow. Turn the pages and watch the town find out what.', cx, z0 + 2.12, 1.9, { size: 0.085, italic: true, align: 'center', color: 'rgba(244,234,214,0.75)', line: 1.35 });
  s.text('AN ORIGINAL POP-UP BOOK BUILT WITH THREE.JS', cx, z0 + H - 0.32, { size: 0.06, align: 'center', spacing: 0.03, color: 'rgba(244,234,214,0.5)' });
}

/** Spine, drawn with u across the spine width and v along its length. */
export function drawSpine(s, W, H) {
  const c = s.ctx;
  cloth(s, '#0d1330');
  c.save();
  c.translate(W / 2, 0); c.rotate(-Math.PI / 2);
  s.text('VESPER HOLLOW', 0, 0.012, { size: 0.075, align: 'center', baseline: 'middle', spacing: 0.03 });
  c.restore();
  ring(s, W / 2, -H / 2 + 0.28, 0.03, 0.008, C.cyan, 0.9);
}
