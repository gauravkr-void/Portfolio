'use client';

import { useMemo, useRef } from 'react';
import { Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ZONE_ORIGINS } from '@/lib/rail';
import { SKILL_CATEGORIES, skills } from '@/content/skills';
import { useSystemStore } from '@/lib/store';

interface SkillsUniverseProps {
  reducedMotion: boolean;
  theme: 'dark' | 'light';
}

export default function SkillsUniverse({ reducedMotion, theme }: SkillsUniverseProps) {
  const isLight = theme === 'light';
  const shellRefs = useRef<(THREE.Group | null)[]>([]);
  const skillFilter = useSystemStore((s) => s.skillFilter);
  const selectedSkillId = useSystemStore((s) => s.selectedSkillId);
  const setSelectedSkillId = useSystemStore((s) => s.setSelectedSkillId);
  const hoveredRef = useRef<string | null>(null);

  const grouped = useMemo(() => {
    return SKILL_CATEGORIES.map((cat, catIdx) => {
      const items = skills.filter((s) => s.category === cat.id);
      const placed = items.map((skill, idx) => {
        const angle = (idx / Math.max(1, items.length)) * Math.PI * 2 + catIdx * 0.65;
        const yOff = Math.sin(angle * 2) * (0.45 + catIdx * 0.14);
        return {
          skill,
          position: new THREE.Vector3(
            Math.cos(angle) * cat.radius,
            yOff,
            Math.sin(angle) * cat.radius
          ),
        };
      });
      return { cat, placed };
    });
  }, []);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);

    shellRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const isHovered = hoveredRef.current !== null;
      const speedFactor = isHovered ? 0.25 : 1;
      const dir = idx % 2 === 0 ? 1 : -1;
      grp.rotation.y += dt * (0.095 - idx * 0.015) * dir * speedFactor;
    });
  });

  return (
    <group position={ZONE_ORIGINS.skills}>
      {/* Central mini-core anchor */}
      <mesh>
        <octahedronGeometry args={[0.75, 0]} />
        <meshPhysicalMaterial
          color={isLight ? '#cbd5e1' : '#1b212b'}
          metalness={isLight ? 0.25 : 0.92}
          roughness={isLight ? 0.55 : 0.28}
          clearcoat={0.3}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshBasicMaterial color={[0.35, 0.65, 1.8]} toneMapped={false} />
      </mesh>

      {/* Four orbital shells & interactive skill nodes */}
      {grouped.map(({ cat, placed }, catIdx) => {
        const isIsolated = skillFilter === 'all' || skillFilter === cat.id;

        return (
          <group
            key={cat.id}
            ref={(el) => {
              shellRefs.current[catIdx] = el;
            }}
            rotation={[cat.inclination, 0, cat.inclination * 0.45]}
          >
            {/* Subtle orbital wireframe ring + shell */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[cat.radius, 0.012, 8, 96]} />
              <meshBasicMaterial
                color={isIsolated ? '#3d7bff' : '#323b48'}
                transparent
                opacity={isIsolated ? 0.36 : 0.08}
              />
            </mesh>

            <mesh>
              <sphereGeometry args={[cat.radius, 18, 12]} />
              <meshBasicMaterial
                color="#323b48"
                wireframe
                transparent
                opacity={isIsolated ? 0.045 : 0.015}
              />
            </mesh>

            {/* Skill nodes */}
            {placed.map(({ skill, position }) => {
              const isSelected = selectedSkillId === skill.id;
              const nodeScale = isSelected ? 1.35 : isIsolated ? 1 : 0.68;

              return (
                <group
                  key={skill.id}
                  position={position}
                  scale={nodeScale}
                >
                  <mesh
                    onPointerOver={(e) => {
                      e.stopPropagation();
                      hoveredRef.current = skill.id;
                      setSelectedSkillId(skill.id);
                      document.body.style.cursor = 'pointer';
                    }}
                    onPointerOut={() => {
                      hoveredRef.current = null;
                      document.body.style.cursor = '';
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedSkillId(selectedSkillId === skill.id ? null : skill.id);
                    }}
                  >
                    <octahedronGeometry args={[0.24, 0]} />
                    <meshPhysicalMaterial
                      color={
                        isSelected
                          ? '#2563eb'
                          : isLight
                          ? isIsolated
                            ? '#94a3b8'
                            : '#cbd5e1'
                          : isIsolated
                          ? '#2b3648'
                          : '#11151c'
                      }
                      emissive={isSelected ? '#3d7bff' : '#000000'}
                      emissiveIntensity={isSelected ? 0.7 : 0}
                      metalness={isLight ? 0.2 : 0.85}
                      roughness={isLight ? 0.55 : 0.28}
                      transparent
                      opacity={isIsolated ? 0.88 : 0.28}
                    />
                  </mesh>

                  <Text
                    position={[0, 0.42, 0]}
                    fontSize={isSelected ? 0.24 : 0.19}
                    letterSpacing={0.08}
                    color={
                      isLight
                        ? isSelected
                          ? '#1d4ed8'
                          : isIsolated
                          ? '#475569'
                          : '#94a3b8'
                        : isSelected
                        ? '#f5f8fc'
                        : isIsolated
                        ? '#dce3ec'
                        : '#4b5563'
                    }
                    anchorX="center"
                    anchorY="bottom"
                  >
                    {skill.name.toUpperCase()}
                  </Text>
                </group>
              );
            })}
          </group>
        );
      })}
    </group>
  );
}
