'use client';

import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { liveMotion } from '@/lib/store';

interface ParticlesProps {
  count: number;
  reducedMotion: boolean;
}

/**
 * Tier-scaled ambient dust field spanning the entire depth of THE SYSTEM.
 * Zero allocations inside useFrame.
 */
export default function Particles({ count, reducedMotion }: ParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sd = new Float32Array(count);
    const col = new Float32Array(count * 3);

    const whiteBlue = new THREE.Color('#dce7ff');
    const signalBlue = new THREE.Color('#3d7bff');
    const mixed = new THREE.Color();

    // Deterministic pseudo-random distribution so SSR/CSR & rerenders stay stable.
    let s = 1337;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const spreadX = (rand() - 0.5) * 44;
      const spreadY = (rand() - 0.5) * 26;
      const spreadZ = 14 - rand() * 182;

      pos[i3] = spreadX;
      pos[i3 + 1] = spreadY;
      pos[i3 + 2] = spreadZ;
      sd[i] = rand() * Math.PI * 2;

      const t = rand() > 0.84 ? 0.85 : rand() * 0.25;
      mixed.copy(whiteBlue).lerp(signalBlue, t);
      col[i3] = mixed.r;
      col[i3 + 1] = mixed.g;
      col[i3 + 2] = mixed.b;
    }

    return { positions: pos, seeds: sd, colors: col };
  }, [count]);

  useEffect(() => {
    const pts = pointsRef.current;
    return () => {
      pts?.geometry.dispose();
    };
  }, []);

  useFrame((_, delta) => {
    const pts = pointsRef.current;
    if (!pts || reducedMotion) return;

    const dt = Math.min(delta, 0.05);
    // Rotate field on GPU instead of mutating Float32Array on CPU every frame
    pts.rotation.y += dt * 0.012;
    pts.position.y = liveMotion.smoothProgress * -1.4;
  });

  if (count <= 0) return null;

  return (
    <points key={count} ref={pointsRef} frustumCulled={false}>
      <bufferGeometry key={`geom-${count}`}>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.075}
        sizeAttenuation
        transparent
        opacity={0.72}
        vertexColors
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
