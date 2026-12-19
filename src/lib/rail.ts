import * as THREE from 'three';
import type { ChapterId } from '@/lib/schemas';

export interface RailSample {
  position: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
}

export interface ChapterRange {
  id: ChapterId;
  index: number;
  start: number;
  end: number;
}

export const CHAPTER_RANGES: ChapterRange[] = [
  { id: 'boot', index: 0, start: 0.0, end: 0.04 },
  { id: 'core', index: 1, start: 0.04, end: 0.19 },
  { id: 'about', index: 2, start: 0.19, end: 0.37 },
  { id: 'skills', index: 3, start: 0.37, end: 0.56 },
  { id: 'projects', index: 4, start: 0.56, end: 0.76 },
  { id: 'journey', index: 5, start: 0.76, end: 0.90 },
  { id: 'contact', index: 6, start: 0.90, end: 1.0 },
];

/**
 * Chapter anchor points positioned cleanly along our vertical/deep 3D machine:
 * - 00-01 Core: (0, 0, 0)
 * - 02 About Observation Chamber: (0, -0.4, -18)
 * - 03 Skills Universe: (0, 2, -44)
 * - 04 Projects Hangar: x from -10 to +10 at (x, -1, -74)
 * - 05 Journey Corridor: z from -94 to -126
 * - 06 Contact Antenna Array: (0, 4, -152)
 */
export const ZONE_ORIGINS = {
  core: new THREE.Vector3(0, 0, 0),
  about: new THREE.Vector3(0, -0.4, -18),
  skills: new THREE.Vector3(0, 2, -44),
  hangar: new THREE.Vector3(0, -1.2, -74),
  journeyStart: new THREE.Vector3(0, 0, -96),
  journeyEnd: new THREE.Vector3(0, 0, -126),
  contact: new THREE.Vector3(0, 3.6, -154),
};

const POSITION_KEYFRAMES = [
  new THREE.Vector3(0, 0.5, 9.5),     // 0.00 Core hero entry
  new THREE.Vector3(1.8, 0.7, 7.6),   // Core gentle orbit
  new THREE.Vector3(0.2, 0.2, 2.8),   // Iris transition into chamber
  new THREE.Vector3(-2.1, 0.3, -12.6),// About chamber drift start
  new THREE.Vector3(-1.2, 0.1, -14.2),// About chamber drift end
  new THREE.Vector3(0, 3.6, -28),     // Pull up & back to open space
  new THREE.Vector3(9.8, 4.4, -36),   // Skills orbit right
  new THREE.Vector3(0, 3.4, -30.5),   // Skills orbit front
  new THREE.Vector3(-9.6, 2.4, -39),  // Skills orbit left
  new THREE.Vector3(-10.5, 1.4, -63), // Hangar left entry (Project 1)
  new THREE.Vector3(0, 1.1, -63.5),   // Hangar center (Project 2)
  new THREE.Vector3(10.5, 1.4, -63),  // Hangar right (Project 3)
  new THREE.Vector3(0, 0.4, -92),     // Journey corridor entrance
  new THREE.Vector3(0, 0.3, -110),    // Journey corridor mid
  new THREE.Vector3(0, 0.6, -128),    // Journey corridor exit
  new THREE.Vector3(0, 3.8, -140),    // Contact antenna rise
  new THREE.Vector3(0, 4.6, -142.5),  // Contact final settle
];

const TARGET_KEYFRAMES = [
  new THREE.Vector3(0, 0, 0),         // Core
  new THREE.Vector3(0, 0, 0),         // Core
  new THREE.Vector3(0, -0.2, -14),    // Through iris
  new THREE.Vector3(0, -0.2, -18),    // About Layer Stack
  new THREE.Vector3(0, -0.2, -18),    // About Layer Stack
  new THREE.Vector3(0, 2, -44),       // Transition to Skills
  new THREE.Vector3(0, 2, -44),       // Skills Universe
  new THREE.Vector3(0, 2, -44),       // Skills Universe
  new THREE.Vector3(0, 2, -44),       // Skills Universe
  new THREE.Vector3(-10.2, -0.6, -74),// Project 1
  new THREE.Vector3(0, -0.6, -74),    // Project 2
  new THREE.Vector3(10.2, -0.6, -74), // Project 3
  new THREE.Vector3(0, 0, -110),      // Journey corridor
  new THREE.Vector3(0, 0, -126),      // Journey corridor mid
  new THREE.Vector3(0, 3.4, -154),    // Antenna reveal
  new THREE.Vector3(0, 4.2, -154),    // Antenna array
  new THREE.Vector3(0, 4.8, -154),    // Antenna beacon
];

export const cameraCurve = new THREE.CatmullRomCurve3(POSITION_KEYFRAMES, false, 'catmullrom', 0.45);
export const targetCurve = new THREE.CatmullRomCurve3(TARGET_KEYFRAMES, false, 'catmullrom', 0.45);

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function getChapterForProgress(progress: number): { id: ChapterId; index: number } {
  const p = clamp01(progress);
  for (const range of CHAPTER_RANGES) {
    if (p >= range.start && p <= range.end) {
      return { id: range.id, index: range.index };
    }
  }
  return { id: 'contact', index: 6 };
}

/**
 * Compute subtle FOV surge during fast transitions (45 -> 55 desktop, 60 -> 66 mobile).
 */
export function computeDynamicFov(progress: number, velocity: number, isMobile: boolean): number {
  const baseFov = isMobile ? 60 : 45;
  const maxBoost = isMobile ? 6 : 10;
  const speedFactor = Math.min(1, Math.abs(velocity) * 18);
  const transitionBump =
    (progress > 0.16 && progress < 0.22) ||
    (progress > 0.34 && progress < 0.40) ||
    (progress > 0.53 && progress < 0.59)
      ? 3.2
      : 0;
  return baseFov + Math.min(maxBoost, speedFactor * maxBoost + transitionBump);
}

/**
 * Sample the camera rail into reusable destination vectors (zero per-frame allocations).
 */
export function sampleCameraRail(
  progress: number,
  outPosition: THREE.Vector3,
  outTarget: THREE.Vector3
): void {
  const p = clamp01(progress);
  cameraCurve.getPointAt(p, outPosition);
  targetCurve.getPointAt(p, outTarget);
}

/**
 * Frame-rate independent exponential damping.
 */
export function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}
