'use client';

import { useCallback } from 'react';
import { projects } from '@/content/projects';
import { ZONE_ORIGINS } from '@/lib/rail';
import { liveMotion, useSystemStore } from '@/lib/store';
import ProjectModule from './ProjectModule';

interface HangarProps {
  reducedMotion: boolean;
  theme: 'dark' | 'light';
}

export default function Hangar({ reducedMotion, theme }: HangarProps) {
  const isLight = theme === 'light';
  const focusedProjectIndex = useSystemStore((s) => s.focusedProjectIndex);
  const setSelectedProjectSlug = useSystemStore((s) => s.setSelectedProjectSlug);

  const handleSelect = useCallback(
    (slug: string) => {
      const idx = projects.findIndex((p) => p.slug === slug);
      liveMotion.dollyProjectIndex = idx;
      setSelectedProjectSlug(slug);
      if (typeof window !== 'undefined') {
        window.history.pushState({}, '', `/projects/${slug}`);
      }
    },
    [setSelectedProjectSlug]
  );

  return (
    <group position={ZONE_ORIGINS.hangar}>
      {/* Receding hangar floor grid */}
      <gridHelper
        args={[70, 36, isLight ? '#2563eb' : '#3d7bff', isLight ? '#64748b' : '#1b212b']}
        position={[0, -1.9, 0]}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.93, 0]} receiveShadow>
        <planeGeometry args={[80, 48]} />
        <meshStandardMaterial
          color={isLight ? '#b4c1d1' : '#05080f'}
          metalness={isLight ? 0.2 : 0.8}
          roughness={isLight ? 0.72 : 0.48}
        />
      </mesh>

      {/* Ceiling light strips for hangar depth */}
      {[-12, 0, 12].map((x) => (
        <mesh key={x} position={[x, 6.2, 0]}>
          <boxGeometry args={[4.5, 0.05, 0.14]} />
          <meshBasicMaterial color="#8fb4ff" transparent opacity={0.35} />
        </mesh>
      ))}

      {/* Project modules arranged laterally for scroll-driven dolly */}
      {projects.map((project, idx) => (
        <ProjectModule
          key={project.slug}
          project={project}
          position={[(idx - 1) * 10.2, 0, 0]}
          focused={idx === focusedProjectIndex}
          reducedMotion={reducedMotion}
          onSelect={handleSelect}
          theme={theme}
        />
      ))}
    </group>
  );
}
