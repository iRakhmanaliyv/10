import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { QualityTier } from './perf.ts';

export type SphereObjectTopic = 'book' | 'letters' | 'numbers' | 'pencils' | 'puzzle' | 'stars';

export interface SphereObjectMeta {
  id: SphereObjectTopic;
  route: 'alphabet' | 'math' | 'projects';
  accent: string;
}

export interface MagicalLearningWorldOptions {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  isDay: boolean;
  isSoftwareGl: boolean;
  reducedMotion: boolean;
  qualityTier?: QualityTier;
  initialQuality?: QualityTier;
}

export interface MagicalLearningWorldController {
  root: THREE.Group;
  sphereGroup: THREE.Group;
  hitMeshes: THREE.Object3D[];
  setRadius: (radiusWorld: number) => void;
  setTheme: (isDay: boolean) => void;
  setQuality: (tier: QualityTier) => void;
  update: (dt: number, elapsed: number, hoveredTopic: SphereObjectTopic | null, isIdle?: boolean) => void;
  getTopicFromObject: (obj: THREE.Object3D | null) => SphereObjectMeta | null;
  getStats: () => { calls: number; triangles: number; geometries: number; textures: number };
  dispose: () => void;
}

interface FloatingItemState {
  group: THREE.Group;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  baseScale: number;
  bobAmp: number;
  bobSpeed: number;
  bobPhase: number;
  rotSpeedY: number;
  rotSpeedZ: number;
  topic: SphereObjectTopic;
  hoverAmount: number;
}

const TOPIC_META: Record<SphereObjectTopic, SphereObjectMeta> = {
  book: { id: 'book', route: 'projects', accent: '#6d5ce7' },
  letters: { id: 'letters', route: 'alphabet', accent: '#2563eb' },
  numbers: { id: 'numbers', route: 'math', accent: '#059669' },
  pencils: { id: 'pencils', route: 'projects', accent: '#7c3aed' },
  puzzle: { id: 'puzzle', route: 'math', accent: '#10b981' },
  stars: { id: 'stars', route: 'projects', accent: '#34d399' }
};

// Cached studio PMREM environment per WebGLRenderer so it is only generated once
const ENV_CACHE = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();

function getSharedEnvTexture(renderer: THREE.WebGLRenderer): THREE.Texture {
  const cached = ENV_CACHE.get(renderer);
  if (cached) return cached;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const target = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  envScene.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    if (m.material) {
      if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
      else m.material.dispose();
    }
  });
  ENV_CACHE.set(renderer, target.texture);
  return target.texture;
}

function tagTopic(obj: THREE.Object3D, topic: SphereObjectTopic): void {
  obj.userData.eduTopic = topic;
  obj.traverse((child) => {
    child.userData.eduTopic = topic;
  });
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const rad = Math.min(r, hw * 0.45, hh * 0.45);
  shape.moveTo(-hw + rad, -hh);
  shape.lineTo(hw - rad, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  shape.lineTo(hw, hh - rad);
  shape.quadraticCurveTo(hw, hh, hw - rad, hh);
  shape.lineTo(-hw + rad, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - rad);
  shape.lineTo(-hw, -hh + rad);
  shape.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  return shape;
}

function createStarShape(outerR: number, innerR: number, points = 5): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = -Math.PI / 2 + (i * Math.PI) / points;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createPuzzleShape(size = 0.24): THREE.Shape {
  const s = new THREE.Shape();
  const h = size / 2;
  const tab = size * 0.22;
  s.moveTo(-h, -h);
  s.lineTo(-tab * 0.55, -h);
  s.bezierCurveTo(-tab * 0.9, -h - tab * 1.15, tab * 0.9, -h - tab * 1.15, tab * 0.55, -h);
  s.lineTo(h, -h);
  s.lineTo(h, -tab * 0.55);
  s.bezierCurveTo(h + tab * 1.15, -tab * 0.9, h + tab * 1.15, tab * 0.9, h, tab * 0.55);
  s.lineTo(h, h);
  s.lineTo(-h, h);
  s.lineTo(-h, tab * 0.55);
  s.bezierCurveTo(-h + tab * 0.9, tab * 0.8, -h + tab * 0.9, -tab * 0.8, -h, -tab * 0.55);
  s.closePath();
  return s;
}

// Combined 512x320 open-book spread (left page U [0..0.5], right page U [0.5..1])
function makeBookSpreadTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d')!;

  const drawPage = (offsetX: number, side: 'left' | 'right') => {
    const pw = 256;
    const g = ctx.createLinearGradient(side === 'left' ? offsetX + pw : offsetX, 0, side === 'left' ? offsetX : offsetX + pw, 0);
    g.addColorStop(0, '#eef2ff');
    g.addColorStop(0.14, '#ffffff');
    g.addColorStop(0.88, '#ffffff');
    g.addColorStop(1, '#f1eeff');
    ctx.fillStyle = g;
    ctx.fillRect(offsetX, 0, pw, 320);

    ctx.strokeStyle = 'rgba(109, 92, 231, 0.14)';
    ctx.lineWidth = 1.2;
    for (let y = 60; y <= 274; y += 22) {
      ctx.beginPath();
      ctx.moveTo(offsetX + 22, y);
      ctx.lineTo(offsetX + pw - 22, y);
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const cx = offsetX + pw / 2;

    if (side === 'left') {
      ctx.fillStyle = '#6d5ce7';
      ctx.font = '700 56px "Fredoka", "Nunito", sans-serif';
      ctx.fillText('A a', cx, 88);

      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(cx - 8, 162, 18, 0, Math.PI * 2);
      ctx.arc(cx + 8, 162, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx, 146);
      ctx.quadraticCurveTo(cx + 5, 134, cx + 11, 132);
      ctx.stroke();

      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.ellipse(cx + 11, 138, 9, 4, -0.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1e1b4b';
      ctx.font = '700 17px "Nunito", sans-serif';
      ctx.fillText('Anor · Olma', cx, 212);
      ctx.fillStyle = '#525878';
      ctx.font = '700 12px "Nunito", sans-serif';
      ctx.fillText('Ç · Ğ · Ö · Ş · ʼ', cx, 244);
    } else {
      ctx.fillStyle = '#2563eb';
      ctx.font = '700 42px "Fredoka", "Nunito", sans-serif';
      ctx.fillText('1 + 2 = 3', cx, 92);

      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(cx - 42, 162, 15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#6d5ce7';
      ctx.beginPath();
      ctx.moveTo(cx, 144);
      ctx.lineTo(cx + 17, 176);
      ctx.lineTo(cx - 17, 176);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#2563eb';
      ctx.fillRect(cx + 30, 147, 28, 28);

      ctx.fillStyle = '#1e1b4b';
      ctx.font = '700 16px "Nunito", sans-serif';
      ctx.fillText('O‘yna. O‘rgan.', cx, 216);
      ctx.fillStyle = '#525878';
      ctx.font = '700 12px "Nunito", sans-serif';
      ctx.fillText('28 harf · 42 o‘yin', cx, 246);
    }
  };

  drawPage(0, 'left');
  drawPage(256, 'right');

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAniso);
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

interface AtlasCellDef {
  glyph: string;
  bg: string;
  fg: string;
  border: string;
}

// Single 512x512 (3x3) shared atlas for all 5 letters + 4 number cubes (replaces 9 textures & 9 materials)
function makeTileAtlasTexture(cells: AtlasCellDef[], maxAniso: number): THREE.CanvasTexture {
  const size = 512;
  const cols = 3;
  const cellPx = Math.floor(size / cols);
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  cells.slice(0, 9).forEach((cell, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const ox = col * cellPx;
    const oy = row * cellPx;

    ctx.fillStyle = cell.bg;
    ctx.fillRect(ox, oy, cellPx, cellPx);

    ctx.strokeStyle = cell.border;
    ctx.lineWidth = 6;
    ctx.strokeRect(ox + 9, oy + 9, cellPx - 18, cellPx - 18);

    ctx.fillStyle = cell.fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 94px "Fredoka", "Nunito", sans-serif';
    ctx.fillText(cell.glyph, ox + cellPx / 2, oy + cellPx / 2 + 4);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAniso);
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

function applyAtlasCellUvs(geo: THREE.BufferGeometry, cellIdx: number, cols = 3): THREE.BufferGeometry {
  const uv = geo.attributes.uv;
  const col = cellIdx % cols;
  const row = Math.floor(cellIdx / cols);
  const step = 1 / cols;
  const pad = 0.008;
  const u0 = col * step + pad;
  const v0 = 1 - (row + 1) * step + pad;
  const span = step - pad * 2;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, u0 + uv.getX(i) * span, v0 + uv.getY(i) * span);
  }
  uv.needsUpdate = true;
  return geo;
}

function makeRulerTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, '#eff6ff');
  g.addColorStop(1, '#dbeafe');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 64);

  ctx.strokeStyle = '#1e1b4b';
  ctx.fillStyle = '#1e1b4b';
  ctx.lineWidth = 1.6;
  for (let i = 0; i <= 20; i++) {
    const x = 12 + i * 11.5;
    const major = i % 4 === 0;
    const h = major ? 22 : i % 2 === 0 ? 14 : 9;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
    if (major) {
      ctx.font = '700 13px "Nunito", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(i / 4 + 1), x, 38);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAniso);
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

function makeSoftAuraTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
  g.addColorStop(0.28, 'rgba(109, 92, 231, 0.30)');
  g.addColorStop(0.62, 'rgba(52, 211, 153, 0.16)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildCurvedPageGeometry(side: 'left' | 'right', width: number, height: number): THREE.PlaneGeometry {
  // Low-poly 12x4 curved page preserves smooth arch at 72% fewer triangles
  const geo = new THREE.PlaneGeometry(width, height, 12, 4);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const dir = side === 'right' ? 1 : -1;
  const uStart = side === 'left' ? 0.004 : 0.504;
  const uSpan = 0.492;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const t = side === 'right' ? (x + width / 2) / width : (width / 2 - x) / width;
    const arch = Math.sin(t * Math.PI) * 0.095 - t * 0.025;
    pos.setZ(i, arch);
    pos.setX(i, x + dir * (width / 2 + 0.014));
    uv.setX(i, uStart + uv.getX(i) * uSpan);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export function createMagicalLearningWorld(opts: MagicalLearningWorldOptions): MagicalLearningWorldController {
  const { renderer, scene, isSoftwareGl, reducedMotion } = opts;
  let dayMode = opts.isDay;
  let qualityTier: QualityTier = opts.qualityTier || opts.initialQuality || (isSoftwareGl ? 'low' : 'high');

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = dayMode ? 1.08 : 1.02;

  // Cached studio environment reflection (generated once per renderer)
  scene.environment = getSharedEnvTexture(renderer);

  const hemiLight = new THREE.HemisphereLight(
    dayMode ? 0xf8fafc : 0xc7d2fe,
    dayMode ? 0xeef2ff : 0x2e1f4d,
    dayMode ? 1.05 : 0.88
  );
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, dayMode ? 1.55 : 1.65);
  keyLight.position.set(4.5, 6.2, 5.8);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x60a5fa, dayMode ? 0.65 : 1.05);
  rimLight.position.set(-5.2, 2.8, -4.2);
  scene.add(rimLight);

  const warmGlowLight = new THREE.PointLight(0x34d399, dayMode ? 0.45 : 0.9, 10, 2);
  warmGlowLight.position.set(0, 0.3, 1.4);
  scene.add(warmGlowLight);

  const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  const root = new THREE.Group();
  const sphereGroup = new THREE.Group();
  root.add(sphereGroup);
  scene.add(root);

  const hitMeshes: THREE.Object3D[] = [];
  const floatingItems: FloatingItemState[] = [];

  // ── 1. Soft Baked Radial Aura ───────────────────────────────────────────
  const auraTex = track(makeSoftAuraTexture());
  const auraMat = track(
    new THREE.MeshBasicMaterial({
      map: auraTex,
      transparent: true,
      opacity: dayMode ? 0.34 : 0.48,
      depthWrite: false
    })
  );
  const auraGeo = track(new THREE.PlaneGeometry(2.55, 2.55));
  const auraMesh = new THREE.Mesh(auraGeo, auraMat);
  auraMesh.position.set(0, 0, -0.45);
  auraMesh.renderOrder = -2;
  sphereGroup.add(auraMesh);

  // ── 2. Focal Open 3D Book (Low-Poly, Shared Materials) ──────────────────
  const bookGroup = new THREE.Group();
  bookGroup.position.set(0, -0.18, 0.02);
  bookGroup.rotation.set(0.38, -0.18, -0.06);

  const coverMat = track(
    new THREE.MeshStandardMaterial({
      color: dayMode ? 0x6d5ce7 : 0x7c3aed,
      roughness: 0.46,
      metalness: 0.08
    })
  );
  const spineGoldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      roughness: 0.3,
      metalness: 0.48
    })
  );
  const paperBlockMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.84,
      metalness: 0.0
    })
  );

  const boardGeo = track(new THREE.BoxGeometry(0.56, 0.72, 0.028));
  const leftBoard = new THREE.Mesh(boardGeo, coverMat);
  leftBoard.position.set(-0.285, 0, -0.045);
  leftBoard.rotation.y = 0.24;

  const rightBoard = new THREE.Mesh(boardGeo, coverMat);
  rightBoard.position.set(0.285, 0, -0.045);
  rightBoard.rotation.y = -0.24;

  const spineGeo = track(new THREE.CylinderGeometry(0.036, 0.036, 0.725, 10, 1, false, 0, Math.PI));
  const spineMesh = new THREE.Mesh(spineGeo, coverMat);
  spineMesh.rotation.y = Math.PI;
  spineMesh.position.set(0, 0, -0.082);

  const spineBandGeo = track(new THREE.BoxGeometry(0.085, 0.04, 0.035));
  const spineBandTop = new THREE.Mesh(spineBandGeo, spineGoldMat);
  spineBandTop.position.set(0, 0.25, -0.068);
  const spineBandBot = new THREE.Mesh(spineBandGeo, spineGoldMat);
  spineBandBot.position.set(0, -0.25, -0.068);

  const pageStackGeo = track(new THREE.BoxGeometry(0.51, 0.67, 0.052));
  const leftStack = new THREE.Mesh(pageStackGeo, paperBlockMat);
  leftStack.position.set(-0.265, 0, -0.01);
  leftStack.rotation.y = 0.21;

  const rightStack = new THREE.Mesh(pageStackGeo, paperBlockMat);
  rightStack.position.set(0.265, 0, -0.01);
  rightStack.rotation.y = -0.21;

  // One shared texture + one shared material for both sculpted curved pages
  const bookSpreadTex = track(makeBookSpreadTexture(maxAniso));
  const bookPageMat = track(
    new THREE.MeshStandardMaterial({
      map: bookSpreadTex,
      roughness: 0.82,
      metalness: 0.02,
      side: THREE.DoubleSide
    })
  );
  const leftPageGeo = track(buildCurvedPageGeometry('left', 0.51, 0.66));
  const rightPageGeo = track(buildCurvedPageGeometry('right', 0.51, 0.66));

  const leftPageMesh = new THREE.Mesh(leftPageGeo, bookPageMat);
  leftPageMesh.position.set(0, 0, 0.02);
  leftPageMesh.rotation.y = 0.16;

  const rightPageMesh = new THREE.Mesh(rightPageGeo, bookPageMat);
  rightPageMesh.position.set(0, 0, 0.02);
  rightPageMesh.rotation.y = -0.16;

  const ribbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.05, 0.03),
    new THREE.Vector3(0.02, -0.18, 0.065),
    new THREE.Vector3(-0.025, -0.41, 0.095),
    new THREE.Vector3(0.015, -0.52, 0.06)
  ]);
  const ribbonGeo = track(new THREE.TubeGeometry(ribbonCurve, 12, 0.015, 6, false));
  const ribbonMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.42,
      metalness: 0.08
    })
  );
  const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);

  bookGroup.add(
    leftBoard,
    rightBoard,
    spineMesh,
    spineBandTop,
    spineBandBot,
    leftStack,
    rightStack,
    leftPageMesh,
    rightPageMesh,
    ribbonMesh
  );
  tagTopic(bookGroup, 'book');
  sphereGroup.add(bookGroup);
  hitMeshes.push(bookGroup);

  // ── 3 & 4. Shared Texture Atlas + Cached Material for Letters & Cubes ───
  const letterDefs: Array<{ char: string; pos: [number, number, number]; rot: [number, number, number]; bg: string; fg: string; border: string }> = [
    { char: 'A', pos: [-0.46, 0.34, 0.24], rot: [0.1, 0.28, -0.14], bg: '#f1eeff', fg: '#6d5ce7', border: '#a78bfa' },
    { char: 'B', pos: [-0.20, 0.56, 0.14], rot: [-0.08, -0.22, 0.11], bg: '#eff6ff', fg: '#2563eb', border: '#60a5fa' },
    { char: 'Ç', pos: [0.06, 0.68, 0.26], rot: [0.12, 0.15, -0.06], bg: '#ecfdf5', fg: '#059669', border: '#34d399' },
    { char: 'Ö', pos: [-0.56, -0.06, 0.34], rot: [0.15, 0.35, 0.18], bg: '#ffffff', fg: '#7c3aed', border: '#6d5ce7' },
    { char: 'Ş', pos: [-0.30, 0.24, -0.34], rot: [-0.14, -0.3, -0.12], bg: '#f0fdf4', fg: '#16a34a', border: '#10b981' }
  ];

  const numberDefs: Array<{ digit: string; pos: [number, number, number]; rot: [number, number, number]; bg: string; fg: string; border: string }> = [
    { digit: '1', pos: [0.46, 0.36, 0.22], rot: [0.22, -0.4, 0.14], bg: '#eff6ff', fg: '#2563eb', border: '#60a5fa' },
    { digit: '2', pos: [0.26, 0.56, -0.18], rot: [-0.25, 0.38, -0.1], bg: '#ecfdf5', fg: '#059669', border: '#34d399' },
    { digit: '3', pos: [0.58, -0.04, 0.30], rot: [0.16, -0.5, -0.18], bg: '#f1eeff', fg: '#6d5ce7', border: '#a78bfa' },
    { digit: '7', pos: [0.32, 0.22, -0.44], rot: [-0.2, 0.35, 0.2], bg: '#ffffff', fg: '#10b981', border: '#059669' }
  ];

  const atlasCells: AtlasCellDef[] = [
    ...letterDefs.map((d) => ({ glyph: d.char, bg: d.bg, fg: d.fg, border: d.border })),
    ...numberDefs.map((d) => ({ glyph: d.digit, bg: d.bg, fg: d.fg, border: d.border }))
  ];
  const tileAtlasTex = track(makeTileAtlasTexture(atlasCells, maxAniso));
  const sharedTileMat = track(
    new THREE.MeshStandardMaterial({
      map: tileAtlasTex,
      roughness: 0.42,
      metalness: 0.04
    })
  );

  const letterShape = track(
    new THREE.ExtrudeGeometry(createRoundedRectShape(0.19, 0.19, 0.035), {
      depth: 0.042,
      curveSegments: 4,
      bevelEnabled: true,
      bevelThickness: 0.011,
      bevelSize: 0.009,
      bevelSegments: 1
    })
  );
  letterShape.center();

  const plaqueSideMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.48,
      metalness: 0.05
    })
  );

  letterDefs.forEach((def, idx) => {
    const g = new THREE.Group();
    const baseMesh = new THREE.Mesh(letterShape, plaqueSideMat);
    const faceGeo = track(applyAtlasCellUvs(new THREE.PlaneGeometry(0.168, 0.168), idx));
    const frontFace = new THREE.Mesh(faceGeo, sharedTileMat);
    frontFace.position.z = 0.034;
    const backFace = new THREE.Mesh(faceGeo, sharedTileMat);
    backFace.position.z = -0.034;
    backFace.rotation.y = Math.PI;
    g.add(baseMesh, frontFace, backFace);

    g.position.set(...def.pos);
    g.rotation.set(...def.rot);
    tagTopic(g, 'letters');
    sphereGroup.add(g);
    hitMeshes.push(g);
    floatingItems.push({
      group: g,
      basePos: g.position.clone(),
      baseRot: g.rotation.clone(),
      baseScale: 1,
      bobAmp: 0.038,
      bobSpeed: 1.25 + idx * 0.12,
      bobPhase: idx * 1.15,
      rotSpeedY: 0.22 * (idx % 2 === 0 ? 1 : -1),
      rotSpeedZ: 0.08,
      topic: 'letters',
      hoverAmount: 0
    });
  });

  numberDefs.forEach((def, idx) => {
    const g = new THREE.Group();
    const cubeGeo = track(applyAtlasCellUvs(new THREE.BoxGeometry(0.175, 0.175, 0.175), 5 + idx));
    const block = new THREE.Mesh(cubeGeo, sharedTileMat);
    g.add(block);

    g.position.set(...def.pos);
    g.rotation.set(...def.rot);
    tagTopic(g, 'numbers');
    sphereGroup.add(g);
    hitMeshes.push(g);
    floatingItems.push({
      group: g,
      basePos: g.position.clone(),
      baseRot: g.rotation.clone(),
      baseScale: 1,
      bobAmp: 0.036,
      bobSpeed: 1.1 + idx * 0.14,
      bobPhase: 0.8 + idx * 1.3,
      rotSpeedY: 0.18 * (idx % 2 === 0 ? -1 : 1),
      rotSpeedZ: 0.06,
      topic: 'numbers',
      hoverAmount: 0
    });
  });

  // ── 5. Composite 3D Colored Pencils (Low-Poly, Cached Materials) ────────
  const barrelGeo = track(new THREE.CylinderGeometry(0.032, 0.032, 0.46, 6));
  const ferruleGeo = track(new THREE.CylinderGeometry(0.034, 0.034, 0.06, 10));
  const eraserGeo = track(new THREE.CylinderGeometry(0.031, 0.032, 0.055, 10));
  const woodConeGeo = track(new THREE.ConeGeometry(0.032, 0.095, 6));
  const leadTipGeo = track(new THREE.ConeGeometry(0.013, 0.04, 6));

  const ferruleMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.86, roughness: 0.24 }));
  const eraserMat = track(new THREE.MeshStandardMaterial({ color: 0xa78bfa, roughness: 0.72, metalness: 0.02 }));
  const woodMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.72, metalness: 0.0 }));

  const pencilMatCache = new Map<number, THREE.MeshStandardMaterial>();
  const getPencilMat = (color: number) => {
    const existing = pencilMatCache.get(color);
    if (existing) return existing;
    const mat = track(new THREE.MeshStandardMaterial({ color, roughness: 0.36, metalness: 0.06 }));
    pencilMatCache.set(color, mat);
    return mat;
  };

  const pencilDefs: Array<{ color: number; pos: [number, number, number]; rot: [number, number, number] }> = [
    { color: 0x2563eb, pos: [-0.62, 0.18, -0.08], rot: [0.35, 0.2, 0.62] },
    { color: 0x6d5ce7, pos: [0.64, 0.20, -0.10], rot: [-0.28, -0.25, -0.68] },
    { color: 0x10b981, pos: [0.16, -0.56, 0.34], rot: [0.42, 0.12, 1.18] }
  ];

  pencilDefs.forEach((def, idx) => {
    const pGroup = new THREE.Group();
    const paintMat = getPencilMat(def.color);

    const barrel = new THREE.Mesh(barrelGeo, paintMat);
    const ferrule = new THREE.Mesh(ferruleGeo, ferruleMat);
    ferrule.position.y = -0.26;
    const eraser = new THREE.Mesh(eraserGeo, eraserMat);
    eraser.position.y = -0.312;
    const wood = new THREE.Mesh(woodConeGeo, woodMat);
    wood.position.y = 0.277;
    const lead = new THREE.Mesh(leadTipGeo, paintMat);
    lead.position.y = 0.318;

    pGroup.add(barrel, ferrule, eraser, wood, lead);
    pGroup.position.set(...def.pos);
    pGroup.rotation.set(...def.rot);
    tagTopic(pGroup, 'pencils');
    sphereGroup.add(pGroup);
    hitMeshes.push(pGroup);
    floatingItems.push({
      group: pGroup,
      basePos: pGroup.position.clone(),
      baseRot: pGroup.rotation.clone(),
      baseScale: 1,
      bobAmp: 0.032,
      bobSpeed: 1.05 + idx * 0.15,
      bobPhase: 2.1 + idx * 0.9,
      rotSpeedY: 0.12,
      rotSpeedZ: 0.05,
      topic: 'pencils',
      hoverAmount: 0
    });
  });

  // ── 6. Geometric Solids, Ruler & Puzzle Piece ───────────────────────────
  const puzzleGeo = track(
    new THREE.ExtrudeGeometry(createPuzzleShape(0.24), {
      depth: 0.048,
      curveSegments: 5,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.009,
      bevelSegments: 1
    })
  );
  puzzleGeo.center();
  const puzzleMat = track(new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.38, metalness: 0.06 }));
  const puzzleGroup = new THREE.Group();
  puzzleGroup.add(new THREE.Mesh(puzzleGeo, puzzleMat));
  puzzleGroup.position.set(-0.42, -0.48, 0.22);
  puzzleGroup.rotation.set(0.35, 0.45, -0.24);
  tagTopic(puzzleGroup, 'puzzle');
  sphereGroup.add(puzzleGroup);
  hitMeshes.push(puzzleGroup);
  floatingItems.push({
    group: puzzleGroup,
    basePos: puzzleGroup.position.clone(),
    baseRot: puzzleGroup.rotation.clone(),
    baseScale: 1,
    bobAmp: 0.035,
    bobSpeed: 1.18,
    bobPhase: 1.7,
    rotSpeedY: -0.22,
    rotSpeedZ: 0.08,
    topic: 'puzzle',
    hoverAmount: 0
  });

  const pyramidGroup = new THREE.Group();
  const pyramidGeo = track(new THREE.ConeGeometry(0.12, 0.2, 4));
  const pyramidMat = track(new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.42, metalness: 0.08 }));
  pyramidGroup.add(new THREE.Mesh(pyramidGeo, pyramidMat));
  pyramidGroup.position.set(0.45, -0.45, -0.22);
  pyramidGroup.rotation.set(0.25, 0.4, 0.28);
  tagTopic(pyramidGroup, 'puzzle');
  sphereGroup.add(pyramidGroup);
  hitMeshes.push(pyramidGroup);
  floatingItems.push({
    group: pyramidGroup,
    basePos: pyramidGroup.position.clone(),
    baseRot: pyramidGroup.rotation.clone(),
    baseScale: 1,
    bobAmp: 0.03,
    bobSpeed: 1.32,
    bobPhase: 3.1,
    rotSpeedY: 0.28,
    rotSpeedZ: 0.05,
    topic: 'puzzle',
    hoverAmount: 0
  });

  const rulerTex = track(makeRulerTexture(maxAniso));
  const rulerGeo = track(new THREE.BoxGeometry(0.56, 0.11, 0.022));
  const rulerMat = track(new THREE.MeshStandardMaterial({ map: rulerTex, roughness: 0.56, metalness: 0.04 }));
  const rulerGroup = new THREE.Group();
  rulerGroup.add(new THREE.Mesh(rulerGeo, rulerMat));
  rulerGroup.position.set(-0.08, -0.58, -0.30);
  rulerGroup.rotation.set(0.44, -0.24, 0.22);
  tagTopic(rulerGroup, 'puzzle');
  sphereGroup.add(rulerGroup);
  hitMeshes.push(rulerGroup);
  floatingItems.push({
    group: rulerGroup,
    basePos: rulerGroup.position.clone(),
    baseRot: rulerGroup.rotation.clone(),
    baseScale: 1,
    bobAmp: 0.026,
    bobSpeed: 0.96,
    bobPhase: 4.0,
    rotSpeedY: 0.14,
    rotSpeedZ: -0.04,
    topic: 'puzzle',
    hoverAmount: 0
  });

  // ── 7. Instanced Gold Stars (4 stars -> 1 draw call) ────────────────────
  const starGeo = track(
    new THREE.ExtrudeGeometry(createStarShape(0.085, 0.04, 5), {
      depth: 0.022,
      curveSegments: 3,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 1
    })
  );
  starGeo.center();
  const starMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: dayMode ? 0.16 : 0.30,
      roughness: 0.26,
      metalness: 0.45
    })
  );

  const starCoords: Array<[number, number, number, number]> = [
    [-0.12, 0.44, 0.42, 0.95],
    [0.24, 0.72, 0.12, 0.72],
    [-0.36, 0.64, -0.18, 0.78],
    [0.02, 0.82, -0.12, 0.66]
  ];
  const starsMesh = new THREE.InstancedMesh(starGeo, starMat, starCoords.length);
  starsMesh.frustumCulled = false;
  tagTopic(starsMesh, 'stars');
  sphereGroup.add(starsMesh);
  hitMeshes.push(starsMesh);

  let starHoverAmount = 0;

  // ── 8. Subtle Rising Sparkle Motes (InstancedMesh, quality-scaled count) ─
  const MAX_SPARKS = 26;
  const sparkGeo = track(new THREE.OctahedronGeometry(0.015, 0));
  const sparkMat = track(
    new THREE.MeshBasicMaterial({
      color: dayMode ? 0x6d5ce7 : 0x60a5fa,
      transparent: true,
      opacity: dayMode ? 0.55 : 0.72
    })
  );
  const sparks = new THREE.InstancedMesh(sparkGeo, sparkMat, MAX_SPARKS);
  sparks.frustumCulled = false;
  const sparkData = Array.from({ length: MAX_SPARKS }, (_, i) => {
    const angle = (i / MAX_SPARKS) * Math.PI * 2 * 2.3;
    const radial = 0.18 + ((i * 37) % 100) / 145;
    return {
      x: Math.cos(angle) * radial,
      z: Math.sin(angle) * radial,
      yBase: -0.35 + (((i * 53) % 100) / 100) * 1.15,
      speed: 0.14 + (i % 5) * 0.04,
      phase: i * 0.7,
      scale: 0.55 + (i % 4) * 0.28
    };
  });
  sphereGroup.add(sparks);

  // ── 9. Fine Orbital Rings (Low-Poly Editorial Guide Lines) ───────────────
  const ringMat1 = track(
    new THREE.MeshBasicMaterial({
      color: dayMode ? 0x6d5ce7 : 0xa78bfa,
      transparent: true,
      opacity: dayMode ? 0.22 : 0.28,
      depthWrite: false
    })
  );
  const ringMat2 = track(
    new THREE.MeshBasicMaterial({
      color: dayMode ? 0x059669 : 0x34d399,
      transparent: true,
      opacity: dayMode ? 0.2 : 0.24,
      depthWrite: false
    })
  );
  const ringGeo1 = track(new THREE.TorusGeometry(1.09, 0.0048, 6, 48));
  const ringGeo2 = track(new THREE.TorusGeometry(1.16, 0.0042, 6, 48));

  const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
  ring1.rotation.set(1.08, 0.34, 0.15);
  const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
  ring2.rotation.set(-0.88, 0.56, -0.32);
  sphereGroup.add(ring1, ring2);

  // ── 10. Single-Pass Organic Translucent Glass Sphere Dome ───────────────
  // Uses cached RoomEnvironment + clearcoat + iridescence/sheen without expensive per-frame transmission FBO
  const glassGeo = track(new THREE.SphereGeometry(1.0, 32, 24));
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: dayMode ? 0xf8fafc : 0xc4b5fd,
      metalness: 0.0,
      roughness: 0.08,
      transmission: 0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      iridescence: 0.46,
      iridescenceIOR: 1.32,
      sheen: 0.42,
      sheenColor: new THREE.Color(dayMode ? 0x60a5fa : 0x34d399),
      transparent: true,
      opacity: dayMode ? 0.24 : 0.28,
      envMapIntensity: dayMode ? 1.15 : 1.35,
      depthWrite: false
    })
  );
  const glassSphere = new THREE.Mesh(glassGeo, glassMat);
  glassSphere.renderOrder = 6;
  sphereGroup.add(glassSphere);

  const rimShellGeo = track(new THREE.SphereGeometry(0.985, 24, 18));
  const rimShellMat = track(
    new THREE.MeshBasicMaterial({
      color: dayMode ? 0x6d5ce7 : 0x60a5fa,
      transparent: true,
      opacity: dayMode ? 0.045 : 0.055,
      side: THREE.BackSide,
      depthWrite: false
    })
  );
  const rimShell = new THREE.Mesh(rimShellGeo, rimShellMat);
  rimShell.renderOrder = 5;
  sphereGroup.add(rimShell);

  // Pre-allocated scratch helpers (zero per-frame GC allocations)
  const _invQ = new THREE.Quaternion();
  const _dummy = new THREE.Object3D();

  // Multi-rate animation intervals (in seconds)
  let floatInterval = 1 / 30;
  let sparkInterval = 1 / 24;
  let lastFloatElapsed = -1;
  let lastSparkElapsed = -1;
  let lastHoverTopic: SphereObjectTopic | null = null;

  function applyQuality(tier: QualityTier) {
    qualityTier = tier;
    if (tier === 'high') {
      sparks.count = 26;
      rimShell.visible = true;
      glassMat.iridescence = 0.46;
      glassMat.sheen = 0.42;
      glassMat.clearcoat = 1.0;
      glassMat.opacity = dayMode ? 0.24 : 0.28;
      floatInterval = 1 / 30;
      sparkInterval = 1 / 24;
    } else if (tier === 'medium') {
      sparks.count = 16;
      rimShell.visible = true;
      glassMat.iridescence = 0.26;
      glassMat.sheen = 0.22;
      glassMat.clearcoat = 0.85;
      glassMat.opacity = dayMode ? 0.22 : 0.26;
      floatInterval = 1 / 24;
      sparkInterval = 1 / 18;
    } else {
      sparks.count = 8;
      rimShell.visible = false;
      glassMat.iridescence = 0;
      glassMat.sheen = 0;
      glassMat.clearcoat = 0.5;
      glassMat.opacity = dayMode ? 0.19 : 0.22;
      floatInterval = 1 / 18;
      sparkInterval = 1 / 14;
    }
    glassMat.needsUpdate = true;
    lastFloatElapsed = -1;
    lastSparkElapsed = -1;
  }

  function updateStarsAndSparks(elapsed: number, hoverLerp: number, hoveredTopic: SphereObjectTopic | null) {
    const starTarget = hoveredTopic === 'stars' ? 1 : 0;
    starHoverAmount += (starTarget - starHoverAmount) * hoverLerp;

    for (let i = 0; i < starCoords.length; i++) {
      const [x, y, z, baseS] = starCoords[i];
      const bob = reducedMotion ? 0 : Math.sin(elapsed * (1.5 + i * 0.2) + i * 1.4) * 0.042;
      const rotY = reducedMotion
        ? 0.4 * i
        : 0.4 * i + Math.sin(elapsed * 0.7 + i * 1.4) * 0.22 + elapsed * (0.48 * (i % 2 === 0 ? 1 : -1)) * 0.45;
      const rotZ = reducedMotion ? 0 : Math.cos(elapsed * 0.6 + i * 1.4) * 0.12;
      _dummy.position.set(
        x * (1 + 0.06 * starHoverAmount),
        y + bob + 0.04 * starHoverAmount,
        z * (1 + 0.06 * starHoverAmount)
      );
      _dummy.rotation.set(0.1 * i, rotY, rotZ);
      _dummy.scale.setScalar(baseS * (1 + 0.14 * starHoverAmount));
      _dummy.updateMatrix();
      starsMesh.setMatrixAt(i, _dummy.matrix);
    }
    starsMesh.instanceMatrix.needsUpdate = true;

    const count = sparks.count;
    for (let i = 0; i < count; i++) {
      const s = sparkData[i];
      const t = reducedMotion ? s.yBase : ((s.yBase + elapsed * s.speed + 0.45) % 1.2) - 0.45;
      const fade = Math.max(0.15, Math.sin(((t + 0.45) / 1.2) * Math.PI));
      _dummy.position.set(
        s.x + (reducedMotion ? 0 : Math.sin(elapsed * 0.9 + s.phase) * 0.04),
        t,
        s.z + (reducedMotion ? 0 : Math.cos(elapsed * 0.8 + s.phase) * 0.04)
      );
      _dummy.rotation.set(elapsed * 0.6 + s.phase, elapsed * 0.9, 0);
      _dummy.scale.setScalar(s.scale * fade);
      _dummy.updateMatrix();
      sparks.setMatrixAt(i, _dummy.matrix);
    }
    sparks.instanceMatrix.needsUpdate = true;
  }

  applyQuality(qualityTier);
  updateStarsAndSparks(0, 1, null);

  return {
    root,
    sphereGroup,
    hitMeshes,
    setRadius(radiusWorld: number) {
      sphereGroup.scale.setScalar(Math.max(0.4, radiusWorld));
    },
    setTheme(isDay: boolean) {
      dayMode = isDay;
      renderer.toneMappingExposure = isDay ? 1.08 : 1.02;
      hemiLight.color.setHex(isDay ? 0xf8fafc : 0xc7d2fe);
      hemiLight.groundColor.setHex(isDay ? 0xeef2ff : 0x2e1f4d);
      hemiLight.intensity = isDay ? 1.05 : 0.88;
      keyLight.intensity = isDay ? 1.55 : 1.65;
      rimLight.intensity = isDay ? 0.65 : 1.05;
      warmGlowLight.intensity = isDay ? 0.45 : 0.9;

      coverMat.color.setHex(isDay ? 0x6d5ce7 : 0x7c3aed);
      starMat.emissiveIntensity = isDay ? 0.16 : 0.30;
      auraMat.opacity = isDay ? 0.34 : 0.48;
      sparkMat.color.setHex(isDay ? 0x6d5ce7 : 0x60a5fa);
      sparkMat.opacity = isDay ? 0.55 : 0.72;
      ringMat1.color.setHex(isDay ? 0x6d5ce7 : 0xa78bfa);
      ringMat1.opacity = isDay ? 0.22 : 0.28;
      ringMat2.color.setHex(isDay ? 0x059669 : 0x34d399);
      ringMat2.opacity = isDay ? 0.2 : 0.24;
      glassMat.color.setHex(isDay ? 0xf8fafc : 0xc4b5fd);
      glassMat.sheenColor.setHex(isDay ? 0x60a5fa : 0x34d399);
      glassMat.opacity = qualityTier === 'low' ? (isDay ? 0.19 : 0.22) : qualityTier === 'medium' ? (isDay ? 0.22 : 0.26) : (isDay ? 0.24 : 0.28);
      glassMat.envMapIntensity = isDay ? 1.15 : 1.35;
      rimShellMat.color.setHex(isDay ? 0x6d5ce7 : 0x60a5fa);
      rimShellMat.opacity = isDay ? 0.045 : 0.055;
    },
    setQuality: applyQuality,
    update(dt: number, elapsed: number, hoveredTopic: SphereObjectTopic | null, isIdle = false) {
      const frameScale = dt * 60;
      const hoverLerp = 1 - Math.pow(1 - 0.14, frameScale);
      const hoverChanged = hoveredTopic !== lastHoverTopic;
      lastHoverTopic = hoveredTopic;

      // Keep radial backdrop aura facing camera
      _invQ.copy(sphereGroup.quaternion).invert();
      auraMesh.quaternion.copy(_invQ);

      if (!reducedMotion) {
        const bx = 1 + Math.sin(elapsed * 0.9) * 0.012;
        const by = 1 + Math.cos(elapsed * 0.72) * 0.014;
        const bz = 1 + Math.sin(elapsed * 0.8 + 1.1) * 0.012;
        glassSphere.scale.set(bx, by, bz);

        const bookHover = hoveredTopic === 'book' ? 1 : 0;
        const bookScale = 1 + 0.06 * bookHover;
        bookGroup.scale.setScalar(bookGroup.scale.x + (bookScale - bookGroup.scale.x) * hoverLerp);
        bookGroup.position.y = -0.18 + Math.sin(elapsed * 1.1) * 0.025;
        bookGroup.rotation.z = -0.06 + Math.sin(elapsed * 0.85) * 0.035;

        ring1.rotation.z += 0.09 * dt;
        ring2.rotation.z -= 0.07 * dt;
      }

      const idleMult = isIdle ? 1.5 : 1.0;
      const shouldUpdateFloats =
        hoverChanged ||
        hoveredTopic !== null ||
        lastFloatElapsed < 0 ||
        elapsed - lastFloatElapsed >= floatInterval * idleMult;

      if (shouldUpdateFloats) {
        const fDt = lastFloatElapsed < 0 ? dt : Math.max(dt, elapsed - lastFloatElapsed);
        const fHoverLerp = 1 - Math.pow(1 - 0.14, fDt * 60);
        lastFloatElapsed = elapsed;

        for (let i = 0; i < floatingItems.length; i++) {
          const item = floatingItems[i];
          const targetHover = hoveredTopic === item.topic ? 1 : 0;
          item.hoverAmount += (targetHover - item.hoverAmount) * fHoverLerp;

          const bob = reducedMotion ? 0 : Math.sin(elapsed * item.bobSpeed + item.bobPhase) * item.bobAmp;
          item.group.position.set(
            item.basePos.x * (1 + 0.06 * item.hoverAmount),
            item.basePos.y + bob + 0.04 * item.hoverAmount,
            item.basePos.z * (1 + 0.06 * item.hoverAmount)
          );
          if (!reducedMotion) {
            item.group.rotation.y =
              item.baseRot.y + Math.sin(elapsed * 0.7 + item.bobPhase) * 0.22 + elapsed * item.rotSpeedY * 0.45;
            item.group.rotation.z = item.baseRot.z + Math.cos(elapsed * 0.6 + item.bobPhase) * item.rotSpeedZ;
          }
          item.group.scale.setScalar(item.baseScale * (1 + 0.14 * item.hoverAmount));
        }
      }

      const shouldUpdateSparks =
        hoverChanged ||
        hoveredTopic === 'stars' ||
        lastSparkElapsed < 0 ||
        elapsed - lastSparkElapsed >= sparkInterval * idleMult;

      if (shouldUpdateSparks) {
        const sDt = lastSparkElapsed < 0 ? dt : Math.max(dt, elapsed - lastSparkElapsed);
        const sHoverLerp = 1 - Math.pow(1 - 0.14, sDt * 60);
        lastSparkElapsed = elapsed;
        updateStarsAndSparks(elapsed, sHoverLerp, hoveredTopic);
      }
    },
    getTopicFromObject(obj: THREE.Object3D | null): SphereObjectMeta | null {
      let curr: THREE.Object3D | null = obj;
      while (curr) {
        const id = curr.userData?.eduTopic as SphereObjectTopic | undefined;
        if (id && TOPIC_META[id]) return TOPIC_META[id];
        curr = curr.parent;
      }
      return null;
    },
    getStats() {
      return {
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures
      };
    },
    dispose() {
      scene.environment = null;
      scene.remove(hemiLight, keyLight, rimLight, warmGlowLight, root);
      disposables.forEach((d) => {
        try {
          d.dispose();
        } catch {}
      });
    }
  };
}
