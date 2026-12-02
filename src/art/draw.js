export const C = {
  ink: '#080c1e', night0: '#070a1a', night1: '#0c1230', night2: '#141c44', night3: '#1e2a5e',
  dusk: '#3a2c66', violet: '#5a3f8f', plum: '#2a1f4d',
  amber: '#ffb54a', ember: '#ff7d3b', cream: '#f4ead6', paper: '#efe4cf',
  cyan: '#7df5e8', teal: '#1c8f9c', mint: '#b8fff4', moss: '#12302e', pine: '#0b1f24', red: '#ff5a5f',
};

export const FONT = {
  display: '"Bebas Neue", "Arial Narrow", Impact, sans-serif',
  body: '"Crimson Pro", Georgia, "Times New Roman", serif',
};

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let noiseCanvas = null;
function noise() {
  if (noiseCanvas) return noiseCanvas;
  noiseCanvas = document.createElement('canvas');
  noiseCanvas.width = noiseCanvas.height = 192;
  const c = noiseCanvas.getContext('2d');
  const img = c.createImageData(192, 192);
  const r = rng(7);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (r() - 0.5) * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  return noiseCanvas;
}

/**
 * A drawing surface over a world rectangle.
 * flip = true: y points up (pop-up pieces). flip = false: y points down (pages, where y = world z).
 */
export function makeSurface(x0, y0, x1, y1, { ppu = 256, flip = true } = {}) {
  const w = Math.max(4, Math.round((x1 - x0) * ppu)), h = Math.max(4, Math.round((y1 - y0) * ppu));
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const scale = ppu;
  const s = { canvas, ctx, w, h, scale, x0, y0, x1, y1, flip };
  const apply = () => (flip ? ctx.setTransform(scale, 0, 0, -scale, -x0 * scale, y1 * scale) : ctx.setTransform(scale, 0, 0, scale, -x0 * scale, -y0 * scale));
  s.begin = (bg) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0;
    ctx.clearRect(0, 0, w, h);
    if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); }
    apply();
  };
  // unpainted areas stay paper: the print materials are opaque, so a transparent canvas would show its grain as noise
  s.begin(C.paper);
  s.rect = (x, y, rw, rh) => ctx.fillRect(x, y, rw, rh);
  s.vgrad = (ya, yb, stops) => { const g = ctx.createLinearGradient(0, ya, 0, yb); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  s.text = (str, x, y, { size = 0.12, font = 'display', weight = 400, italic = false, color = C.cream, align = 'left', baseline = 'alphabetic', alpha = 1, spacing = 0, glow = null } = {}) => {
    ctx.save();
    ctx.translate(x, y); ctx.scale(1 / scale, flip ? -1 / scale : 1 / scale);
    ctx.font = `${italic ? 'italic ' : ''}${weight} ${size * scale}px ${FONT[font]}`;
    ctx.textAlign = align; ctx.textBaseline = baseline; ctx.globalAlpha *= alpha;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing * scale}px`;
    if (glow) { ctx.shadowColor = glow.color; ctx.shadowBlur = glow.blur * scale; ctx.fillStyle = glow.color; ctx.fillText(str, 0, 0); ctx.shadowBlur = 0; }
    ctx.fillStyle = color; ctx.fillText(str, 0, 0);
    ctx.restore();
  };
  s.para = (str, x, y, width, { size = 0.08, font = 'body', weight = 400, italic = false, color = C.cream, line = 1.3, align = 'left', alpha = 1 } = {}) => {
    ctx.save();
    ctx.translate(x, y); ctx.scale(1 / scale, flip ? -1 / scale : 1 / scale);
    ctx.font = `${italic ? 'italic ' : ''}${weight} ${size * scale}px ${FONT[font]}`;
    ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.globalAlpha *= alpha;
    const max = width * scale, step = line * size * scale;
    let cur = '', yy = 0;
    for (const word of str.split(' ')) {
      const test = cur ? cur + ' ' + word : word;
      if (cur && ctx.measureText(test).width > max) { ctx.fillText(cur, 0, yy); yy += step; cur = word; } else cur = test;
    }
    if (cur) { ctx.fillText(cur, 0, yy); yy += step; }
    ctx.restore();
    return flip ? y - yy / scale : y + yy / scale;
  };
  s.grain = (amount = 0.1) => {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = amount;
    ctx.fillStyle = ctx.createPattern(noise(), 'repeat');
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
    apply();
  };
  return s;
}

/** Page surface in world (x, z). 'inner' is the printed page area when the canvas is larger (cover pastedown). */
export function pageSurface(bounds, inner, ppu = 300) {
  const s = makeSurface(bounds.x0, bounds.z0, bounds.x1, bounds.z1, { ppu, flip: false });
  const clip = inner || bounds;
  s.beginPage = (marginColor, pageColor) => {
    s.begin(marginColor);
    s.ctx.save();
    s.ctx.beginPath(); s.ctx.rect(clip.x0, clip.z0, clip.x1 - clip.x0, clip.z1 - clip.z0); s.ctx.clip();
    if (pageColor) { s.ctx.fillStyle = pageColor; s.ctx.fillRect(clip.x0, clip.z0, clip.x1 - clip.x0, clip.z1 - clip.z0); }
  };
  s.endPage = () => s.ctx.restore();
  return s;
}

export function stars(s, x0, y0, x1, y1, n, seed = 1, color = '#ffffff') {
  const r = rng(seed), c = s.ctx;
  c.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), rad = 0.004 + r() * r() * 0.014;
    c.globalAlpha = 0.25 + r() * 0.75;
    c.beginPath(); c.arc(x, y, rad, 0, 6.2832); c.fill();
  }
  c.globalAlpha = 1;
}

const PINE_SPAN = 0.78, PINE_TAPER = 0.6;
const pineTier = (i, tiers, h) => {
  const half = 1 - (PINE_TAPER * i) / tiers;
  return { half, y0: (h * PINE_SPAN * i) / tiers, y1: h * ((PINE_SPAN * (i + 1)) / tiers + 1 - PINE_SPAN) };
};

/** Height of a pine's tiered outline at x (0 outside it). Cut-out profiles use this so the knife follows the drawing. */
export function pineTop(x, px, base, h, w, tiers = 3) {
  const d = Math.abs(x - px);
  let top = 0;
  for (let i = 0; i < tiers; i++) {
    const t = pineTier(i, tiers, h), half = (w / 2) * t.half;
    if (d <= half) top = Math.max(top, base + t.y0 + (t.y1 - t.y0) * (1 - d / half));
  }
  return top;
}

export function pine(s, x, base, h, w, color, tiers = 3) {
  const c = s.ctx;
  c.fillStyle = color;
  c.fillRect(x - w * 0.06, base, w * 0.12, h * 0.12);
  for (let i = 0; i < tiers; i++) {
    const t = pineTier(i, tiers, h), half = (w / 2) * t.half;
    c.beginPath();
    c.moveTo(x - half, base + t.y0);
    c.lineTo(x + half, base + t.y0);
    c.lineTo(x, base + t.y1);
    c.closePath(); c.fill();
  }
}

export function hills(s, x0, x1, fn, color, base = 0) {
  const c = s.ctx;
  c.fillStyle = color;
  c.beginPath(); c.moveTo(x0, base);
  const n = 160;
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; c.lineTo(x, fn(x)); }
  c.lineTo(x1, base); c.closePath(); c.fill();
}

export function windows(s, x, y, w, h, cols, rows, { lit = 0.5, seed = 3, litColor = C.amber, darkColor = '#0a0f2c', pad = 0.3 } = {}) {
  const r = rng(seed), c = s.ctx, cw = w / cols, ch = h / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    c.fillStyle = r() < lit ? litColor : darkColor;
    c.fillRect(x + i * cw + (cw * pad) / 2, y + j * ch + (ch * pad) / 2, cw * (1 - pad), ch * (1 - pad));
  }
}

export function glowDot(s, x, y, r, color, alpha = 1) {
  const c = s.ctx;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.globalAlpha *= alpha; c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.restore();
}

export function ring(s, x, y, r, width, color, alpha = 1, glow = 0) {
  const c = s.ctx;
  c.save();
  c.globalAlpha *= alpha; c.strokeStyle = color; c.lineWidth = width;
  if (glow) { c.shadowColor = color; c.shadowBlur = glow * s.scale; }
  c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.stroke();
  c.restore();
}

/** Top envelope of a point cloud, as a profile function. */
export function envelope(samples, x0, x1, step = 0.004) {
  const n = Math.ceil((x1 - x0) / step) + 2, ys = new Float32Array(n), known = [];
  for (const [x, y] of samples) {
    const i = Math.round((x - x0) / step);
    if (i >= 0 && i < n && y > ys[i]) ys[i] = y;
  }
  for (let i = 0; i < n; i++) if (ys[i] > 0) known.push(i);
  return (x) => {
    const f = (x - x0) / step;
    if (f <= known[0]) return ys[known[0]];
    if (f >= known[known.length - 1]) return ys[known[known.length - 1]];
    let lo = 0, hi = known.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (known[m] <= f) lo = m; else hi = m; }
    const a = known[lo], b = known[hi];
    return ys[a] + ((ys[b] - ys[a]) * (f - a)) / (b - a);
  };
}

/** Caption card artwork in piece coords: x in [-w/2, w/2], y in [0, h]. */
export function card(s, w, h, { kicker, heading, body }) {
  const c = s.ctx;
  c.fillStyle = '#efe5d0'; s.rect(-w / 2, 0, w, h);
  c.strokeStyle = 'rgba(20,26,60,0.5)'; c.lineWidth = 0.006;
  c.strokeRect(-w / 2 + 0.035, 0.035, w - 0.07, h - 0.07);
  const x = -w / 2 + 0.09;
  s.text(kicker, x, h - 0.1, { size: 0.056, color: '#8a3b3b', spacing: 0.022 });
  s.text(heading, x, h - 0.25, { size: 0.165, color: '#141a3c', spacing: 0.014 });
  s.para(body, x, h - 0.335, w - 0.18, { size: 0.062, color: '#222a55', line: 1.26 });
}
