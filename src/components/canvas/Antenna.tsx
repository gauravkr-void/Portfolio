'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ZONE_ORIGINS } from '@/lib/rail';

interface AntennaProps {
  reducedMotion: boolean;
  theme: 'dark' | 'light';
}

/**
 * Chapter 06: "SIGNAL" — procedural parabolic dish (LatheGeometry),
 * metallic mast cluster, subtle aurora glow, and expanding 3s ring pulses.
 */
export default function Antenna({ reducedMotion, theme }: AntennaProps) {
  const isLight = theme === 'light';
  const pulse1Ref = useRef<THREE.Mesh>(null);
  const pulse2Ref = useRef<THREE.Mesh>(null);

  const dishPoints = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 16; i++) {
      const r = (i / 16) * 2.8;
      const y = r * r * 0.16;
      pts.push(new THREE.Vector2(r, y));
    }
    return pts;
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const refs = [
      { mesh: pulse1Ref.current, offset: 0 },
      { mesh: pulse2Ref.current, offset: 1.5 },
    ];

    for (const { mesh, offset } of refs) {
      if (!mesh) continue;
      if (reducedMotion) {
        mesh.scale.setScalar(1.4);
        (mesh.material as THREE.MeshBasicMaterial).opacity = 0.25;
        continue;
      }
      const cycle = ((t + offset) % 3) / 3;
      mesh.scale.setScalar(0.6 + cycle * 6.5);
      (mesh.material as THREE.MeshBasicMaterial).opacity = (1 - cycle) * 0.65;
    }
  });

  return (
    <group position={ZONE_ORIGINS.contact}>
      {/* Parabolic dish shell */}
      <group position={[0, -0.4, 0]} rotation={[Math.PI * 0.36, 0, 0]}>
        <mesh>
          <latheGeometry args={[dishPoints, 48]} />
          <meshPhysicalMaterial
            color={isLight ? '#cbd5e1' : '#151b26'}
            metalness={isLight ? 0.25 : 0.9}
            roughness={isLight ? 0.55 : 0.32}
            clearcoat={0.35}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Central signal emitter needle */}
        <mesh position={[0, 1.35, 0]}>
          <cylinderGeometry args={[0.025, 0.04, 2.5, 8]} />
          <meshPhysicalMaterial color="#323b48" metalness={0.92} roughness={0.28} />
        </mesh>
        <mesh position={[0, 2.6, 0]}>
          <sphereGeometry args={[0.16, 20, 20]} />
          <meshBasicMaterial color={[0.42, 0.72, 2.1]} toneMapped={false} />
        </mesh>

        {/* Expanding signal pulses emitted every 3s */}
        <mesh ref={pulse1Ref} position={[0, 2.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.92, 1.0, 64]} />
          <meshBasicMaterial
            color="#3d7bff"
            transparent
            opacity={0.5}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={pulse2Ref} position={[0, 2.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.92, 1.0, 64]} />
          <meshBasicMaterial
            color="#8fb4ff"
            transparent
            opacity={0.35}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Cluster of thin metallic antenna masts */}
      {[
        [-4.2, -1.6, -2.5, 7.5],
        [-2.8, -2.0, -4.2, 6.2],
        [3.6, -1.8, -2.2, 8.0],
        [5.1, -2.1, -3.8, 5.8],
      ].map(([x, y, z, h], idx) => (
        <group key={idx} position={[x!, y!, z!]}>
          <mesh>
            <cylinderGeometry args={[0.025, 0.06, h!, 6]} />
            <meshPhysicalMaterial
              color={isLight ? '#94a3b8' : '#1b212b'}
              metalness={isLight ? 0.2 : 0.9}
              roughness={isLight ? 0.6 : 0.35}
            />
          </mesh>
          <mesh position={[0, h! / 2, 0]}>
            <sphereGeometry args={[0.07, 10, 10]} />
            <meshBasicMaterial color="#3d7bff" />
          </mesh>
        </group>
      ))}

      {/* Faint blue radial aurora glow */}
      <mesh position={[0, 2.5, -10]}>
        <circleGeometry args={[14, 48]} />
        <meshBasicMaterial
          color="#3d7bff"
          transparent
          opacity={0.045}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
