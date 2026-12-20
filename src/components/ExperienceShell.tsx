'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Github, Linkedin, Mail, ArrowUp } from 'lucide-react';
import { profile } from '@/content/profile';
import { SKILL_CATEGORIES, skills } from '@/content/skills';
import { projects } from '@/content/projects';
import { timeline } from '@/content/timeline';
import { socials } from '@/content/socials';
import { siteConfig } from '@/content/site';
import { initSmoothScroll, destroySmoothScroll, scrollToProgress } from '@/lib/scroll';
import { liveMotion, useSystemStore } from '@/lib/store';
import { useQualityTier } from '@/hooks/useQualityTier';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import SkipLinks from '@/components/a11y/SkipLinks';
import ContentFallback from '@/components/a11y/ContentFallback';
import Loader from '@/components/ui/Loader';
import Hud from '@/components/ui/Hud';
import Menu from '@/components/ui/Menu';
import ChapterRail from '@/components/ui/ChapterRail';
import Cursor from '@/components/ui/Cursor';
import ScrollIndicator from '@/components/ui/ScrollIndicator';
import SectionShell from '@/components/ui/SectionShell';
import ProjectCard from '@/components/ui/ProjectCard';
import CaseStudyOverlay from '@/components/ui/CaseStudy';
import Timeline from '@/components/ui/Timeline';
import ContactForm from '@/components/ui/ContactForm';

// Dynamically import the Three.js/R3F canvas bundle with ssr:false
// so semantic HTML paints first before WebGL initializes.
const Experience = dynamic(() => import('@/components/canvas/Experience'), {
  ssr: false,
  loading: () => null,
});

export default function ExperienceShell() {
  const reducedMotion = useReducedMotion();
  const { qualityTier, updatePreference } = useQualityTier();

  const [canvasReady, setCanvasReady] = useState(false);
  const bootComplete = useSystemStore((s) => s.bootComplete);
  const skillFilter = useSystemStore((s) => s.skillFilter);
  const setSkillFilter = useSystemStore((s) => s.setSkillFilter);
  const selectedSkillId = useSystemStore((s) => s.selectedSkillId);
  const setSelectedSkillId = useSystemStore((s) => s.setSelectedSkillId);
  const skillsViewMode = useSystemStore((s) => s.skillsViewMode);
  const setSkillsViewMode = useSystemStore((s) => s.setSkillsViewMode);
  const activeLayerId = useSystemStore((s) => s.activeLayerId);
  const setActiveLayerId = useSystemStore((s) => s.setActiveLayerId);
  const focusedProjectIndex = useSystemStore((s) => s.focusedProjectIndex);
  const setSelectedProjectSlug = useSystemStore((s) => s.setSelectedProjectSlug);
  const debugOpen = useSystemStore((s) => s.debugOpen);
  const setDebugOpen = useSystemStore((s) => s.setDebugOpen);
  const scrollProgress = useSystemStore((s) => s.scrollProgress);

  const selectedSkill = skills.find((s) => s.id === selectedSkillId) ?? null;
  const activeLayer =
    profile.layerDefinitions.find((l) => l.id === activeLayerId) ?? null;
  const visibleSkills =
    skillFilter === 'all' ? skills : skills.filter((s) => s.category === skillFilter);

  // Schedule WebGL canvas mount after initial paint
  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (win.requestIdleCallback) {
      win.requestIdleCallback(() => setCanvasReady(true), { timeout: 600 });
    } else {
      const id = window.setTimeout(() => setCanvasReady(true), 80);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, []);

  // Initialize Lenis + GSAP sync & normalize scroll -> [0, 1]
  useEffect(() => {
    initSmoothScroll(reducedMotion);
    liveMotion.lastInteractionMs = performance.now();

    const updateProgress = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      liveMotion.targetProgress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      liveMotion.lastInteractionMs = performance.now();

      // Sync active chapter strictly from real DOM section positions
      const threshold = window.innerHeight * 0.42;
      const domChapters = siteConfig.chapters.filter((c) => c.id !== 'boot');
      let active = domChapters[0]!;
      for (let i = 0; i < domChapters.length; i++) {
        const ch = domChapters[i]!;
        const el = document.getElementById(ch.id);
        if (el && el.getBoundingClientRect().top <= threshold) {
          active = ch;
        }
      }
      const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        active = domChapters[domChapters.length - 1]!;
      }
      const store = useSystemStore.getState();
      if (store.chapter !== active.id) {
        store.setChapter(active.id, Number(active.index));
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      liveMotion.pointerX = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      liveMotion.pointerY = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      liveMotion.lastInteractionMs = performance.now();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      // Debug rail overlay toggle (Shift+D)
      if (event.shiftKey && event.key.toLowerCase() === 'd') {
        setDebugOpen(!useSystemStore.getState().debugOpen);
      }
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('keydown', onKeyDown);
      destroySmoothScroll();
    };
  }, [reducedMotion, setDebugOpen]);

  // Keep browser Back/Forward synced with shallow /projects/[slug] overlay URL
  useEffect(() => {
    const onPopState = () => {
      if (window.location.pathname.startsWith('/projects/')) {
        const slug = window.location.pathname.replace('/projects/', '').split('/')[0] ?? '';
        setSelectedProjectSlug(slug || null);
      } else {
        liveMotion.dollyProjectIndex = -1;
        setSelectedProjectSlug(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [setSelectedProjectSlug]);

  const handleOpenProject = (slug: string) => {
    const idx = projects.findIndex((p) => p.slug === slug);
    liveMotion.dollyProjectIndex = idx;
    setSelectedProjectSlug(slug);
    window.history.pushState({}, '', `/projects/${slug}`);
  };

  return (
    <div className="relative min-h-[100svh] bg-void text-silver-100">
      <SkipLinks />
      <Loader />
      <Cursor />

      {/* Backdrop: static poster in Lite mode, single persistent WebGL canvas otherwise */}
      {qualityTier === 'lite' ? (
        <ContentFallback />
      ) : (
        <>
          <ContentFallback />
          {canvasReady ? (
            <Experience tier={qualityTier} reducedMotion={reducedMotion} />
          ) : null}
        </>
      )}

      {/* Stronger global scrim so text always pops clearly over 3D geometry */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] bg-gradient-to-b from-void/70 via-void/35 to-void/80"
      />

      {/* Persistent HUD chrome */}
      <Hud />
      <Menu onQualityChange={updatePreference} />
      <ChapterRail />
      <CaseStudyOverlay />

      {/* Optional developer rail debug overlay (Shift + D) */}
      {debugOpen ? (
        <div
          aria-live="polite"
          className="fixed left-4 top-20 z-[60] border border-signal bg-ink/90 p-3 font-mono text-[10px] uppercase tracking-wider text-pure"
        >
          <p className="text-signal-soft">RAIL DEBUG (SHIFT+D)</p>
          <p className="mt-1">PROGRESS: {(scrollProgress * 100).toFixed(2)}%</p>
          <p>TIER: {qualityTier}</p>
          <p>BOOT: {bootComplete ? 'DONE' : 'ACTIVE'}</p>
        </div>
      ) : null}

      {/* Full semantic HTML chapters layered cleanly over the persistent WebGL canvas */}
      <main id="main-content" className="relative z-10">
        {/* CHAPTER 01 — CORE (HERO: Balanced left copy, Right-side 3D Lattice Core) */}
        <section
          id="core"
          aria-labelledby="hero-heading"
          className="relative flex min-h-[100svh] flex-col justify-between px-5 pb-14 pt-28 sm:px-10 sm:pb-16 lg:pl-20 lg:pr-12 xl:pl-28"
        >
          <div className="flex w-full flex-1 flex-col justify-between">
            <p className="hud-label text-xs text-silver-300 text-left">
              01 · LATTICE CORE · {profile.location}
            </p>

            <div className="my-auto flex max-w-2xl flex-col items-start text-left">
              <h1 id="hero-heading" className="hero-display text-left">
                {profile.firstName.split('').map((char, idx) => (
                  <span key={`${char}-${idx}`} className="inline-block overflow-hidden align-bottom">
                    <motion.span
                      className="inline-block"
                      initial={reducedMotion ? false : { y: '110%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{
                        duration: 0.95,
                        delay: reducedMotion ? 0 : 0.1 + idx * 0.05,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      {char}
                    </motion.span>
                  </span>
                ))}
              </h1>

              <motion.p
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: reducedMotion ? 0 : 0.5 }}
                className="mt-6 hud-label text-sm text-pure sm:text-base"
              >
                {profile.heroLines[0]}
              </motion.p>

              <motion.p
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: reducedMotion ? 0 : 0.9 }}
                className="mt-2 hud-label text-xs text-signal-soft sm:text-sm"
              >
                {profile.heroLines[1]}
              </motion.p>
            </div>

            <div className="flex items-end justify-start">
              <ScrollIndicator />
            </div>
          </div>
        </section>

        {/* CHAPTER 02 — ABOUT ("Observation Chamber") */}
        <SectionShell
          id="about"
          labelId="about-heading"
          index="02"
          eyebrow="About · Observation Chamber"
          title={profile.aboutHeading}
        >
          <div className="grid gap-5 lg:grid-cols-12 lg:items-stretch">
            <div className="flex h-full flex-col gap-4 lg:col-span-6">
              <div className="hud-frame flex flex-1 flex-col justify-center space-y-3 p-4 sm:p-5">
                {profile.aboutParagraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-sm leading-relaxed text-silver-100"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Architecture layer interactive buttons (mirrors 3D Layer Stack) */}
              <div className="hud-frame p-4 sm:p-5">
                <p className="hud-label text-xs text-silver-300">
                  SYSTEM LAYER STACK (SELECT TO INSPECT)
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {profile.layerDefinitions.map((layer) => {
                    const active = activeLayerId === layer.id;
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        onClick={() => setActiveLayerId(active ? null : layer.id)}
                        aria-pressed={active}
                        className={`min-h-[40px] border px-2.5 py-2 hud-label text-xs transition ${
                          active
                            ? 'border-signal bg-signal/15 text-pure'
                            : 'border-metal-700 bg-void/70 text-silver-300 hover:border-silver-300'
                        }`}
                      >
                        {layer.label}
                      </button>
                    );
                  })}
                </div>
                {activeLayer ? (
                  <p className="mt-3 border-t border-metal-700 pt-3 text-sm leading-relaxed text-silver-100">
                    <strong className="font-mono text-signal-soft">{activeLayer.label}:</strong>{' '}
                    {activeLayer.definition}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Right column: Portrait & monospace physical spec table */}
            <div className="lg:col-span-6">
              <div className="hud-frame flex h-full flex-col justify-between p-5 sm:p-6">
                {profile.photoPath ? (
                  <div className="mb-4 flex flex-col gap-4 border-b border-metal-700 pb-4 sm:flex-row sm:items-center sm:gap-5">
                    <div className="h-20 w-20 shrink-0 overflow-hidden border border-metal-500/90 bg-ink ring-1 ring-signal/25 sm:h-24 sm:w-24">
                      <img
                        src={profile.photoPath}
                        alt={`Portrait of ${profile.fullName}`}
                        className="h-full w-full object-cover contrast-[1.06]"
                      />
                    </div>
                    <div>
                      <p className="font-display text-xl font-semibold uppercase tracking-wide text-pure sm:text-2xl">
                        {profile.fullName}
                      </p>
                      <p className="mt-1 hud-label text-xs text-signal-soft">
                        B.TECH CSE · 2024 – 2028
                      </p>
                      <p className="mt-1 text-sm text-silver-300">
                        {profile.location}
                      </p>
                    </div>
                  </div>
                ) : null}

                <dl className="flex flex-1 flex-col justify-between divide-y divide-metal-700/80">
                  {profile.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-baseline justify-between gap-4 py-2"
                    >
                      <dt className="hud-label text-[11px] text-silver-300">
                        {spec.label}
                      </dt>
                      <dd className="text-right font-mono text-xs text-pure sm:text-sm">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </SectionShell>

        {/* CHAPTER 03 — SKILLS (Minimal, calm, zero floating box clutter) */}
        <SectionShell
          id="skills"
          labelId="skills-heading"
          index="03"
          eyebrow="Skills · Technical Stack"
          title="Technical Universe."
        >
          <div className="space-y-8">
            {/* Minimal underline filter bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-metal-700/80 pb-3">
              <div
                role="group"
                aria-label="Filter skills by category"
                className="flex flex-wrap items-center gap-6"
              >
                <button
                  type="button"
                  onClick={() => {
                    setSkillFilter('all');
                    setSelectedSkillId(null);
                  }}
                  aria-pressed={skillFilter === 'all'}
                  className={`relative pb-2 hud-label text-xs transition ${
                    skillFilter === 'all'
                      ? 'text-pure'
                      : 'text-silver-300 hover:text-pure'
                  }`}
                >
                  All
                  {skillFilter === 'all' ? (
                    <span
                      className="absolute inset-x-0 -bottom-[13px] h-0.5 bg-signal"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>

                {SKILL_CATEGORIES.map((cat) => {
                  const active = skillFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSkillFilter(cat.id);
                        setSelectedSkillId(null);
                      }}
                      aria-pressed={active}
                      className={`relative pb-2 hud-label text-xs transition ${
                        active
                          ? 'text-pure'
                          : 'text-silver-300 hover:text-pure'
                      }`}
                    >
                      {cat.label}
                      {active ? (
                        <span
                          className="absolute inset-x-0 -bottom-[13px] h-0.5 bg-signal"
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  setSkillsViewMode(skillsViewMode === '3d' ? 'list' : '3d')
                }
                aria-pressed={skillsViewMode === 'list'}
                className="pb-2 hud-label text-xs text-silver-300 transition hover:text-signal-soft"
              >
                {skillsViewMode === 'list' ? 'Compact View' : 'Detailed List'}
              </button>
            </div>

            {skillsViewMode === 'list' ? (
              <ul
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                aria-label="Detailed skills list"
              >
                {visibleSkills.map((skill) => (
                  <li key={skill.id} className="hud-frame p-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display text-lg font-medium uppercase text-pure">
                        {skill.name}
                      </p>
                      <span className="hud-label text-[10px] text-signal-soft">
                        {skill.level}
                      </span>
                    </div>
                    {skill.note ? (
                      <p className="mt-2 text-sm leading-relaxed text-silver-300">
                        {skill.note}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              /* Clean, compact 4-column typographic layout leaving generous 3D canvas around it */
              <div className="hud-frame p-5 sm:p-6">
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {SKILL_CATEGORIES.filter(
                    (cat) => skillFilter === 'all' || skillFilter === cat.id
                  ).map((cat) => {
                    const catSkills = skills.filter((s) => s.category === cat.id);
                    return (
                      <div key={cat.id} className="space-y-4">
                        <p className="border-b border-metal-700/80 pb-2.5 hud-label text-xs text-signal-soft">
                          {cat.label}
                        </p>
                        <ul className="space-y-1.5" aria-label={cat.label}>
                          {catSkills.map((skill) => {
                            const active = selectedSkillId === skill.id;
                            return (
                              <li key={skill.id}>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSelectedSkillId(active ? null : skill.id)
                                  }
                                  className={`group flex w-full items-center justify-between text-left text-sm transition ${
                                    active
                                      ? 'font-semibold text-pure'
                                      : 'text-silver-100 hover:text-pure'
                                  }`}
                                >
                                  <span>{skill.name}</span>
                                  <span
                                    aria-hidden="true"
                                    className={`h-1.5 w-1.5 rounded-full transition ${
                                      active
                                        ? 'bg-signal'
                                        : 'bg-metal-500/60 group-hover:bg-signal/70'
                                    }`}
                                  />
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    );
                  })}
                </div>

                {/* Single quiet inline note bar only when a skill is selected */}
                {selectedSkill ? (
                  <div
                    role="status"
                    className="mt-8 flex flex-wrap items-baseline justify-between gap-4 border-t border-metal-700 pt-5"
                  >
                    <p className="text-[15px] text-silver-100">
                      <span className="font-mono text-xs uppercase tracking-wider text-signal-soft">
                        {selectedSkill.name} · {selectedSkill.level}
                      </span>
                      {selectedSkill.note ? (
                        <span className="ml-3 text-silver-300">
                          — {selectedSkill.note}
                        </span>
                      ) : null}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelectedSkillId(null)}
                      className="hud-label text-[11px] text-silver-300 hover:text-pure"
                    >
                      Clear
                    </button>
                  </div>
                ) : (
                  <p className="mt-8 border-t border-metal-700/80 pt-4 text-sm text-silver-300">
                    Select any skill to view notes &amp; project usage.
                  </p>
                )}
              </div>
            )}
          </div>
        </SectionShell>

        {/* CHAPTER 04 — PROJECTS ("The Hangar") */}
        <SectionShell
          id="projects"
          labelId="projects-heading"
          index="04"
          eyebrow="Projects · The Hangar"
          title="Selected Systems & Modules."
        >
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:items-stretch">
            {projects.map((project, idx) => (
              <ProjectCard
                key={project.slug}
                project={project}
                index={idx}
                total={projects.length}
                active={idx === focusedProjectIndex}
                onOpen={handleOpenProject}
              />
            ))}
          </div>
        </SectionShell>

        {/* CHAPTER 05 — EDUCATION & CERTIFICATIONS (clean 2-part split) */}
        <SectionShell
          id="journey"
          labelId="journey-heading"
          index="05"
          eyebrow="Education & Certifications"
          title="Background & Credentials."
        >
          <Timeline entries={timeline} />
        </SectionShell>

        {/* CHAPTER 06 — CONTACT ("Signal") */}
        <SectionShell
          id="contact"
          labelId="contact-heading"
          index="06"
          eyebrow="Contact · Signal Array"
          title={profile.contactHeadline}
        >
          <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
            <div className="flex h-full flex-col justify-between gap-4 lg:col-span-5">
              <p className="max-w-md text-base leading-relaxed text-silver-100">
                {profile.contactSubtext}
              </p>

              <div className="grid gap-3 sm:grid-cols-2 lg:flex lg:flex-1 lg:flex-col lg:justify-between">
                {socials.map((social) => {
                  const Icon =
                    social.id === 'github'
                      ? Github
                      : social.id === 'linkedin'
                      ? Linkedin
                      : Mail;
                  return (
                    <a
                      key={social.id}
                      href={social.href}
                      target={social.external ? '_blank' : undefined}
                      rel={social.external ? 'noopener noreferrer' : undefined}
                      className="group flex min-h-[54px] items-center justify-between border border-metal-700 bg-ink px-5 py-3.5 transition hover:border-signal hover:bg-signal hover:text-void"
                    >
                      <span className="inline-flex items-center gap-3 hud-label text-pure">
                        <Icon className="h-4 w-4 text-signal-soft" aria-hidden="true" />
                        <span>{social.label}</span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="text-silver-300 transition group-hover:translate-x-1 group-hover:text-pure"
                      >
                        →
                      </span>
                    </a>
                  );
                })}

                <a
                  href={profile.resumePath}
                  download="Gaurav_Kumar_Resume.pdf"
                  className="group flex min-h-[54px] items-center justify-between border border-signal/70 bg-ink px-5 py-3.5 transition hover:bg-signal hover:text-void"
                >
                  <span className="inline-flex items-center gap-3 hud-label text-pure group-hover:text-void">
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download Resume</span>
                  </span>
                  <span aria-hidden="true" className="text-pure group-hover:text-void">
                    ↓
                  </span>
                </a>
              </div>
            </div>

            <div className="flex flex-col lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </SectionShell>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-metal-700/70 bg-void/90 px-4 pb-12 pt-6 sm:px-8 lg:px-14">
        <div className="mx-auto flex max-w-shell flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="hud-label text-[10px] text-silver-300">
            © {new Date().getFullYear()} {siteConfig.copyrightHolder} · {profile.location}
          </p>

          <button
            type="button"
            onClick={() => scrollToProgress(0)}
            className="inline-flex min-h-[40px] items-center gap-2 border border-metal-700 px-4 py-2 hud-label text-[10px] text-silver-300 transition hover:border-signal hover:text-pure"
          >
            <span>BACK TO TOP</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </footer>
    </div>
  );
}
