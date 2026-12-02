import * as THREE from 'three';
import { makeSurface } from '../art/draw.js';
import { canvasTexture, paperGeometry, printMaterial, plainPaper, edgeMaterial, PAPER_T, V } from './paper.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const easeOutBack = (t, s = 2.2) => { const u = t - 1; return 1 + (s + 1) * u * u * u + s * u * u; };

let glowTex = null;
function glowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.42)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  glowTex.colorSpace = THREE.SRGBColorSpace;
  return glowTex;
}

export function glowPlane(w, h, color, opacity = 0.6) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: glowTexture(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  m.renderOrder = 2;
  return m;
}

function addGlows(mesh, glows, z0) {
  for (const g of glows || []) {
    const plane = glowPlane(g.w, g.h, g.color, g.opacity ?? 0.6);
    plane.position.set(g.x, g.y, z0 + (g.z ?? 0.012));
    mesh.add(plane);
    (mesh.userData.glows ||= []).push(plane);
  }
}

/** Light blooms only show while their piece is standing; a flat piece must not glow through the page above it. */
function showGlows(mesh, r) {
  for (const g of mesh.userData.glows || []) g.visible = r > 0.02;
}

function paperMesh(geo, mats) {
  const m = new THREE.Mesh(geo, mats);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

/**
 * V-fold: two panels hinged along a crease that sits on the gutter.
 * alpha = angle between each base edge and the gutter; gamma = the panel's apex angle.
 * The fold is solved from the two page angles, so the panels rise and flatten with the spread.
 */
export class VFold {
  constructor({ alpha, gamma = Math.PI / 2, half, height, profile, outline, holes = [], apexZ, draw, ext = 0.035, ppu = 256, thickness = PAPER_T, glows = [], back = '#d8cdb8' }) {
    Object.assign(this, { alpha, gamma, half, height, apexZ });
    const s = makeSurface(-half, -ext, half, height, ppu);
    draw(s); s.grain(0.1);
    const mat = printMaterial(canvasTexture(s.canvas));
    // the back is plain card, like the stand-ups: it only shows while the spread folds shut
    const backMat = plainPaper(back);
    const uv = { x0: -half, y0: -ext, x1: half, y1: height };
    let right, left;
    if (outline) {
      right = outline('R').map((p) => V(p[0], p[1]));
      left = outline('L').map((p) => V(p[0], p[1]));
    } else {
      const n = Math.max(40, Math.round(half * 110));
      const top = (x) => clamp(profile(x), 0, height);
      right = [V(0, -ext), V(half, -ext)];
      for (let i = n; i >= 0; i--) { const x = (i / n) * half; right.push(V(x, top(x))); }
      left = [V(-half, -ext), V(0, -ext)];
      for (let i = 0; i <= n; i++) { const x = -(i / n) * half; left.push(V(x, top(x))); }
    }
    const sideOf = (h) => (h.reduce((a, p) => a + p[0], 0) / h.length < 0 ? 'L' : 'R');
    const hs = holes.map((h) => ({ side: sideOf(h), pts: h.map((p) => V(p[0], p[1])) }));
    const mk = (pts, side) => {
      const geo = paperGeometry({ pts, holes: hs.filter((h) => h.side === side).map((h) => h.pts), thickness, uv });
      const m = paperMesh(geo, [mat, backMat, edgeMaterial]);
      m.matrixAutoUpdate = false;
      addGlows(m, glows.filter((g) => (g.x < 0 ? side === 'L' : side === 'R') || (g.x === 0 && g.both)), thickness / 2);
      return m;
    };
    this.right = mk(right, 'R');
    this.left = mk(left, 'L');
    this.group = new THREE.Group();
    this.group.add(this.right, this.left);
    this.apex = new THREE.Vector3(0, 0, apexZ);
    const v = () => new THREE.Vector3();
    this._n = v(); this._g = new THREE.Vector3(0, 0, 1); this._c = v(); this._l = v(); this._r = v();
    this._bL = v(); this._bR = v(); this._x = v(); this._y = v(); this._z = v();
  }

  update(phiL, phiR, y) {
    const { alpha, gamma, _n: n, _g: g, _c: c, _l: l, _r: r, _bL: bL, _bR: bR, _x: X, _y: Y, _z: Z } = this;
    const m = (phiL + phiR) / 2, h = (phiL - phiR) / 2;
    n.set(Math.cos(m), Math.sin(m), 0);
    const A = Math.sin(alpha) * Math.cos(h), B = Math.cos(alpha), Cc = Math.cos(gamma);
    const R = Math.hypot(A, B), psi = Math.atan2(B, A);
    const d = R > 1e-9 ? Math.acos(clamp(Cc / R, -1, 1)) : 0;
    const t1 = psi + d, t2 = psi - d;
    const tau = Math.cos(t1) >= Math.cos(t2) ? t1 : t2;
    c.copy(n).multiplyScalar(Math.cos(tau)).addScaledVector(g, Math.sin(tau));
    l.set(Math.cos(phiL), Math.sin(phiL), 0);
    r.set(Math.cos(phiR), Math.sin(phiR), 0);
    bL.copy(g).multiplyScalar(Math.cos(alpha)).addScaledVector(l, Math.sin(alpha));
    bR.copy(g).multiplyScalar(Math.cos(alpha)).addScaledVector(r, Math.sin(alpha));
    this.apex.y = y;
    // right panel: local x runs along the base edge away from the gutter
    X.copy(bR);
    Y.copy(c).addScaledVector(bR, -c.dot(bR)).normalize();
    Z.crossVectors(X, Y);
    this.right.matrix.makeBasis(X, Y, Z).setPosition(this.apex);
    this.right.matrixWorldNeedsUpdate = true;
    // left panel: local x runs toward the gutter so both halves share one artwork
    X.copy(bL).negate();
    Y.copy(c).addScaledVector(bL, -c.dot(bL)).normalize();
    Z.crossVectors(X, Y);
    this.left.matrix.makeBasis(X, Y, Z).setPosition(this.apex);
    this.left.matrixWorldNeedsUpdate = true;
  }
}

/** A cut-out hinged to the page along its bottom edge, with a paper strut behind it. */
export class StandUp {
  constructor({ x, z, w, h, profile, outline, holes = [], draw, lean = 0.12, strut = true, ppu = 300, back = '#e6dcc8', glows = [], thickness = PAPER_T }) {
    const s = makeSurface(-w / 2, 0, w / 2, h, ppu);
    draw(s); s.grain(0.09);
    const n = Math.max(24, Math.round(w * 90));
    let pts;
    if (outline) pts = outline.map((p) => V(p[0], p[1]));
    else {
      pts = [V(-w / 2, 0), V(w / 2, 0)];
      for (let i = n; i >= 0; i--) { const px = -w / 2 + (i / n) * w; pts.push(V(px, clamp(profile(px), 0, h))); }
    }
    const geo = paperGeometry({ pts, holes: holes.map((hh) => hh.map((p) => V(p[0], p[1]))), thickness, uv: { x0: -w / 2, y0: 0, x1: w / 2, y1: h } });
    this.mesh = paperMesh(geo, [printMaterial(canvasTexture(s.canvas)), plainPaper(back), edgeMaterial]);
    addGlows(this.mesh, glows, thickness / 2);
    this.group = new THREE.Group();
    this.group.position.set(x, 0.003, z);
    this.group.add(this.mesh);
    this.lean = lean;
    if (strut) {
      this.strut = new THREE.Mesh(
        new THREE.PlaneGeometry(Math.min(w * 0.34, 0.3), 1).translate(0, 0.5, 0),
        new THREE.MeshStandardMaterial({ color: '#d8cdb8', roughness: 1, side: THREE.DoubleSide }),
      );
      this.strut.castShadow = true;
      this.group.add(this.strut);
      this.strutH = h * 0.62; this.strutD = h * 0.55;
    }
    this.setRise(0);
  }

  setRise(r) {
    const beta = r * (Math.PI / 2 - this.lean);
    this.mesh.rotation.x = beta - Math.PI / 2;
    showGlows(this.mesh, r);
    if (this.strut) {
      const vy = this.strutH * Math.sin(beta) + 0.002, vz = this.strutD - this.strutH * Math.cos(beta);
      this.strut.position.set(0, -0.002, -this.strutD);
      this.strut.rotation.x = Math.atan2(vz, vy);
      this.strut.scale.y = Math.hypot(vy, vz);
    }
  }
}

/** Parallel fold: a sheared box whose front and back panels stay parallel as it flattens. */
export class BoxFold {
  constructor({ x, z, w, h, d, front, roof, side, back = '#1b2148', ppu = 300, glows = [], thickness = PAPER_T }) {
    this.h = h; this.d = d;
    this.group = new THREE.Group();
    this.group.position.set(x, 0.003, z);
    const rect = (a, b) => [V(-w / 2, 0), V(w / 2, 0), V(w / 2, h), V(-w / 2, h)];
    const panel = (draw, a, b) => {
      const s = makeSurface(-w / 2, 0, w / 2, h, ppu);
      draw(s); s.grain(0.09);
      return paperMesh(paperGeometry({ pts: rect(), thickness, uv: { x0: -w / 2, y0: 0, x1: w / 2, y1: h } }), [printMaterial(canvasTexture(s.canvas)), plainPaper(back), edgeMaterial]);
    };
    this.front = panel(front);
    addGlows(this.front, glows, thickness / 2);
    this.back = paperMesh(paperGeometry({ pts: rect(), thickness, uv: { x0: -w / 2, y0: 0, x1: w / 2, y1: h } }), [plainPaper(back), plainPaper(back), edgeMaterial]);
    const rs = makeSurface(-w / 2, 0, w / 2, d, ppu);
    roof(rs); rs.grain(0.09);
    this.roof = paperMesh(paperGeometry({ pts: [V(-w / 2, 0), V(w / 2, 0), V(w / 2, d), V(-w / 2, d)], thickness, uv: { x0: -w / 2, y0: 0, x1: w / 2, y1: d } }), [printMaterial(canvasTexture(rs.canvas)), plainPaper(back), edgeMaterial]);
    this.roof.rotation.x = -Math.PI / 2;
    const ss = makeSurface(0, 0, d, h, ppu);
    side(ss); ss.grain(0.09);
    const sideMat = new THREE.MeshStandardMaterial({ map: canvasTexture(ss.canvas), roughness: 0.9, side: THREE.DoubleSide });
    this.sides = [-1, 1].map((sgn) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([sgn * w / 2, 0, 0, sgn * w / 2, h, 0, sgn * w / 2, h, -d, sgn * w / 2, 0, -d], 3));
      const f = sgn > 0 ? 0 : 1;
      g.setAttribute('uv', new THREE.Float32BufferAttribute([f, 0, f, 1, 1 - f, 1, 1 - f, 0], 2));
      g.setIndex(sgn > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]);
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, sideMat);
      m.castShadow = true; m.receiveShadow = true;
      return m;
    });
    this.group.add(this.front, this.back, this.roof, ...this.sides);
    this.setRise(0);
  }

  setRise(r) {
    const beta = clamp(r, 0, 1.04) * (Math.PI / 2);
    const sy = Math.sin(beta) * this.h, cz = -Math.cos(beta) * this.h;
    showGlows(this.front, r);
    this.front.rotation.x = beta - Math.PI / 2;
    this.back.position.z = -this.d;
    this.back.rotation.x = beta - Math.PI / 2;
    this.roof.position.set(0, sy, cz);
    for (const s of this.sides) {
      // all four corners are written, so the geometry always holds the unbent shape when the page bend reads it
      const p = s.geometry.attributes.position, x = p.getX(1);
      p.setXYZ(0, x, 0, 0); p.setXYZ(1, x, sy, cz); p.setXYZ(2, x, sy, cz - this.d); p.setXYZ(3, x, 0, -this.d);
      p.needsUpdate = true;
      s.geometry.computeVertexNormals();
      // the fold animates these vertices itself, so the page bend must start from their current shape
      s.geometry.userData.live = true; s.geometry.userData.dirty = true;
    }
  }
}
