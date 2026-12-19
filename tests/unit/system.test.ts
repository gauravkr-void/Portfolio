import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import {
  computeDynamicFov,
  damp,
  getChapterForProgress,
  sampleCameraRail,
} from '@/lib/rail';
import {
  evaluateFrameGovernor,
  stepTierDown,
  stepTierUp,
  tierFromGpuResult,
} from '@/lib/quality';
import { ContactFormSchema, ProjectSchema, SkillSchema } from '@/lib/schemas';
import { profile } from '@/content/profile';
import { skills } from '@/content/skills';
import { projects } from '@/content/projects';
import { timeline } from '@/content/timeline';

describe('camera rail & chapter mapping', () => {
  it('maps normalized progress to expected chapters', () => {
    expect(getChapterForProgress(0.0).id).toBe('boot');
    expect(getChapterForProgress(0.1).id).toBe('core');
    expect(getChapterForProgress(0.28).id).toBe('about');
    expect(getChapterForProgress(0.45).id).toBe('skills');
    expect(getChapterForProgress(0.65).id).toBe('projects');
    expect(getChapterForProgress(0.83).id).toBe('journey');
    expect(getChapterForProgress(0.98).id).toBe('contact');
  });

  it('samples finite camera positions and targets along the rail', () => {
    const pos = new THREE.Vector3();
    const target = new THREE.Vector3();
    for (const p of [0, 0.25, 0.5, 0.75, 1]) {
      sampleCameraRail(p, pos, target);
      expect(Number.isFinite(pos.x)).toBe(true);
      expect(Number.isFinite(pos.y)).toBe(true);
      expect(Number.isFinite(pos.z)).toBe(true);
      expect(Number.isFinite(target.z)).toBe(true);
    }
  });

  it('damps smoothly toward target and modulates FOV safely', () => {
    const next = damp(0, 1, 4, 0.016);
    expect(next).toBeGreaterThan(0);
    expect(next).toBeLessThan(1);
    expect(computeDynamicFov(0.05, 0, false)).toBe(45);
    expect(computeDynamicFov(0.18, 0.2, false)).toBeLessThanOrEqual(55);
    expect(computeDynamicFov(0.05, 0, true)).toBe(60);
  });
});

describe('quality tier & runtime governor', () => {
  it('maps GPU tiers conservatively on mobile vs desktop', () => {
    expect(tierFromGpuResult(0, false)).toBe('lite');
    expect(tierFromGpuResult(1, false)).toBe('low');
    expect(tierFromGpuResult(2, true)).toBe('low');
    expect(tierFromGpuResult(2, false)).toBe('medium');
    expect(tierFromGpuResult(3, false)).toBe('high');
  });

  it('steps tiers down/up cleanly while keeping auto mode in WebGL', () => {
    expect(stepTierDown('high')).toBe('medium');
    expect(stepTierDown('low')).toBe('low');
    expect(stepTierUp('low', 'medium')).toBe('medium');
    expect(stepTierUp('medium', 'medium')).toBe('medium');
  });

  it('downgrades after sustained >38ms frames and upgrades after headroom', () => {
    const down = evaluateFrameGovernor({
      currentTier: 'high',
      maxAutoTier: 'high',
      avgFrameMs: 42,
      overBudgetMs: 3600,
      underBudgetMs: 0,
      msSinceLastChange: 5000,
    });
    expect(down).toEqual({ nextTier: 'medium', changed: true, reason: 'downgrade' });

    const up = evaluateFrameGovernor({
      currentTier: 'medium',
      maxAutoTier: 'high',
      avgFrameMs: 11,
      overBudgetMs: 0,
      underBudgetMs: 6500,
      msSinceLastChange: 12000,
    });
    expect(up).toEqual({ nextTier: 'high', changed: true, reason: 'upgrade' });
  });
});

describe('content schemas & validation', () => {
  it('loads valid centralized content arrays without empty required fields', () => {
    expect(profile.firstName).toBe('GAURAV');
    expect(skills.length).toBeGreaterThanOrEqual(10);
    expect(projects.length).toBeGreaterThanOrEqual(3);
    expect(timeline.some((t) => t.kind === 'future')).toBe(true);
    expect(() => SkillSchema.parse(skills[0])).not.toThrow();
    expect(() => ProjectSchema.parse(projects[0])).not.toThrow();
  });

  it('validates contact form and rejects honeypot submissions', () => {
    const ok = ContactFormSchema.safeParse({
      name: 'Recruiter',
      email: 'recruiter@example.com',
      message: 'We would love to discuss an SDE internship.',
      website: '',
    });
    expect(ok.success).toBe(true);

    const bot = ContactFormSchema.safeParse({
      name: 'Spam Bot',
      email: 'bot@example.com',
      message: 'Buy something right now please.',
      website: 'https://spam.example',
    });
    expect(bot.success).toBe(false);
  });
});
