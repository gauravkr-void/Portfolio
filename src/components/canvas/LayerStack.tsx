'use client';

import { useRef } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ZONE_ORIGINS } from '@/lib/rail';
import type { QualityTier } from '@/lib/quality';
import { liveMotion, useSystemStore } from '@/lib/store';
import { profile } from '@/content/profile';

interface LayerStackProps {
  tier: QualityTier;
  reducedMotion: boolean;
  theme: 'dark' | 'light';
}

export default function LayerStack({ tier, reducedMotion, theme }: LayerStackProps) {
  const isLight = theme === 'light';
  const { size } = useThree();
  const floorGroupRef = useRef<THREE.Group>(null);
  const slabRefs = useRef<(THREE.Group | null)[]>([]);
  const signalLineRef = useRef<THREE.Mesh>(null);
  const activeLayerId = useSystemStore((s) => s.activeLayerId);
  const setActiveLayerId = useSystemStore((s) => s.setActiveLayerId);

  const layers = profile.layerDefinitions;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = liveMotion.smoothProgress;

    // Shift the blue circular chamber plate RIGHT underneath the Core during Hero,
    // easing back to center as the camera enters About.
    if (floorGroupRef.current) {
      const desktopRightOffset =
        size.width >= 1200 ? 6.2 : size.width >= 900 ? 4.8 : size.width >= 768 ? 3.2 : 0;
      const targetX =
        desktopRightOffset * Math.max(0, 1 - THREE.MathUtils.smoothstep(p, 0.06, 0.22));
      floorGroupRef.current.position.x = THREE.MathUtils.lerp(
        floorGroupRef.current.position.x,
        targetX,
        1 - Math.exp(-5 * dt)
      );
    }

    // Explode smoothly inside About (0.19 -> 0.37)
    const explode = THREE.MathUtils.smoothstep(p, 0.18, 0.32);
    const baseSpacing = 0.22 + explode * 0.72;
    const t = state.clock.elapsedTime;

    layers.forEach((layer, idx) => {
      const grp = slabRefs.current[idx];
      if (!grp) return;

      const centered = (1.5 - idx) * baseSpacing;
      const hoverBoost = activeLayerId === layer.id ? 0.14 : 0;
      const drift = reducedMotion ? 0 : Math.sin(t * 0.8 + idx * 0.7) * 0.035;

      grp.position.y = THREE.MathUtils.lerp(grp.position.y, centered + hoverBoost + drift, 1 - Math.exp(-5 * dt));
      if (!reducedMotion) {
        grp.rotation.y = Math.sin(t * 0.25) * 0.08;
      }
    });

    if (signalLineRef.current) {
      signalLineRef.current.scale.y = Math.max(0.2, explode * 2.4 + 0.4);
    }
  });

  return (
    <group position={ZONE_ORIGINS.about}>
      {/* Sleek circular chamber floor (shifts right under the Core on Hero) */}
      <group ref={floorGroupRef}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]} receiveShadow>
          <circleGeometry args={[6.8, 64]} />
          <meshPhysicalMaterial
            color={isLight ? '#94a3b8' : '#0a0f18'}
            metalness={isLight ? 0.3 : 0.85}
            roughness={isLight ? 0.58 : 0.34}
            clearcoat={isLight ? 0.15 : 0.4}
            clearcoatRoughness={0.25}
          />
        </mesh>

        {/* Architectural frame ring surrounding the chamber */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -2.48, 0]}>
          <ringGeometry args={[3.4, 3.45, 64]} />
          <meshBasicMaterial color={isLight ? '#1d4ed8' : '#3d7bff'} transparent opacity={isLight ? 0.55 : 0.35} />
        </mesh>
      </group>

      {/* Vertical connecting blue signal spine */}
      <mesh ref={signalLineRef}>
        <cylinderGeometry args={[0.015, 0.015, 1.4, 8]} />
        <meshBasicMaterial color={[0.32, 0.62, 1.7]} toneMapped={false} />
      </mesh>

      {/* Four interactive architectural slabs: CLIENT / API / SERVICES / DATA */}
      {layers.map((layer, idx) => {
        const isActive = activeLayerId === layer.id;
        return (
          <group
            key={layer.id}
            ref={(el) => {
              slabRefs.current[idx] = el;
            }}
            position={[0, (1.5 - idx) * 0.45, 0]}
          >
            <RoundedBox
              args={[2.75, 0.14, 1.85]}
              radius={0.04}
              smoothness={3}
              onPointerOver={(e) => {
                e.stopPropagation();
                setActiveLayerId(layer.id);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = '';
              }}
              onClick={(e) => {
                e.stopPropagation();
                setActiveLayerId(activeLayerId === layer.id ? null : layer.id);
              }}
            >
              {tier === 'high' ? (
                <meshPhysicalMaterial
                  color={isActive ? '#22385e' : '#131a26'}
                  metalness={0.2}
                  roughness={0.18}
                  transmission={0.35}
                  thickness={0.4}
                  ior={1.35}
                  transparent
                  opacity={isActive ? 0.92 : 0.78}
                />
              ) : (
                <meshPhysicalMaterial
                  color={isActive ? '#3b82f6' : isLight ? '#cbd5e1' : '#151c27'}
                  metalness={isLight ? 0.2 : 0.82}
                  roughness={isLight ? 0.55 : 0.26}
                  clearcoat={isLight ? 0.1 : 0.4}
                  transparent
                  opacity={isActive ? 0.92 : 0.82}
                />
              )}
            </RoundedBox>

            {/* Hairline front edge accent */}
            <mesh position={[0, 0, 0.93]}>
              <boxGeometry args={[2.68, 0.025, 0.02]} />
              <meshBasicMaterial
                color={isActive ? [0.4, 0.72, 2.0] : '#3d7bff'}
                transparent
                opacity={isActive ? 1 : 0.45}
                toneMapped={!isActive}
              />
            </mesh>

            {/* Label rendered via Drei Text (troika SDF) */}
            <Text
              position={[1.05, 0.095, 0.65]}
              rotation={[-Math.PI / 2, 0, 0]}
              fontSize={0.14}
              letterSpacing={0.16}
              color={isActive ? (isLight ? '#0f172a' : '#f5f8fc') : isLight ? '#334155' : '#aeb8c6'}
              anchorX="right"
              anchorY="middle"
            >
              {layer.label}
            </Text>
          </group>
        );
      })}
    </group>
  );
}
