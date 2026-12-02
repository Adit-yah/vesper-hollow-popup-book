import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const PAPER_T = 0.012;
export const V = (x, y) => new THREE.Vector2(x, y);

let maxAniso = 4;
export function setMaxAnisotropy(v) { maxAniso = Math.max(1, v || 1); }

export function canvasTexture(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}

export function dedupe(pts) {
  const out = [];
  for (const p of pts) {
    const l = out[out.length - 1];
    if (!l || Math.abs(l.x - p.x) > 1e-5 || Math.abs(l.y - p.y) > 1e-5) out.push(p);
  }
  if (out.length > 1) {
    const a = out[0], b = out[out.length - 1];
    if (Math.abs(a.x - b.x) < 1e-5 && Math.abs(a.y - b.y) < 1e-5) out.pop();
  }
  return out;
}

function signedArea(pts) {
  let a = 0;
  for (let i = 0, n = pts.length; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; a += p.x * q.y - q.x * p.y; }
  return a / 2;
}
function orient(pts, ccw) { return signedArea(pts) > 0 === ccw ? pts : pts.slice().reverse(); }

/**
 * Split every triangle edge longer than maxLen at its midpoint. A shared edge is split once for both
 * triangles that use it, so the sheet stays watertight and can be bent smoothly along the page.
 */
function refine(P, idx, maxLen) {
  const mids = new Map();
  const mid = (i, j) => {
    const key = i < j ? i * 1048576 + j : j * 1048576 + i;
    let v = mids.get(key);
    if (v === undefined) {
      v = P.length / 2;
      P.push((P[2 * i] + P[2 * j]) / 2, (P[2 * i + 1] + P[2 * j + 1]) / 2);
      mids.set(key, v);
    }
    return v;
  };
  const long = (a, b) => Math.hypot(P[2 * a] - P[2 * b], P[2 * a + 1] - P[2 * b + 1]) > maxLen;
  let tris = Array.from(idx);
  for (let pass = 0; pass < 16; pass++) {
    const out = [];
    let changed = false;
    for (let t = 0; t < tris.length; t += 3) {
      const a = tris[t], b = tris[t + 1], c = tris[t + 2];
      const ab = long(a, b), bc = long(b, c), ca = long(c, a), n = ab + bc + ca;
      if (!n) { out.push(a, b, c); continue; }
      changed = true;
      const p = ab ? mid(a, b) : 0, q = bc ? mid(b, c) : 0, r = ca ? mid(c, a) : 0;
      if (n === 3) out.push(a, p, r, p, b, q, r, q, c, p, q, r);
      else if (n === 1) { if (ab) out.push(a, p, c, p, b, c); else if (bc) out.push(a, b, q, a, q, c); else out.push(a, b, r, r, b, c); }
      else if (!ab) out.push(a, b, q, a, q, r, r, q, c);
      else if (!bc) out.push(a, p, r, p, b, c, p, c, r);
      else out.push(a, p, c, p, b, q, p, q, c);
    }
    tris = out;
    if (!changed) break;
  }
  return tris;
}

/** Cut a loop's edges at the same points refine() uses, so the cut edge meets the caps. */
function splitLoop(loop, maxLen) {
  const out = [];
  for (let i = 0; i < loop.length; i++) {
    const p = loop[i], q = loop[(i + 1) % loop.length];
    const len = Math.hypot(q.x - p.x, q.y - p.y);
    let n = 1;
    while (len / n > maxLen) n *= 2;
    for (let k = 0; k < n; k++) out.push(new THREE.Vector2(p.x + ((q.x - p.x) * k) / n, p.y + ((q.y - p.y) * k) / n));
  }
  return out;
}

function capGeometry(contour, holes, z, uv, back, maxLen) {
  const shape = new THREE.Shape(contour);
  for (const h of holes) shape.holes.push(new THREE.Path(h));
  const flat = new THREE.ShapeGeometry(shape);
  const src = flat.attributes.position, P = [], tri = Array.from(flat.index.array);
  for (let i = 0; i < src.count; i++) P.push(src.getX(i), src.getY(i));
  flat.dispose();
  const refined = refine(P, tri, maxLen), count = P.length / 2; // refine() appends the midpoints it adds
  const g = new THREE.BufferGeometry();
  const p = new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3);
  const n = new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3);
  const u = new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2);
  g.setAttribute('position', p); g.setAttribute('normal', n); g.setAttribute('uv', u);
  g.setIndex(refined);
  const idx = g.index.array;
  for (let i = 0; i < count; i++) p.setXYZ(i, P[2 * i], P[2 * i + 1], z);
  const a = idx[0] * 3, b = idx[1] * 3, c = idx[2] * 3;
  const cross = (p.array[b] - p.array[a]) * (p.array[c + 1] - p.array[a + 1]) - (p.array[b + 1] - p.array[a + 1]) * (p.array[c] - p.array[a]);
  if (cross > 0 === back) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  for (let i = 0; i < count; i++) {
    const x = P[2 * i], y = P[2 * i + 1];
    let uu = (x - uv.x0) / (uv.x1 - uv.x0);
    const vv = (y - uv.y0) / (uv.y1 - uv.y0);
    if (back) uu = 1 - uu;
    n.setXYZ(i, 0, 0, back ? -1 : 1); u.setXY(i, uu, vv);
  }
  return g;
}

function sideGeometry(contour, holes, t, maxLen) {
  const pos = [], nor = [], uv = [], idx = [];
  const h = t / 2;
  const loops = [orient(contour, true), ...holes.map((hh) => orient(hh, false))].map((l) => splitLoop(l, maxLen));
  for (const loop of loops) {
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy);
      if (len < 1e-6) continue;
      const nx = dy / len, ny = -dx / len, base = pos.length / 3;
      pos.push(p.x, p.y, h, q.x, q.y, h, q.x, q.y, -h, p.x, p.y, -h);
      for (let k = 0; k < 4; k++) { nor.push(nx, ny, 0); uv.push(0, 0); }
      idx.push(base, base + 2, base + 1, base, base + 3, base + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/** A sheet of paper: front cap (group 0), back cap (group 1), cut edge (group 2). */
export function paperGeometry({ pts, holes = [], thickness = PAPER_T, uv, maxLen = 0.35 }) {
  const contour = dedupe(pts);
  const hs = holes.map(dedupe).filter((h) => h.length > 2);
  const parts = [
    capGeometry(contour, hs, thickness / 2, uv, false, maxLen),
    capGeometry(contour, hs, -thickness / 2, uv, true, maxLen),
    sideGeometry(contour, hs, thickness, maxLen),
  ];
  const g = mergeGeometries(parts, true);
  parts.forEach((p) => p.dispose());
  return g;
}

export const edgeMaterial = new THREE.MeshStandardMaterial({ color: '#ece2cf', roughness: 1, metalness: 0 });
export function printMaterial(map, extra = {}) { return new THREE.MeshStandardMaterial({ map, roughness: 0.9, metalness: 0, ...extra }); }
export function plainPaper(color = '#e6dcc8') { return new THREE.MeshStandardMaterial({ color, roughness: 0.96, metalness: 0 }); }

/** A page slab hinged at x = 0. Group 0 = recto (+y), 1 = verso (-y), 2 = edges. */
export function leafGeometry(W, t, H, seg = 28) {
  const pos = [], uv = [], idx = [];
  const h = t / 2;
  const vert = (x, y, z, u, v) => { pos.push(x, y, z); uv.push(u, v); return pos.length / 3 - 1; };
  const r0 = idx.length;
  const top = [];
  for (let j = 0; j <= 1; j++) for (let i = 0; i <= seg; i++) top.push(vert((i / seg) * W, h, (j - 0.5) * H, i / seg, 1 - j));
  for (let i = 0; i < seg; i++) { const a = top[i], b = top[i + 1], c = top[seg + 1 + i], d = top[seg + 2 + i]; idx.push(a, c, b, b, c, d); }
  const r1 = idx.length;
  const bot = [];
  for (let j = 0; j <= 1; j++) for (let i = 0; i <= seg; i++) bot.push(vert((i / seg) * W, -h, (j - 0.5) * H, 1 - i / seg, 1 - j));
  for (let i = 0; i < seg; i++) { const a = bot[i], b = bot[i + 1], c = bot[seg + 1 + i], d = bot[seg + 2 + i]; idx.push(a, b, c, b, d, c); }
  const r2 = idx.length;
  {
    const A = vert(W, h, -H / 2, 0, 0), B = vert(W, h, H / 2, 0, 0), C = vert(W, -h, H / 2, 0, 0), D = vert(W, -h, -H / 2, 0, 0);
    idx.push(A, B, C, A, C, D);
    const E = vert(0, h, -H / 2, 0, 0), F = vert(0, h, H / 2, 0, 0), G = vert(0, -h, H / 2, 0, 0), I = vert(0, -h, -H / 2, 0, 0);
    idx.push(E, G, F, E, I, G);
  }
  for (let i = 0; i < seg; i++) {
    const xa = (i / seg) * W, xb = ((i + 1) / seg) * W;
    const A = vert(xa, h, H / 2, 0, 0), B = vert(xb, h, H / 2, 0, 0), C = vert(xb, -h, H / 2, 0, 0), D = vert(xa, -h, H / 2, 0, 0);
    idx.push(A, C, B, A, D, C);
    const E = vert(xa, h, -H / 2, 0, 0), F = vert(xb, h, -H / 2, 0, 0), G = vert(xb, -h, -H / 2, 0, 0), I = vert(xa, -h, -H / 2, 0, 0);
    idx.push(E, F, G, E, G, I);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.addGroup(r0, r1 - r0, 0);
  g.addGroup(r1, r2 - r1, 1);
  g.addGroup(r2, idx.length - r2, 2);
  g.computeVertexNormals();
  return g;
}
