'use client';

import { timeline } from '@/content/timeline';
import { ZONE_ORIGINS } from '@/lib/rail';
import { useSystemStore } from '@/lib/store';

export default function Journey({ theme }: { theme: 'dark' | 'light' }) {
  const isLight = theme === 'light';
  const activeTimelineIndex = useSystemStore((s) => s.activeTimelineIndex);
  const startZ = ZONE_ORIGINS.journeyStart.z;
  const endZ = ZONE_ORIGINS.journeyEnd.z;
  const span = Math.abs(endZ - startZ);

  return (
    <group>
      {/* Thin blue signal line running down the center of the corridor */}
      <mesh position={[0, 0, (startZ + endZ) / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.022, 0.022, span + 18, 8]} />
        <meshBasicMaterial color={[0.3, 0.62, 1.65]} toneMapped={false} />
      </mesh>

      {/* Waypoint rings corresponding to honest timeline milestones */}
      {timeline.map((entry, idx) => {
        const t = idx / Math.max(1, timeline.length - 1);
        const z = startZ - t * span;
        const isActive = idx === activeTimelineIndex;
        const isFuture = entry.kind === 'future';

        return (
          <group key={entry.id} position={[0, 0, z]}>
            {isFuture ? (
              // Dashed / segmented future waypoint ring
              Array.from({ length: 12 }).map((_, segIdx) => {
                const a = (segIdx / 12) * Math.PI * 2;
                return (
                  <mesh
                    key={segIdx}
                    position={[Math.cos(a) * 3.8, Math.sin(a) * 3.8, 0]}
                    rotation={[0, 0, a]}
                  >
                    <boxGeometry args={[0.08, 0.95, 0.08]} />
                    <meshBasicMaterial color="#3d7bff" transparent opacity={0.3} />
                  </mesh>
                );
              })
            ) : (
              <>
                <mesh>
                  <torusGeometry args={[3.8, isActive ? 0.06 : 0.04, 12, 72]} />
                  <meshPhysicalMaterial
                    color={
                      isActive
                        ? '#2563eb'
                        : isLight
                        ? '#475569'
                        : '#1b212b'
                    }
                    emissive={isActive ? '#3d7bff' : '#000000'}
                    emissiveIntensity={isActive ? 0.55 : 0}
                    metalness={isLight ? 0.35 : 0.88}
                    roughness={isLight ? 0.52 : 0.3}
                    transparent={isLight}
                    opacity={isLight ? (isActive ? 0.78 : 0.58) : 1}
                  />
                </mesh>
                <mesh>
                  <torusGeometry args={[4.15, 0.01, 8, 64]} />
                  <meshBasicMaterial
                    color="#3d7bff"
                    transparent
                    opacity={isActive ? 0.55 : 0.14}
                  />
                </mesh>
              </>
            )}
          </group>
        );
      })}
    </group>
  );
}
