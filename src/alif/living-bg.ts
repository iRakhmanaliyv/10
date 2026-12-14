// 3D Atmospheric Depth Particles Renderer (Adaptive Quality + Tab Pause + Debounced Resize)

import * as THREE from 'three';
import { createCrystalField } from './crystal-bg.ts';
import { initMotionSensor, getMotionParallax } from './motion-sensor.ts';
import { getTheme, onThemeChange } from './theme.ts';
import { debounce, getInitialQualityTier, getTierDpr, type QualityTier } from './perf.ts';

export type AlifRoute = 'gallery' | 'projects' | 'alphabet' | 'math' | 'about';

let routeOpaque = false;
let notifyRouteChange: (() => void) | null = null;

export function setLivingBgRoute(route: AlifRoute): void {
  const lowEnd = document.body.classList.contains('is-low-end');
  routeOpaque = route === 'projects' || route === 'alphabet' || route === 'math' || route === 'about' || (lowEnd && route === 'gallery');
  if (notifyRouteChange) notifyRouteChange();
}

export function spawnBgPulse(_x: number, _y: number, _color?: string): void {
  // Exported compatibility no-op
}

export function initLivingBackground(): void {
  const canvasEl = document.getElementById('living-bg-canvas') as HTMLCanvasElement | null;
  if (!canvasEl) return;

  initMotionSensor();
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let tier: QualityTier = getInitialQualityTier();

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvasEl,
      alpha: true,
      antialias: tier === 'high',
      powerPreference: tier === 'low' ? 'default' : 'high-performance'
    });
  } catch {
    return;
  }

  renderer.setPixelRatio(getTierDpr(tier));
  renderer.setSize(window.innerWidth, Math.max(1, window.innerHeight), false);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 60);
  camera.position.set(0, 0, 9.5);

  const crystal = createCrystalField({
    renderer,
    scale: 1.1,
    spreadX: 11.5,
    spreadY: 6.8,
    opacity: 0.24,
    theme: getTheme()
  });
  crystal.setQuality(tier);
  crystal.group.position.set(0, 0, -1.2);
  scene.add(crystal.group);

  onThemeChange((theme) => {
    crystal.setTheme(theme);
    if (reduced && !routeOpaque) {
      renderer.render(scene, camera);
    }
  });

  const onResize = debounce(() => {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(getTierDpr(tier));
    renderer.setSize(w, h, false);
    if (reduced && !routeOpaque) renderer.render(scene, camera);
  }, 150);
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('orientationchange', onResize, { passive: true });

  window.addEventListener('alif:quality', (e: Event) => {
    const next = (e as CustomEvent<{ tier?: QualityTier }>).detail?.tier;
    if (!next || next === tier) return;
    tier = next;
    crystal.setQuality(tier);
    renderer.setPixelRatio(getTierDpr(tier));
    renderer.setSize(window.innerWidth, Math.max(1, window.innerHeight), false);
  });

  let rafId = 0;
  let paused = false;
  let lastFrame = 0;
  const start = performance.now();

  const getMinFrameMs = () => (tier === 'low' ? 1000 / 16 : tier === 'medium' ? 1000 / 24 : 1000 / 30);

  function renderLoop(now: number): void {
    rafId = 0;
    if (paused) return;
    const minMs = getMinFrameMs();
    if (lastFrame && now - lastFrame < minMs - 1) {
      rafId = requestAnimationFrame(renderLoop);
      return;
    }
    lastFrame = now;
    const elapsed = (now - start) * 0.001;
    const motion = getMotionParallax();

    camera.position.x = motion.x * 0.7;
    camera.position.y = -motion.y * 0.45;
    camera.lookAt(0, 0, -1.2);

    crystal.update(reduced ? 0 : elapsed, motion.x, motion.y);
    renderer.render(scene, camera);
    if (!reduced && !paused) {
      rafId = requestAnimationFrame(renderLoop);
    }
  }

  function syncPauseState(): void {
    const shouldPause = routeOpaque || document.hidden || document.body.classList.contains('is-game-open');
    if (shouldPause === paused) return;
    paused = shouldPause;
    if (paused) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else if (!reduced && !rafId) {
      rafId = requestAnimationFrame(renderLoop);
    } else if (reduced) {
      renderer.render(scene, camera);
    }
  }

  notifyRouteChange = syncPauseState;
  syncPauseState();
  if (!paused) {
    if (reduced) {
      crystal.update(0, 0, 0);
      renderer.render(scene, camera);
    } else {
      rafId = requestAnimationFrame(renderLoop);
    }
  }
  document.addEventListener('visibilitychange', syncPauseState);
  window.addEventListener('alif:gamemodal', syncPauseState);
  window.addEventListener('pagehide', () => {
    if (rafId) cancelAnimationFrame(rafId);
    crystal.dispose();
    renderer.dispose();
  });
}

export function initLiquidGlassNavbar(): () => void {
  return () => {};
}
