'use client';

import { useRef } from 'react';
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  SMAA,
  Vignette,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { QualityTier } from '@/lib/quality';
import { liveMotion } from '@/lib/store';

interface EffectsProps {
  tier: QualityTier;
}

export default function Effects({ tier }: EffectsProps) {
  const chromaOffsetRef = useRef(new THREE.Vector2(0, 0));

  useFrame(() => {
    const speed = Math.min(1, Math.abs(liveMotion.scrollVelocity) * 28);
    const amount = speed * 0.0014;
    chromaOffsetRef.current.set(amount, amount * 0.45);
  });

  // Keep LOW, LITE, and MEDIUM post-processing-free for smooth 60 FPS on integrated GPUs.
  if (tier !== 'high') {
    return null;
  }

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        mipmapBlur
        luminanceThreshold={0.92}
        intensity={0.42}
        radius={0.58}
      />
      <Vignette offset={0.34} darkness={0.58} />
      <Noise opacity={0.022} blendFunction={BlendFunction.OVERLAY} />
      <ChromaticAberration
        offset={chromaOffsetRef.current}
        radialModulation
        modulationOffset={0.25}
      />
      <SMAA />
    </EffectComposer>
  );
}
