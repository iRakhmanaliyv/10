// Dual Design System Controller for VESNA KIDS
// Supports 'modern' (default) and 'classic' (original editorial UI preserved intact).

export type DesignSystem = 'modern' | 'classic';

const STORAGE_KEY = 'alif.design';

let currentDesign: DesignSystem = (() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'classic' ? 'classic' : 'modern';
  } catch {
    return 'modern';
  }
})();

const listeners = new Set<(design: DesignSystem) => void>();

function applyDomDesign(design: DesignSystem): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.design = design;
}

applyDomDesign(currentDesign);

export function getDesignSystem(): DesignSystem {
  return currentDesign;
}

export function isModernDesign(): boolean {
  return currentDesign === 'modern';
}

export function setDesignSystem(next: DesignSystem): DesignSystem {
  const normalized: DesignSystem = next === 'classic' ? 'classic' : 'modern';
  if (normalized === currentDesign) {
    applyDomDesign(normalized);
    return currentDesign;
  }
  currentDesign = normalized;
  try {
    localStorage.setItem(STORAGE_KEY, normalized);
  } catch {
    // ignore storage limits
  }
  applyDomDesign(normalized);
  listeners.forEach((cb) => {
    try {
      cb(normalized);
    } catch {
      // ignore listener errors
    }
  });
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('alif:design', { detail: { design: normalized } }));
  }
  return currentDesign;
}

export function toggleDesignSystem(): DesignSystem {
  return setDesignSystem(currentDesign === 'modern' ? 'classic' : 'modern');
}

export function onDesignSystemChange(cb: (design: DesignSystem) => void): () => void {
  listeners.add(cb);
  cb(currentDesign);
  return () => listeners.delete(cb);
}
