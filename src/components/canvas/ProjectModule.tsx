'use client';

import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Project } from '@/lib/schemas';

interface ProjectModuleProps {
  project: Project;
  position: [number, number, number];
  focused: boolean;
  reducedMotion: boolean;
  theme: 'dark' | 'light';
  onSelect: (slug: string) => void;
}

/**
 * Distinct procedural sculpture per project theme:
 * - slabs   (NAIVE): stacked translucent data-pipeline slabs
 * - tree    (EduConnect): hierarchical node graph / decision tree sculpture
 * - gateway (Slot 03): faceted gate frame with pulsing signal core
 */
export default function ProjectModule({
  project,
  position,
  focused,
  reducedMotion,
  theme,
  onSelect,
}: ProjectModuleProps) {
  const isLight = theme === 'light';
  const groupRef = useRef<THREE.Group>(null);
  const sculptureRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!groupRef.current || !sculptureRef.current) return;

    const targetY = position[1] + (focused ? 0.45 : -0.2);
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      1 - Math.exp(-4.5 * dt)
    );

    if (!reducedMotion) {
      sculptureRef.current.rotation.y += dt * (focused ? 0.34 : 0.12);
    }
  });

  const accentColor = focused ? (isLight ? '#2563eb' : '#3d7bff') : isLight ? '#94a3b8' : '#323b48';
  const metalColor = isLight
    ? focused
      ? '#94a3b8'
      : '#cbd5e1'
    : focused
    ? '#242f40'
    : '#11151c';

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(project.slug);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
      }}
    >
      {/* Pedestal plinth */}
      <mesh position={[0, -1.75, 0]} receiveShadow>
        <cylinderGeometry args={[2.1, 2.35, 0.3, 6]} />
        <meshPhysicalMaterial
          color={isLight ? '#cbd5e1' : '#11151c'}
          metalness={isLight ? 0.2 : 0.88}
          roughness={isLight ? 0.68 : 0.35}
        />
      </mesh>
      <mesh position={[0, -1.59, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.9, 2.02, 48]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={focused ? 0.85 : 0.25}
        />
      </mesh>

      {/* Project-specific sculpture */}
      <group ref={sculptureRef} position={[0, 0.1, 0]}>
        {project.visual === 'slabs' ? (
          <>
            {[-0.9, -0.45, 0, 0.45, 0.9].map((y, idx) => (
              <RoundedBox
                key={idx}
                args={[2.1 - idx * 0.18, 0.14, 1.5 - idx * 0.1]}
                radius={0.03}
                position={[0, y, 0]}
                castShadow
              >
                <meshPhysicalMaterial
                  color={metalColor}
                  metalness={0.88}
                  roughness={0.28}
                  clearcoat={0.35}
                />
              </RoundedBox>
            ))}
            <mesh>
              <cylinderGeometry args={[0.04, 0.04, 2.4, 8]} />
              <meshBasicMaterial
                color={focused ? [0.35, 0.68, 2.0] : '#3d7bff'}
                toneMapped={!focused}
              />
            </mesh>
          </>
        ) : null}

        {project.visual === 'tree' ? (
          <>
            {/* Trunk + hierarchical node tree representing RBAC & Random Forest */}
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.05, 0.07, 1.8, 8]} />
              <meshPhysicalMaterial color={metalColor} metalness={0.9} roughness={0.3} />
            </mesh>
            {[
              [0, 0.95, 0],
              [-0.85, 0.2, 0.4],
              [0.85, 0.2, -0.35],
              [0, 0.2, -0.8],
              [-0.6, -0.55, -0.5],
              [0.65, -0.55, 0.45],
            ].map((pos, idx) => (
              <mesh key={idx} position={pos as [number, number, number]} castShadow>
                <octahedronGeometry args={[idx === 0 ? 0.34 : 0.22, 0]} />
                <meshPhysicalMaterial
                  color={idx === 0 && focused ? '#3d7bff' : metalColor}
                  emissive={idx === 0 && focused ? '#3d7bff' : '#000000'}
                  emissiveIntensity={idx === 0 && focused ? 0.85 : 0}
                  metalness={0.86}
                  roughness={0.28}
                />
              </mesh>
            ))}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.35, 0.015, 8, 64]} />
              <meshBasicMaterial color={accentColor} transparent opacity={focused ? 0.8 : 0.2} />
            </mesh>
          </>
        ) : null}

        {project.visual === 'gateway' || project.visual === 'custom' ? (
          <>
            {/* Faceted gate portal sculpture */}
            <mesh rotation={[0, 0, Math.PI / 6]} castShadow>
              <torusGeometry args={[1.25, 0.14, 6, 6]} />
              <meshPhysicalMaterial
                color={metalColor}
                metalness={0.92}
                roughness={0.32}
                clearcoat={0.3}
              />
            </mesh>
            <mesh rotation={[0, Math.PI / 3, 0]}>
              <torusGeometry args={[0.92, 0.02, 8, 48]} />
              <meshBasicMaterial color={accentColor} transparent opacity={focused ? 0.9 : 0.3} />
            </mesh>
            <mesh>
              <icosahedronGeometry args={[0.28, 0]} />
              <meshBasicMaterial
                color={focused ? [0.35, 0.65, 1.9] : '#2b4f99'}
                toneMapped={!focused}
              />
            </mesh>
          </>
        ) : null}
      </group>
    </group>
  );
}
