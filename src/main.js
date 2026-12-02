import './style.css';
import '@fontsource/bebas-neue/400.css';
import '@fontsource/crimson-pro/400.css';
import '@fontsource/crimson-pro/400-italic.css';
import '@fontsource/crimson-pro/600.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Book } from './lib/book.js';
import { setMaxAnisotropy, canvasTexture } from './lib/paper.js';
import { makeSurface, pageSurface } from './art/draw.js';
import { drawFrontCover, drawBackCover, drawSpine } from './art/cover.js';
import { tableTexture } from './art/table.js';
import { SPREADS, LABELS } from './art/index.js';

const loading = document.getElementById('loading');
const fail = (msg) => { loading.textContent = msg; loading.classList.add('error'); };

async function start() {
  const canvas = document.getElementById('stage');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch {
    fail('This browser could not start WebGL, which the 3D book needs.');
    return;
  }
  const fonts = Promise.all([
    document.fonts.load('400 40px "Bebas Neue"'),
    document.fonts.load('400 16px "Crimson Pro"'),
    document.fonts.load('italic 400 16px "Crimson Pro"'),
    document.fonts.load('600 16px "Crimson Pro"'),
  ]);
  await Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  setMaxAnisotropy(renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#06070d');

  // table
  const table = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshStandardMaterial({ map: tableTexture(), roughness: 0.62, metalness: 0 }));
  table.rotation.x = -Math.PI / 2;
  table.position.y = -0.002;
  table.receiveShadow = true;
  scene.add(table);

  // lights
  scene.add(new THREE.HemisphereLight(0x9fb4ff, 0x2b1d14, 0.85));
  const key = new THREE.DirectionalLight(0xffe0b8, 2.7);
  key.position.set(-3.4, 7, 4.2);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 22 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x6f8cff, 0.8);
  rim.position.set(2.5, 4, -6);
  scene.add(rim);
  const glow = new THREE.PointLight(0x7ff5e6, 1.4, 7, 1.6);
  glow.position.set(0, 1.3, 0.1);
  scene.add(glow);

  // book
  const book = new Book({ leaves: SPREADS.length - 1 });
  scene.add(book.root);
  const { pageW, pageH, coverW, coverH } = book;
  const painted = (bounds, fn, ppu = 300) => { const s = makeSurface(bounds.x0, bounds.z0, bounds.x1, bounds.z1, { ppu, flip: false }); s.begin(); fn(s); s.grain(0.1); return s.canvas; };
  book.setTexture(0, 'recto', painted({ x0: 0, x1: coverW, z0: -coverH / 2, z1: coverH / 2 }, (s) => drawFrontCover(s, coverW, coverH)));
  book.setTexture(book.leaves.length - 1, 'verso', painted({ x0: -coverW, x1: 0, z0: -coverH / 2, z1: coverH / 2 }, (s) => drawBackCover(s, coverW, coverH)));
  const sw = book.spineWidth;
  book.spine.material[3].map = canvasTexture(painted({ x0: -sw / 2, x1: sw / 2, z0: -coverH / 2, z1: coverH / 2 }, (s) => drawSpine(s, sw, coverH)));
  book.spine.material[3].needsUpdate = true;

  SPREADS.forEach((mod, k) => {
    const last = k === SPREADS.length - 1;
    const half = { z0: -pageH / 2, z1: pageH / 2 };
    const sL = pageSurface({ x0: k === 0 ? -coverW : -pageW, x1: 0, ...half }, { x0: -pageW, x1: 0, ...half });
    const sR = pageSurface({ x0: 0, x1: last ? coverW : pageW, ...half }, { x0: 0, x1: pageW, ...half });
    sL.beginPage('#141a36', '#0c1230'); sR.beginPage('#141a36', '#0c1230');
    mod.pages(sL, sR);
    sL.endPage(); sR.endPage();
    sL.grain(0.1); sR.grain(0.1);
    book.setPage(k, 'L', sL.canvas); book.setPage(k, 'R', sR.canvas);
    mod.popups(book.api(k));
  });

  // camera + controls
  const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 120);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.rotateSpeed = 0.55; controls.zoomSpeed = 0.7;
  controls.minPolarAngle = 0.14 * Math.PI; controls.maxPolarAngle = 0.455 * Math.PI;
  controls.minAzimuthAngle = -1.15; controls.maxAzimuthAngle = 1.15;
  let touched = false;
  controls.addEventListener('start', () => { touched = true; });
  const fitDistance = () => {
    const v = (camera.fov * Math.PI) / 180, a = camera.aspect;
    const h = 2 * Math.atan(Math.tan(v / 2) * a);
    return Math.max(7.9 / (2 * Math.tan(h / 2)), 5.5 / (2 * Math.tan(v / 2)), 8);
  };
  const place = () => {
    const d = fitDistance(), el = 0.69;
    controls.target.set(pageW / 2, 0.5, 0);
    camera.position.set(pageW / 2, 0.5 + d * Math.sin(el), d * Math.cos(el));
    controls.minDistance = d * 0.55; controls.maxDistance = d * 1.7;
    controls.update();
  };
  place();

  // ui
  const dots = document.getElementById('dots');
  const prevBtn = document.getElementById('prev'), nextBtn = document.getElementById('next');
  const dotEls = LABELS.map((label, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', `Go to ${label}`);
    b.addEventListener('click', () => book.goTo(i - 1));
    dots.appendChild(b);
    return b;
  });
  const syncUi = () => {
    dotEls.forEach((b, i) => b.setAttribute('aria-selected', String(i - 1 === book.goal)));
    prevBtn.disabled = book.goal <= -1;
    nextBtn.disabled = book.goal >= book.leaves.length - 1;
  };
  prevBtn.addEventListener('click', () => book.prev());
  nextBtn.addEventListener('click', () => book.next());
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { book.next(); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { book.prev(); e.preventDefault(); }
    else if (e.key === 'Home') book.goTo(-1);
    else if (e.key === 'End') book.goTo(book.leaves.length - 1);
  });

  // click a page to turn it
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const pick = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(book.pickables, false)[0];
    return hit ? hit.object.userData.leaf : null;
  };
  let down = null;
  // event timestamps, not handler time: a slow frame between press and release must not read as a long press
  canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: e.timeStamp }; });
  canvas.addEventListener('pointerup', (e) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), held = e.timeStamp - down.t;
    down = null;
    if (moved > 6 || held > 700) return;
    const i = pick(e);
    if (i === null) return;
    if (book.leaves[i].p < 0.5) book.next(); else book.prev();
  });
  canvas.addEventListener('pointermove', (e) => { if (!down) canvas.style.cursor = pick(e) === null ? 'grab' : 'pointer'; });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (!touched) place();
  });

  // open at a spread with ?spread=0..N
  const q = new URLSearchParams(location.search);
  book.goTo(q.has('spread') ? Number(q.get('spread')) : -1, true);

  let last = performance.now(), frames = 0, paused = false;
  const frame = (dt, render = true) => {
    book.update(dt);
    const p0 = book.leaves[0].p, pN = book.leaves[book.leaves.length - 1].p;
    const k = 1 - Math.exp(-dt * 6);
    // slide the orbit target (and the camera with it) so the book stays centred
    const dx = ((pageW / 2) * (1 - p0) - (pageW / 2) * pN - controls.target.x) * k;
    controls.target.x += dx;
    camera.position.x += dx;
    camera.zoom += (1 + 0.3 * (1 - p0) + 0.3 * pN - camera.zoom) * k;
    camera.updateProjectionMatrix();
    controls.update();
    if (render) renderer.render(scene, camera);
    syncUi();
  };
  const tick = (now) => {
    if (paused) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    frame(dt);
    if (++frames === 2) { loading.classList.add('done'); window.__book.ready = true; }
    requestAnimationFrame(tick);
  };
  // debug handle: pause the loop and step frames by hand (used for screenshots)
  window.__book = {
    book, camera, controls, renderer, scene, ready: false,
    pause(v = true) { paused = v; if (!v) { last = performance.now(); requestAnimationFrame(tick); } },
    frame,
  };
  requestAnimationFrame(tick);
}

start().catch((err) => { console.error(err); fail('Something went wrong while building the book.'); });
