'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { formatKolkataTime } from '@/lib/perf';
import { siteConfig } from '@/content/site';
import { profile } from '@/content/profile';
import { useSystemStore } from '@/lib/store';
import { scrollToProgress } from '@/lib/scroll';

/**
 * Fixed minimal chrome & truthful corner monospace telemetry HUD.
 * - Top-left: name mark + active chapter readout
 * - Top-right: MENU button
 * - Bottom-left: live Kolkata IST time + quality tier + FPS in dev
 * - Bottom-right: real scroll progress % + camera depth Z
 */
export default function Hud() {
  const chapter = useSystemStore((s) => s.chapter);
  const bootComplete = useSystemStore((s) => s.bootComplete);
  const scrollProgress = useSystemStore((s) => s.scrollProgress);
  const qualityTier = useSystemStore((s) => s.qualityTier);
  const cameraDepthZ = useSystemStore((s) => s.cameraDepthZ);
  const measuredFps = useSystemStore((s) => s.measuredFps);
  const menuOpen = useSystemStore((s) => s.menuOpen);
  const toggleMenu = useSystemStore((s) => s.toggleMenu);
  const theme = useSystemStore((s) => s.theme);
  const setTheme = useSystemStore((s) => s.setTheme);

  const [istTime, setIstTime] = useState('--:--:--');

  useEffect(() => {
    const saved = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    setTheme(saved);
  }, [setTheme]);

  const handleToggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem('gk-system-theme', next);
    } catch {
      // Ignore storage errors.
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'light' ? '#eef2f7' : '#020306');
  };

  useEffect(() => {
    const update = () => setIstTime(formatKolkataTime(new Date()));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  const effectiveChapterId = chapter === 'boot' && bootComplete ? 'core' : chapter;
  const currentChapter =
    siteConfig.chapters.find((c) => c.id === effectiveChapterId) ?? siteConfig.chapters[1]!;

  return (
    <>
      {/* Screen-reader polite chapter announcer */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        Chapter {currentChapter.index}: {currentChapter.label} — {currentChapter.space}
      </div>

      {/* Fixed minimal top header with soft dark fade scrim for crisp legibility */}
      <header
        className="pointer-events-none fixed inset-x-0 top-0 z-[75] flex items-center justify-between bg-gradient-to-b from-void/95 via-void/70 to-transparent px-4 py-4 sm:px-8 sm:py-5"
        style={{ paddingTop: 'max(1rem, var(--safe-top))' }}
      >
        <div className="pointer-events-auto flex items-center gap-4">
          <button
            type="button"
            onClick={() => scrollToProgress(0)}
            className="group flex items-center gap-2.5 text-left"
            aria-label="Return to top"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center border border-metal-500/80 bg-ink/80 font-mono text-[10px] font-semibold tracking-wider text-pure transition group-hover:border-signal">
              {profile.monogram}
            </span>
            <span className="hidden hud-label text-pure sm:inline">
              {siteConfig.shortTitle}
            </span>
          </button>

          <span className="hidden h-3 w-px bg-metal-700 md:inline-block" aria-hidden="true" />
          <span className="hidden hud-label text-silver-300 md:inline">
            {currentChapter.index} / {currentChapter.label}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Day mode' : 'Switch to Night mode'}
            title={theme === 'dark' ? 'Switch to Day mode' : 'Switch to Night mode'}
            className="flex min-h-[42px] items-center gap-2 border border-metal-500/80 bg-ink/90 px-3.5 py-2 hud-label text-pure transition hover:border-signal hover:text-signal-soft"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-signal-soft" aria-hidden="true" />
                <span className="hidden sm:inline">DAY</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-signal-soft" aria-hidden="true" />
                <span className="hidden sm:inline">NIGHT</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-controls="chapter-menu-overlay"
            className="flex min-h-[42px] items-center gap-2.5 border border-metal-500/80 bg-ink/90 px-4 py-2 hud-label text-pure transition hover:border-signal hover:text-signal-soft"
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${menuOpen ? 'bg-signal' : 'bg-silver-300'}`}
            />
            <span>{menuOpen ? 'CLOSE' : 'MENU'}</span>
          </button>
        </div>
      </header>

      {/* Truthful bottom corner telemetry readouts with dark scrim so cards never clash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 hidden items-end justify-between bg-gradient-to-t from-void/95 via-void/60 to-transparent px-4 pb-3.5 pt-8 sm:flex sm:px-8"
        style={{ paddingBottom: 'max(0.85rem, var(--safe-bottom))' }}
      >
        <div className="flex items-center gap-3.5 hud-label text-[11px] text-silver-300">
          <span>IST {istTime}</span>
          <span className="text-metal-500">·</span>
          <span>
            TIER <strong className="font-semibold text-pure">{qualityTier}</strong>
          </span>
          {qualityTier !== 'lite' ? (
            <>
              <span className="text-metal-500">·</span>
              <span className="text-pure">{measuredFps} FPS</span>
            </>
          ) : null}
        </div>

        <div className="flex items-center gap-3.5 hud-label text-[11px] text-silver-300">
          <span>
            DEPTH Z <strong className="font-semibold text-pure">{cameraDepthZ.toFixed(1)}</strong>
          </span>
          <span className="text-metal-500">·</span>
          <span className="min-w-[46px] text-right font-semibold text-pure">
            {String(Math.round(scrollProgress * 100)).padStart(3, '0')}%
          </span>
        </div>
      </div>
    </>
  );
}
