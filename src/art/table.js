import * as THREE from 'three';
import { rng } from './draw.js';

export function tableTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const x = c.getContext('2d');
  const r = rng(42);
  x.fillStyle = '#2a1a12'; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1400; i++) {
    const y = r() * 1024, len = 160 + r() * 800, sx = r() * 1024 - 200, t = 0.6 + r() * 2.4;
    const light = r() < 0.5;
    x.strokeStyle = light ? `rgba(120,78,48,${0.03 + r() * 0.08})` : `rgba(10,5,3,${0.05 + r() * 0.12})`;
    x.lineWidth = t;
    x.beginPath(); x.moveTo(sx, y); x.bezierCurveTo(sx + len * 0.3, y + (r() - 0.5) * 8, sx + len * 0.7, y + (r() - 0.5) * 8, sx + len, y + (r() - 0.5) * 6); x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(5, 5);
  t.anisotropy = 8;
  return t;
}
