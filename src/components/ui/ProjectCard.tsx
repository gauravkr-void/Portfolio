'use client';

import type { Project } from '@/lib/schemas';
import { isDevMode } from '@/lib/env';

interface ProjectCardProps {
  project: Project;
  index: number;
  total: number;
  active: boolean;
  onOpen: (slug: string) => void;
}

export default function ProjectCard({
  project,
  index,
  total,
  active,
  onOpen,
}: ProjectCardProps) {
  return (
    <article
      className={`hud-frame flex h-full flex-col p-6 sm:p-7 transition duration-300 ${
        active
          ? 'border-signal/60 shadow-[0_0_24px_rgba(61,123,255,0.12)]'
          : 'opacity-90 hover:opacity-100'
      }`}
    >
      {/* Fixed-height top meta row keeps all sibling card titles aligned */}
      <div className="flex min-h-[24px] items-center justify-between gap-2 hud-label text-silver-300">
        <span>
          {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
        <div className="flex items-center gap-2">
          {project.placeholder && (isDevMode() || project.title.includes('SLOT')) ? (
            <span className="border border-amber-400/60 bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-amber-200">
              Placeholder
            </span>
          ) : null}
          <span>{project.year}</span>
        </div>
      </div>

      <h3 className="mt-4 font-display text-2xl font-semibold uppercase tracking-wide text-pure sm:text-[1.7rem]">
        {project.title}
      </h3>
      <p className="mt-1.5 text-[0.95rem] font-medium leading-snug text-signal-soft">
        {project.subtitle}
      </p>
      <p className="mt-4 flex-1 text-base leading-relaxed text-silver-100">
        {project.summary}
      </p>

      <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies used">
        {project.stack.slice(0, 6).map((tech) => (
          <li
            key={tech}
            className="border border-metal-700 bg-metal-900 px-2.5 py-1 font-mono text-xs uppercase tracking-wide text-silver-100"
          >
            {tech}
          </li>
        ))}
        {project.stack.length > 6 ? (
          <li className="border border-metal-700 px-2.5 py-1 font-mono text-[11px] text-silver-300">
            +{project.stack.length - 6}
          </li>
        ) : null}
      </ul>

      <button
        type="button"
        onClick={() => onOpen(project.slug)}
        className="mt-6 flex min-h-[46px] w-full items-center justify-between border border-signal/70 bg-signal/15 px-4 py-3 hud-label text-pure transition hover:bg-signal hover:text-void"
      >
        <span>VIEW CASE STUDY</span>
        <span aria-hidden="true">→</span>
      </button>
    </article>
  );
}
