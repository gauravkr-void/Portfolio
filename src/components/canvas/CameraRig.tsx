'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  computeDynamicFov,
  damp,
  sampleCameraRail,
  ZONE_ORIGINS,
} from '@/lib/rail';
import { liveMotion, useSystemStore } from '@/lib/store';

interface CameraRigProps {
  reducedMotion: boolean;
}

/**
 * Drives the single camera along the CatmullRomCurve3 rail with damped inertia,
 * subtle pointer parallax on Hero, intro push, FOV modulation, and case-study dolly.
 */
export default function CameraRig({ reducedMotion }: CameraRigProps) {
  const { camera, size } = useThree();
  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(), []);
  const currentPos = useRef(new THREE.Vector3(0, 0.6, 14));
  const currentTarget = useRef(new THREE.Vector3(0, 0, 0));
  const introTimerRef = useRef(0);
  const hudSyncTimerRef = useRef(0);
  const fpsFramesRef = useRef(0);
  const fpsElapsedRef = useRef(0);
  const lastFpsRef = useRef(60);

  const setScrollProgress = useSystemStore((s) => s.setScrollProgress);
  const setTelemetry = useSystemStore((s) => s.setTelemetry);
  const setFocusedProjectIndex = useSystemStore((s) => s.setFocusedProjectIndex);
  const setActiveTimelineIndex = useSystemStore((s) => s.setActiveTimelineIndex);

  useEffect(() => {
    const onResize = () => {
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
        camera.updateProjectionMatrix();
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [camera]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const isMobile = size.width < 768;

    // Track smoothed FPS (~twice a second sync to store)
    fpsFramesRef.current += 1;
    fpsElapsedRef.current += delta;
    if (fpsElapsedRef.current >= 0.5) {
      lastFpsRef.current = Math.round(fpsFramesRef.current / fpsElapsedRef.current);
      fpsFramesRef.current = 0;
      fpsElapsedRef.current = 0;
    }

    // Smooth scroll progress
    const prevSmooth = liveMotion.smoothProgress;
    if (reducedMotion) {
      liveMotion.smoothProgress = liveMotion.targetProgress;
      liveMotion.scrollVelocity = 0;
    } else {
      liveMotion.smoothProgress = damp(
        liveMotion.smoothProgress,
        liveMotion.targetProgress,
        4.0,
        dt
      );
      liveMotion.scrollVelocity = (liveMotion.smoothProgress - prevSmooth) / Math.max(dt, 0.001);
    }

    const p = liveMotion.smoothProgress;
    sampleCameraRail(p, desiredPos, desiredTarget);

    // Subtle mobile framing pull-back so vertical portrait keeps objects inside viewport
    if (isMobile) {
      desiredPos.z += 2.2;
      desiredPos.y += 0.3;
    }

    // Cinematic 3.2s intro push from (0, 0.6, 14) -> (0, 0.4, 9) when boot finishes
    const bootComplete = useSystemStore.getState().bootComplete;
    if (!reducedMotion && bootComplete && !liveMotion.introComplete && p < 0.04) {
      introTimerRef.current = Math.min(3.2, introTimerRef.current + dt);
      const t = introTimerRef.current / 3.2;
      const eased = 1 - Math.pow(1 - t, 3); // power3.out
      desiredPos.set(0, THREE.MathUtils.lerp(0.6, 0.5, eased), THREE.MathUtils.lerp(14, 9.5, eased));
      if (t >= 1) liveMotion.introComplete = true;
    } else if (reducedMotion || p >= 0.04) {
      liveMotion.introComplete = true;
    }

    // Subtle pointer parallax on Hero (max 0.35 units)
    const heroWeight = Math.max(0, 1 - p * 4.5);
    if (!reducedMotion && heroWeight > 0.01) {
      desiredPos.x += liveMotion.pointerX * 0.35 * heroWeight;
      desiredPos.y += liveMotion.pointerY * 0.25 * heroWeight;
    }

    // Case-study dolly override when a project overlay is opened
    const dollyIdx = liveMotion.dollyProjectIndex;
    if (dollyIdx >= 0) {
      const moduleX = (dollyIdx - 1) * 10.2;
      desiredPos.set(moduleX, -0.35, ZONE_ORIGINS.hangar.z + 5.2);
      desiredTarget.set(moduleX, -0.6, ZONE_ORIGINS.hangar.z);
    }

    // Smooth camera position and look-at target
    const lambda = reducedMotion ? 20 : 5.2;
    currentPos.current.x = damp(currentPos.current.x, desiredPos.x, lambda, dt);
    currentPos.current.y = damp(currentPos.current.y, desiredPos.y, lambda, dt);
    currentPos.current.z = damp(currentPos.current.z, desiredPos.z, lambda, dt);

    currentTarget.current.x = damp(currentTarget.current.x, desiredTarget.x, lambda, dt);
    currentTarget.current.y = damp(currentTarget.current.y, desiredTarget.y, lambda, dt);
    currentTarget.current.z = damp(currentTarget.current.z, desiredTarget.z, lambda, dt);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentTarget.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = computeDynamicFov(p, liveMotion.scrollVelocity, isMobile);
      const nextFov = damp(camera.fov, targetFov, 4.5, dt);
      if (Math.abs(nextFov - camera.fov) > 0.05) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
    }

    // Throttled state sync (~10 Hz) so React UI stays light & crisp
    hudSyncTimerRef.current += dt;
    if (hudSyncTimerRef.current >= 0.09) {
      hudSyncTimerRef.current = 0;

      const state = useSystemStore.getState();
      if (Math.abs(state.scrollProgress - p) > 0.002) {
        setScrollProgress(p);
      }
      setTelemetry(currentPos.current.z, lastFpsRef.current);

      // Update focused project index inside Hangar (0.56 -> 0.76)
      if (p >= 0.56 && p <= 0.78) {
        const local = Math.max(0, Math.min(0.999, (p - 0.56) / 0.2));
        const idx = Math.floor(local * 3);
        if (state.focusedProjectIndex !== idx) {
          setFocusedProjectIndex(idx);
        }
      }

      // Update active timeline waypoint inside Journey (0.76 -> 0.90)
      if (p >= 0.75 && p <= 0.91) {
        const local = Math.max(0, Math.min(0.999, (p - 0.76) / 0.14));
        const idx = Math.floor(local * 6);
        if (state.activeTimelineIndex !== idx) {
          setActiveTimelineIndex(idx);
        }
      }
    }
  });

  return null;
}
