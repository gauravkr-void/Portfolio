'use client';

import { useEffect } from 'react';
import {
  detectWebGL2Support,
  loadSavedQualityPreference,
  prefersSaveData,
  saveQualityPreference,
  type QualityPreference,
  type QualityTier,
} from '@/lib/quality';
import { useSystemStore } from '@/lib/store';

/**
 * Instant, zero-network GPU quality heuristic (replaces external CDN fetches
 * that slowed down initial page open).
 */
function detectLocalQualityTier(): QualityTier {
  if (typeof window === 'undefined') return 'medium';
  const isMobile = window.innerWidth < 768;
  if (isMobile) return 'low';

  const cores = navigator.hardwareConcurrency || 4;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const memoryGb = nav.deviceMemory ?? 4;

  if (cores <= 2 || memoryGb <= 2) return 'low';
  if (cores >= 8 && memoryGb >= 8) return 'medium';
  return 'medium';
}

export function useQualityTier() {
  const qualityTier = useSystemStore((s) => s.qualityTier);
  const qualityPreference = useSystemStore((s) => s.qualityPreference);
  const webglSupported = useSystemStore((s) => s.webglSupported);
  const reducedMotion = useSystemStore((s) => s.reducedMotion);
  const setQualityTier = useSystemStore((s) => s.setQualityTier);
  const setQualityPreference = useSystemStore((s) => s.setQualityPreference);
  const setMaxAutoTier = useSystemStore((s) => s.setMaxAutoTier);
  const setWebglSupported = useSystemStore((s) => s.setWebglSupported);

  useEffect(() => {
    const savedPref = loadSavedQualityPreference();
    setQualityPreference(savedPref);

    const hasWebGL2 = detectWebGL2Support();
    setWebglSupported(hasWebGL2);

    if (!hasWebGL2) {
      setMaxAutoTier('lite');
      setQualityTier('lite');
      return;
    }

    if (savedPref !== 'auto') {
      setQualityTier(savedPref);
      return;
    }

    if (reducedMotion || prefersSaveData()) {
      setMaxAutoTier('lite');
      setQualityTier('lite');
      return;
    }

    const detected = detectLocalQualityTier();
    setMaxAutoTier(detected);
    setQualityTier(detected);
  }, [reducedMotion, setMaxAutoTier, setQualityPreference, setQualityTier, setWebglSupported]);

  const updatePreference = (pref: QualityPreference) => {
    setQualityPreference(pref);
    saveQualityPreference(pref);

    if (pref !== 'auto') {
      setQualityTier(pref);
      return;
    }

    if (!webglSupported || reducedMotion || prefersSaveData()) {
      setQualityTier('lite');
      return;
    }

    setQualityTier(detectLocalQualityTier());
  };

  return {
    qualityTier,
    qualityPreference,
    webglSupported,
    updatePreference,
  };
}
