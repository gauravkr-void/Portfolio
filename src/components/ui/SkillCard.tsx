'use client';

import type { Skill } from '@/lib/schemas';
import { isDevMode } from '@/lib/env';

interface SkillCardProps {
  skill: Skill | null;
  onClose?: () => void;
}

export default function SkillCard({ skill, onClose }: SkillCardProps) {
  if (!skill) {
    return (
      <div className="hud-frame p-6 text-sm text-silver-300">
        <p className="hud-label text-[11px] text-silver-300">NODE INSPECTOR</p>
        <p className="mt-2 leading-relaxed">
          Hover or tap an orbiting node in the 3D universe to inspect proficiency, notes, and related projects.
        </p>
      </div>
    );
  }

  return (
    <div className="hud-frame p-5" role="status" aria-live="polite">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="hud-label text-[11px] text-signal-soft">
            {skill.category.toUpperCase()} · {skill.level.toUpperCase()}
          </p>
          <h3 className="mt-1 font-display text-xl font-medium uppercase tracking-wide text-pure">
            {skill.name}
          </h3>
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Clear selected skill"
            className="border border-metal-700 px-2 py-1 hud-label text-[10px] text-silver-300 hover:border-signal hover:text-pure"
          >
            CLR
          </button>
        ) : null}
      </div>

      {skill.placeholder && isDevMode() ? (
        <span className="mt-2 inline-block border border-amber-400/60 bg-amber-400/10 px-2 py-0.5 hud-label text-[9px] text-amber-200">
          PLACEHOLDER
        </span>
      ) : null}

      {skill.note ? (
        <p className="mt-3 text-[15px] leading-relaxed text-silver-100/92">{skill.note}</p>
      ) : null}

      {skill.relatedProjects.length > 0 ? (
        <div className="mt-4 border-t border-metal-700 pt-3">
          <p className="hud-label text-[10px] text-silver-300">RELATED PROJECTS</p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {skill.relatedProjects.map((slug) => (
              <span
                key={slug}
                className="border border-metal-700 bg-metal-900/70 px-2 py-0.5 font-mono text-[10px] uppercase text-silver-100"
              >
                {slug}
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
