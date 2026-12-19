'use client';

import { useEffect } from 'react';
import { getGPUTier } from 'detect-gpu';
import {
  detectWebGL2Support,
  loadSavedQualityPreference,
  prefersSaveData,
  saveQualityPreference,
  tierFromGpuResult,
  type QualityPreference,
} from '@/lib/quality';
import { useSystemStore } from '@/lib/store';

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
    let cancelled = false;
    const savedPref = loadSavedQualityPreference();
    setQualityPreference(savedPref);

    const hasWebGL2 = detectWebGL2Support();
    setWebglSupported(hasWebGL2);

    if (!hasWebGL2) {
      setMaxAutoTier('lite');
      setQualityTier('lite');
      return undefined;
    }

    if (savedPref !== 'auto') {
      setQualityTier(savedPref);
      return undefined;
    }

    if (reducedMotion || prefersSaveData()) {
      setMaxAutoTier('lite');
      setQualityTier('lite');
      return undefined;
    }

    const isMobile = window.innerWidth < 768;
    getGPUTier({
      mobileTiers: [0, 15, 30, 60],
      desktopTiers: [0, 15, 30, 60],
    })
      .then((result) => {
        if (cancelled) return;
        const detected = tierFromGpuResult(result.tier, isMobile);
        setMaxAutoTier(detected);
        setQualityTier(detected);
      })
      .catch(() => {
        if (cancelled) return;
        const fallback = isMobile ? 'low' : 'medium';
        setMaxAutoTier(fallback);
        setQualityTier(fallback);
      });

    return () => {
      cancelled = true;
    };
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

    const fallback = window.innerWidth < 768 ? 'low' : 'medium';
    setQualityTier(fallback);
  };

  return {
    qualityTier,
    qualityPreference,
    webglSupported,
    updatePreference,
  };
}
