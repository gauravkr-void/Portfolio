import { create } from 'zustand';
import type { ChapterId, SkillCategory } from '@/lib/schemas';
import type { QualityPreference, QualityTier } from '@/lib/quality';

export interface TelemetrySnapshot {
  progress: number;
  depthZ: number;
  fps: number;
}

interface SystemState {
  // Navigation & scroll
  chapter: ChapterId;
  chapterIndex: number;
  scrollProgress: number;
  menuOpen: boolean;
  debugOpen: boolean;
  bootComplete: boolean;
  bootProgress: number;

  // Interactive selections
  selectedSkillId: string | null;
  skillFilter: SkillCategory | 'all';
  skillsViewMode: '3d' | 'list';
  activeLayerId: 'client' | 'api' | 'services' | 'data' | null;
  selectedProjectSlug: string | null;
  focusedProjectIndex: number;
  activeTimelineIndex: number;

  // Quality & accessibility
  theme: 'dark' | 'light';
  qualityPreference: QualityPreference;
  qualityTier: QualityTier;
  maxAutoTier: QualityTier;
  webglSupported: boolean;
  reducedMotion: boolean;
  isTouch: boolean;

  // Live telemetry ref-synced values (throttled updates for HUD only)
  cameraDepthZ: number;
  measuredFps: number;

  // Actions
  setChapter: (chapter: ChapterId, index: number) => void;
  setScrollProgress: (progress: number) => void;
  setMenuOpen: (open: boolean) => void;
  toggleMenu: () => void;
  setDebugOpen: (open: boolean) => void;
  setBootComplete: (complete: boolean) => void;
  setBootProgress: (progress: number) => void;
  setSelectedSkillId: (id: string | null) => void;
  setSkillFilter: (filter: SkillCategory | 'all') => void;
  setSkillsViewMode: (mode: '3d' | 'list') => void;
  setActiveLayerId: (id: 'client' | 'api' | 'services' | 'data' | null) => void;
  setSelectedProjectSlug: (slug: string | null) => void;
  setFocusedProjectIndex: (index: number) => void;
  setActiveTimelineIndex: (index: number) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;
  setQualityPreference: (pref: QualityPreference) => void;
  setQualityTier: (tier: QualityTier) => void;
  setMaxAutoTier: (tier: QualityTier) => void;
  setWebglSupported: (supported: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  setIsTouch: (touch: boolean) => void;
  setTelemetry: (depthZ: number, fps: number) => void;
}

export const useSystemStore = create<SystemState>((set) => ({
  chapter: 'core',
  chapterIndex: 1,
  scrollProgress: 0,
  menuOpen: false,
  debugOpen: false,
  bootComplete: false,
  bootProgress: 0,

  selectedSkillId: null,
  skillFilter: 'all',
  skillsViewMode: '3d',
  activeLayerId: null,
  selectedProjectSlug: null,
  focusedProjectIndex: 0,
  activeTimelineIndex: 0,

  theme: 'dark',
  qualityPreference: 'auto',
  qualityTier: 'medium',
  maxAutoTier: 'high',
  webglSupported: true,
  reducedMotion: false,
  isTouch: false,

  cameraDepthZ: 14,
  measuredFps: 60,

  setChapter: (chapter, index) => set({ chapter, chapterIndex: index }),
  setScrollProgress: (scrollProgress) => set({ scrollProgress }),
  setMenuOpen: (menuOpen) => set({ menuOpen }),
  toggleMenu: () => set((s) => ({ menuOpen: !s.menuOpen })),
  setDebugOpen: (debugOpen) => set({ debugOpen }),
  setBootComplete: (bootComplete) => set({ bootComplete }),
  setBootProgress: (bootProgress) => set({ bootProgress }),
  setSelectedSkillId: (selectedSkillId) => set({ selectedSkillId }),
  setSkillFilter: (skillFilter) => set({ skillFilter }),
  setSkillsViewMode: (skillsViewMode) => set({ skillsViewMode }),
  setActiveLayerId: (activeLayerId) => set({ activeLayerId }),
  setSelectedProjectSlug: (selectedProjectSlug) => set({ selectedProjectSlug }),
  setFocusedProjectIndex: (focusedProjectIndex) => set({ focusedProjectIndex }),
  setActiveTimelineIndex: (activeTimelineIndex) => set({ activeTimelineIndex }),
  setTheme: (theme) => set({ theme }),
  toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
  setQualityPreference: (qualityPreference) => set({ qualityPreference }),
  setQualityTier: (qualityTier) => set({ qualityTier }),
  setMaxAutoTier: (maxAutoTier) => set({ maxAutoTier }),
  setWebglSupported: (webglSupported) => set({ webglSupported }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setIsTouch: (isTouch) => set({ isTouch }),
  setTelemetry: (cameraDepthZ, measuredFps) => set({ cameraDepthZ, measuredFps }),
}));

/**
 * Shared mutable ref bag updated inside scroll listeners & R3F useFrame.
 * Keeps React re-renders completely out of the 60fps render loop.
 */
export const liveMotion = {
  targetProgress: 0,
  smoothProgress: 0,
  scrollVelocity: 0,
  pointerX: 0,
  pointerY: 0,
  lastInteractionMs: 0,
  introComplete: false,
  dollyProjectIndex: -1,
};
