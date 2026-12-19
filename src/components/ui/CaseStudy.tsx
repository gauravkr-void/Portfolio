'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ExternalLink, Github, X } from 'lucide-react';
import Link from 'next/link';
import { projects } from '@/content/projects';
import type { Project } from '@/lib/schemas';
import { liveMotion, useSystemStore } from '@/lib/store';

function ArchitectureSvg({ nodes }: { nodes: string[] }) {
  const width = Math.max(600, nodes.length * 165);
  return (
    <div className="overflow-x-auto border border-metal-700 bg-void/80 p-4">
      <svg
        viewBox={`0 0 ${width} 96`}
        className="h-24 w-full min-w-[520px]"
        role="img"
        aria-label={`Architecture pipeline: ${nodes.join(' to ')}`}
      >
        {nodes.map((node, idx) => {
          const x = 20 + idx * (width - 40) / nodes.length;
          const boxW = (width - 40) / nodes.length - 28;
          return (
            <g key={node}>
              <rect
                x={x}
                y={22}
                width={boxW}
                height={52}
                fill="#070A10"
                stroke={idx === nodes.length - 1 ? '#3D7BFF' : '#323B48'}
                strokeWidth="1.2"
              />
              <text
                x={x + boxW / 2}
                y={43}
                textAnchor="middle"
                fill="#8FB4FF"
                fontSize="9"
                fontFamily="monospace"
              >
                {String(idx + 1).padStart(2, '0')}
              </text>
              <text
                x={x + boxW / 2}
                y={59}
                textAnchor="middle"
                fill="#F5F8FC"
                fontSize="10.5"
                fontFamily="sans-serif"
              >
                {node}
              </text>
              {idx < nodes.length - 1 ? (
                <line
                  x1={x + boxW}
                  y1={48}
                  x2={x + boxW + 28}
                  y2={48}
                  stroke="#3D7BFF"
                  strokeWidth="1.2"
                />
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

interface CaseStudyViewProps {
  project: Project;
  onClose?: () => void;
  onNavigate?: (slug: string) => void;
}

export function CaseStudyContent({ project, onClose, onNavigate }: CaseStudyViewProps) {
  const idx = projects.findIndex((p) => p.slug === project.slug);
  const prevProject = projects[(idx - 1 + projects.length) % projects.length];
  const nextProject = projects[(idx + 1) % projects.length];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-metal-700 pb-6">
        <div>
          <p className="hud-label text-signal-soft">
            CASE STUDY {String(idx + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')} · {project.year}
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold uppercase tracking-wide text-pure sm:text-5xl">
            {project.title}
          </h2>
          <p className="mt-2 text-base text-silver-300">{project.subtitle}</p>
          <p className="mt-2 hud-label text-[10px] text-silver-300/80">
            ROLE: {project.role}
          </p>
        </div>

        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-metal-700 text-silver-300 transition hover:border-signal hover:text-pure"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : (
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 border border-metal-700 px-4 py-2 hud-label text-silver-100 transition hover:border-signal hover:text-pure"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back</span>
          </Link>
        )}
      </div>

      {/* Overview */}
      <div>
        <h3 className="hud-label text-signal-soft">OVERVIEW</h3>
        <p className="mt-2 max-w-3xl text-base leading-relaxed text-silver-100/90">
          {project.summary}
        </p>
      </div>

      {/* Problem & Approach */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="border border-metal-700 bg-ink/70 p-5">
          <h3 className="hud-label text-silver-300">PROBLEM</h3>
          <p className="mt-2 text-sm leading-relaxed text-silver-100/85">
            {project.problem}
          </p>
        </div>
        <div className="border border-metal-700 bg-ink/70 p-5">
          <h3 className="hud-label text-silver-300">APPROACH</h3>
          <p className="mt-2 text-sm leading-relaxed text-silver-100/85">
            {project.approach}
          </p>
        </div>
      </div>

      {/* Architecture Diagram SVG */}
      <div>
        <h3 className="mb-3 hud-label text-signal-soft">ARCHITECTURE FLOW</h3>
        <ArchitectureSvg nodes={project.architectureNodes} />
      </div>

      {/* Features & Challenges */}
      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-7">
          <h3 className="mb-3 hud-label text-silver-300">KEY FEATURES</h3>
          <ul className="space-y-2.5 text-sm leading-relaxed text-silver-100/90">
            {project.features.map((feat, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-signal" aria-hidden="true" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border border-metal-700 bg-ink/70 p-5 md:col-span-5">
          <h3 className="hud-label text-silver-300">CHALLENGES &amp; LEARNINGS</h3>
          <p className="mt-2 text-sm leading-relaxed text-silver-100/85">
            {project.challenges}
          </p>
        </div>
      </div>

      {/* Tech Stack */}
      <div>
        <h3 className="mb-3 hud-label text-silver-300">TECH STACK</h3>
        <ul className="flex flex-wrap gap-2">
          {project.stack.map((item) => (
            <li
              key={item}
              className="border border-metal-700 bg-metal-900 px-3 py-1 font-mono text-xs text-silver-100"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* External links — missing links are hidden, never faked */}
      {project.links.github || project.links.demo ? (
        <div className="flex flex-wrap gap-3 border-t border-metal-700 pt-6">
          {project.links.github ? (
            <a
              href={project.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 border border-signal bg-signal/15 px-5 py-2.5 hud-label text-pure transition hover:bg-signal hover:text-void"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              <span>GitHub Repository</span>
            </a>
          ) : null}
          {project.links.demo ? (
            <a
              href={project.links.demo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 border border-metal-500 px-5 py-2.5 hud-label text-pure transition hover:border-signal"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>Live Demo</span>
            </a>
          ) : null}
        </div>
      ) : null}

      {/* Previous / Next navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-metal-700 pt-6">
        {prevProject ? (
          onNavigate ? (
            <button
              type="button"
              onClick={() => onNavigate(prevProject.slug)}
              className="inline-flex min-h-[44px] items-center gap-2 hud-label text-silver-300 transition hover:text-pure"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Prev: {prevProject.title}</span>
            </button>
          ) : (
            <Link
              href={`/projects/${prevProject.slug}`}
              className="inline-flex min-h-[44px] items-center gap-2 hud-label text-silver-300 transition hover:text-pure"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Prev: {prevProject.title}</span>
            </Link>
          )
        ) : null}

        {nextProject ? (
          onNavigate ? (
            <button
              type="button"
              onClick={() => onNavigate(nextProject.slug)}
              className="inline-flex min-h-[44px] items-center gap-2 hud-label text-silver-300 transition hover:text-pure"
            >
              <span>Next: {nextProject.title}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <Link
              href={`/projects/${nextProject.slug}`}
              className="inline-flex min-h-[44px] items-center gap-2 hud-label text-silver-300 transition hover:text-pure"
            >
              <span>Next: {nextProject.title}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )
        ) : null}
      </div>
    </div>
  );
}

/**
 * Full-screen in-scene case-study dialog with Esc close, focus restore, and shallow URL update.
 */
export default function CaseStudyOverlay() {
  const selectedSlug = useSystemStore((s) => s.selectedProjectSlug);
  const setSelectedSlug = useSystemStore((s) => s.setSelectedProjectSlug);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const project = projects.find((p) => p.slug === selectedSlug) ?? null;

  useEffect(() => {
    if (!project) return undefined;

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      lastFocusedRef.current?.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.slug]);

  const handleClose = () => {
    liveMotion.dollyProjectIndex = -1;
    setSelectedSlug(null);
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/projects/')) {
      window.history.pushState({}, '', '/');
    }
  };

  const handleNavigate = (slug: string) => {
    const idx = projects.findIndex((p) => p.slug === slug);
    liveMotion.dollyProjectIndex = idx;
    setSelectedSlug(slug);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', `/projects/${slug}`);
    }
  };

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} case study`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[80] overflow-y-auto bg-void/90 px-4 py-16 backdrop-blur-xl sm:px-8"
        >
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 12, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-4xl border border-metal-700 bg-ink p-6 sm:p-10"
          >
            <CaseStudyContent
              project={project}
              onClose={handleClose}
              onNavigate={handleNavigate}
            />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
