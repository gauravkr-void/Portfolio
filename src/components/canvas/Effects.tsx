'use client';

import type { QualityTier } from '@/lib/quality';

interface EffectsProps {
  tier: QualityTier;
}

/**
 * Post-processing disabled intentionally across tiers so integrated GPUs
 * hold smooth 60 FPS with zero shader-compile stutter on startup.
 * Glowing nuclei and rings use lightweight additive blending natively.
 */
export default function Effects(_props: EffectsProps) {
  return null;
}
