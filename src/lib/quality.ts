export type QualityTier = 'lite' | 'low' | 'medium' | 'high';
export type QualityPreference = 'auto' | QualityTier;

export interface QualitySpec {
  tier: QualityTier;
  dpr: [number, number];
  particleCount: number;
  postprocessing: 'none' | 'basic' | 'full';
  reflections: 'gradient' | 'half' | 'full';
  shadowMapSize: 0 | 1024 | 2048;
  glassMode: 'fresnel' | 'transmission';
}

export const QUALITY_SPECS: Record<QualityTier, QualitySpec> = {
  lite: {
    tier: 'lite',
    dpr: [1, 1],
    particleCount: 0,
    postprocessing: 'none',
    reflections: 'gradient',
    shadowMapSize: 0,
    glassMode: 'fresnel',
  },
  low: {
    tier: 'low',
    dpr: [1, 1],
    particleCount: 90,
    postprocessing: 'none',
    reflections: 'gradient',
    shadowMapSize: 0,
    glassMode: 'fresnel',
  },
  medium: {
    tier: 'medium',
    dpr: [1, 1.25],
    particleCount: 180,
    postprocessing: 'none',
    reflections: 'gradient',
    shadowMapSize: 0,
    glassMode: 'fresnel',
  },
  high: {
    tier: 'high',
    dpr: [1, 1.5],
    particleCount: 320,
    postprocessing: 'none',
    reflections: 'gradient',
    shadowMapSize: 0,
    glassMode: 'fresnel',
  },
};

export const QUALITY_STORAGE_KEY = 'gk-system-quality';

export function detectWebGL2Support(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function prefersSaveData(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  return Boolean(nav.connection?.saveData);
}

export function tierFromGpuResult(gpuTier: number, isMobile: boolean): QualityTier {
  if (gpuTier <= 0) return 'lite';
  if (gpuTier === 1) return 'low';
  if (gpuTier === 2) return isMobile ? 'low' : 'medium';
  return isMobile ? 'medium' : 'high';
}

export function stepTierDown(tier: QualityTier): QualityTier {
  if (tier === 'high') return 'medium';
  if (tier === 'medium') return 'low';
  // Never auto-downgrade past 'low' into 'lite' so the 3D animations never vanish unexpectedly.
  return tier;
}

export function stepTierUp(tier: QualityTier, maxTier: QualityTier = 'high'): QualityTier {
  const order: QualityTier[] = ['lite', 'low', 'medium', 'high'];
  const currentIdx = order.indexOf(tier);
  const maxIdx = order.indexOf(maxTier);
  if (currentIdx < 0 || currentIdx >= maxIdx) return tier;
  return order[currentIdx + 1] ?? tier;
}

export interface GovernorDecision {
  nextTier: QualityTier;
  changed: boolean;
  reason: 'none' | 'downgrade' | 'upgrade';
}

/**
 * Pure frame-time governor logic (tested in unit tests).
 * - Downgrades if average frame time > 20ms for >= 2s.
 * - Upgrades if average frame time < 13.5ms for >= 6s and cooldown >= 10s.
 */
export function evaluateFrameGovernor(params: {
  currentTier: QualityTier;
  maxAutoTier: QualityTier;
  avgFrameMs: number;
  overBudgetMs: number;
  underBudgetMs: number;
  msSinceLastChange: number;
}): GovernorDecision {
  const {
    currentTier,
    maxAutoTier,
    avgFrameMs,
    overBudgetMs,
    underBudgetMs,
    msSinceLastChange,
  } = params;

  if (currentTier === 'lite' || currentTier === 'low') {
    return { nextTier: currentTier, changed: false, reason: 'none' };
  }

  // Only downgrade from high/medium if genuinely sluggish (< ~26 FPS for >= 3.5s).
  if (avgFrameMs > 38 && overBudgetMs >= 3500) {
    const next = stepTierDown(currentTier);
    if (next !== currentTier) {
      return { nextTier: next, changed: true, reason: 'downgrade' };
    }
  }

  if (
    avgFrameMs < 13.5 &&
    underBudgetMs >= 6000 &&
    msSinceLastChange >= 10000
  ) {
    const next = stepTierUp(currentTier, maxAutoTier);
    if (next !== currentTier) {
      return { nextTier: next, changed: true, reason: 'upgrade' };
    }
  }

  return { nextTier: currentTier, changed: false, reason: 'none' };
}

export function loadSavedQualityPreference(): QualityPreference {
  if (typeof window === 'undefined') return 'auto';
  try {
    const saved = window.localStorage.getItem(QUALITY_STORAGE_KEY);
    if (
      saved === 'auto' ||
      saved === 'lite' ||
      saved === 'low' ||
      saved === 'medium' ||
      saved === 'high'
    ) {
      return saved;
    }
  } catch {
    // Ignore storage errors in restricted environments.
  }
  return 'auto';
}

export function saveQualityPreference(pref: QualityPreference): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(QUALITY_STORAGE_KEY, pref);
  } catch {
    // Ignore storage errors.
  }
}
