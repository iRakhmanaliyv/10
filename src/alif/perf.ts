export type QualityTier = 'high' | 'medium' | 'low';

type NavWithPerfHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

let cachedSoftwareGl: boolean | null = null;

export function isSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') {
    cachedSoftwareGl = false;
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    cachedSoftwareGl = false;
  }
  return cachedSoftwareGl;
}

export function isLowEndDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = navigator as NavWithPerfHints;
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const small =
    window.matchMedia?.('(max-width: 820px), (max-height: 600px)').matches ??
    Math.min(window.innerWidth, window.innerHeight) <= 768;
  const saveData = nav.connection?.saveData ?? false;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  return (
    reduced ||
    saveData ||
    isSoftwareWebGL() ||
    cores <= 2 ||
    memory <= 2 ||
    (coarse && (small || cores <= 4 || memory <= 4))
  );
}

export function getInitialQualityTier(): QualityTier {
  if (typeof window === 'undefined') return 'medium';
  if (isLowEndDevice()) return 'low';
  const nav = navigator as NavWithPerfHints;
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const dpr = window.devicePixelRatio || 1;
  if (cores <= 4 || memory <= 4 || coarse || (dpr >= 2 && cores <= 6)) {
    return 'medium';
  }
  return 'high';
}

export function getTierDpr(tier: QualityTier): number {
  if (typeof window === 'undefined') return 1;
  const native = window.devicePixelRatio || 1;
  if (tier === 'low') return 1;
  if (tier === 'medium') return Math.min(native, 1.25);
  const maxHigh = window.innerWidth >= 1920 ? 1.35 : 1.5;
  return Math.min(native, maxHigh);
}

export interface AdaptiveQualityMonitor {
  recordFrame: (dtSec: number) => void;
  getTier: () => QualityTier;
  reset: (restoreInitial?: boolean) => void;
  resetWindow: () => void;
}

export function createAdaptiveQualityMonitor(
  initialTier: QualityTier,
  onTierChange: (next: QualityTier, prev: QualityTier, avgFps: number) => void
): AdaptiveQualityMonitor {
  let tier: QualityTier = initialTier;
  let elapsedAcc = 0;
  let frameCount = 0;
  let lowStreak = 0;
  let criticalStreak = 0;
  let highStreak = 0;
  let upgradeCount = 0;
  const WINDOW_SEC = 1.25;

  function applyTier(next: QualityTier, avgFps: number) {
    if (next === tier) return;
    const prev = tier;
    tier = next;
    lowStreak = 0;
    criticalStreak = 0;
    highStreak = 0;
    onTierChange(next, prev, avgFps);
  }

  function resetMonitor(restoreInitial = false) {
    elapsedAcc = 0;
    frameCount = 0;
    lowStreak = 0;
    criticalStreak = 0;
    highStreak = 0;
    if (restoreInitial) {
      upgradeCount = 0;
      if (tier !== initialTier) {
        const prev = tier;
        tier = initialTier;
        onTierChange(tier, prev, 60);
      }
    }
  }

  return {
    recordFrame(dtSec: number) {
      if (dtSec <= 0 || dtSec > 0.25) return;
      elapsedAcc += dtSec;
      frameCount += 1;
      if (elapsedAcc < WINDOW_SEC) return;

      const avgFps = frameCount / elapsedAcc;
      elapsedAcc = 0;
      frameCount = 0;

      if (avgFps < 30) {
        criticalStreak += 1;
        lowStreak += 1;
        highStreak = 0;
        if (criticalStreak >= 2 && tier !== 'low') {
          applyTier('low', avgFps);
        }
        return;
      }

      criticalStreak = 0;
      if (avgFps < 45) {
        lowStreak += 1;
        highStreak = 0;
        if (lowStreak >= 2 && tier === 'high') {
          applyTier('medium', avgFps);
        }
        return;
      }

      lowStreak = 0;
      if (avgFps >= 55 && upgradeCount < 2 && tier !== 'high' && initialTier !== 'low') {
        highStreak += 1;
        if (highStreak >= 5) {
          upgradeCount += 1;
          applyTier(tier === 'low' ? 'medium' : 'high', avgFps);
        }
      } else {
        highStreak = 0;
      }
    },
    getTier() {
      return tier;
    },
    reset: resetMonitor,
    resetWindow() {
      resetMonitor(false);
    }
  };
}

export function debounce<T extends (...args: unknown[]) => void>(fn: T, waitMs: number): () => void {
  let timer = 0;
  return () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => fn(), waitMs);
  };
}
