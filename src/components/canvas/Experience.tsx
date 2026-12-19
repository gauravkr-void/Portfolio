'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Preload, useProgress } from '@react-three/drei';
import * as THREE from 'three';
import {
  evaluateFrameGovernor,
  QUALITY_SPECS,
  type QualityTier,
} from '@/lib/quality';
import { useSystemStore } from '@/lib/store';
import SceneEnvironment from './Environment';
import Effects from './Effects';
import CameraRig from './CameraRig';
import Core from './Core';
import Particles from './Particles';
import LayerStack from './LayerStack';
import SkillsUniverse from './SkillsUniverse';
import Hangar from './Hangar';
import Journey from './Journey';
import Antenna from './Antenna';

function BootProgressBridge() {
  const { progress } = useProgress();
  const { gl, scene, camera } = useThree();
  const compiledRef = useRef(false);
  const setBootProgress = useSystemStore((s) => s.setBootProgress);

  useEffect(() => {
    setBootProgress(Math.max(progress, 80));
  }, [progress, setBootProgress]);

  useEffect(() => {
    if (compiledRef.current) return;
    compiledRef.current = true;
    try {
      gl.compile(scene, camera);
      setBootProgress(100);
    } catch {
      setBootProgress(100);
    }
  }, [camera, gl, scene, setBootProgress]);

  return null;
}

function FrameGovernor() {
  const qualityPreference = useSystemStore((s) => s.qualityPreference);
  const qualityTier = useSystemStore((s) => s.qualityTier);
  const maxAutoTier = useSystemStore((s) => s.maxAutoTier);
  const setQualityTier = useSystemStore((s) => s.setQualityTier);

  const avgMsRef = useRef(16.6);
  const overMsRef = useRef(0);
  const underMsRef = useRef(0);
  const lastChangeRef = useRef(0);

  useFrame((state, delta) => {
    if (qualityPreference !== 'auto') return;

    const frameMs = delta * 1000;
    if (frameMs > 250) return; // Ignore background tab pause spikes

    avgMsRef.current = avgMsRef.current * 0.9 + frameMs * 0.1;

    if (avgMsRef.current > 20) {
      overMsRef.current += frameMs;
      underMsRef.current = 0;
    } else if (avgMsRef.current < 13.5) {
      underMsRef.current += frameMs;
      overMsRef.current = 0;
    } else {
      overMsRef.current = Math.max(0, overMsRef.current - frameMs * 0.5);
      underMsRef.current = Math.max(0, underMsRef.current - frameMs * 0.5);
    }

    const nowMs = state.clock.elapsedTime * 1000;
    const decision = evaluateFrameGovernor({
      currentTier: qualityTier,
      maxAutoTier,
      avgFrameMs: avgMsRef.current,
      overBudgetMs: overMsRef.current,
      underBudgetMs: underMsRef.current,
      msSinceLastChange: nowMs - lastChangeRef.current,
    });

    if (decision.changed) {
      lastChangeRef.current = nowMs;
      overMsRef.current = 0;
      underMsRef.current = 0;
      setQualityTier(decision.nextTier);
    }
  });

  return null;
}

interface ExperienceProps {
  tier: QualityTier;
  reducedMotion: boolean;
}

export default function Experience({ tier, reducedMotion }: ExperienceProps) {
  const [contextLost, setContextLost] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const setQualityTier = useSystemStore((s) => s.setQualityTier);
  const theme = useSystemStore((s) => s.theme);
  const spec = QUALITY_SPECS[tier];

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  if (tier === 'lite' || contextLost) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-auto fixed inset-0 z-0 h-[100svh] w-full"
    >
      <Canvas
        shadows={spec.shadowMapSize > 0}
        dpr={spec.dpr}
        frameloop={tabVisible ? 'always' : 'demand'}
        camera={{ position: [0, 0.6, 14], fov: 45, near: 0.1, far: 260 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        onCreated={({ gl }) => {
          const dom = gl.domElement;
          dom.addEventListener('webglcontextlost', (event) => {
            event.preventDefault();
            setContextLost(true);
            setQualityTier('lite');
          });
        }}
      >
        <Suspense fallback={null}>
          <SceneEnvironment tier={tier} theme={theme} />
          <CameraRig reducedMotion={reducedMotion} />
          <FrameGovernor />
          <BootProgressBridge />

          <Core reducedMotion={reducedMotion} theme={theme} />
          <Particles count={spec.particleCount} reducedMotion={reducedMotion} />
          <LayerStack tier={tier} reducedMotion={reducedMotion} theme={theme} />
          <SkillsUniverse reducedMotion={reducedMotion} theme={theme} />
          <Hangar reducedMotion={reducedMotion} theme={theme} />
          <Journey theme={theme} />
          <Antenna reducedMotion={reducedMotion} theme={theme} />

          <Effects tier={tier} />
          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  );
}
