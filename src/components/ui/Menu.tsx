'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { siteConfig } from '@/content/site';
import { useSystemStore } from '@/lib/store';
import { scrollToSection } from '@/lib/scroll';
import type { QualityPreference } from '@/lib/quality';
import type { ChapterId } from '@/lib/schemas';

function ChapterPreviewThumb({ id }: { id: ChapterId }) {
  return (
    <svg
      viewBox="0 0 120 64"
      fill="none"
      aria-hidden="true"
      className="h-14 w-24 shrink-0 border border-metal-700 bg-void"
    >
      {id === 'boot' ? (
        <>
          <line x1="12" y1="32" x2="108" y2="32" stroke="#3D7BFF" strokeWidth="1.2" />
          <circle cx="60" cy="32" r="2.5" fill="#8FB4FF" />
        </>
      ) : null}
      {id === 'core' ? (
        <>
          <circle cx="60" cy="32" r="22" stroke="#323B48" strokeWidth="0.9" />
          <circle cx="60" cy="32" r="14" stroke="#3D7BFF" strokeWidth="0.9" />
          <polygon points="60,16 74,32 60,48 46,32" stroke="#AEB8C6" strokeWidth="0.9" />
          <circle cx="60" cy="32" r="3" fill="#3D7BFF" />
        </>
      ) : null}
      {id === 'about' ? (
        <>
          <rect x="34" y="14" width="52" height="5" stroke="#AEB8C6" strokeWidth="0.8" />
          <rect x="34" y="24" width="52" height="5" stroke="#3D7BFF" strokeWidth="0.9" />
          <rect x="34" y="34" width="52" height="5" stroke="#AEB8C6" strokeWidth="0.8" />
          <rect x="34" y="44" width="52" height="5" stroke="#323B48" strokeWidth="0.8" />
        </>
      ) : null}
      {id === 'skills' ? (
        <>
          <ellipse cx="60" cy="32" rx="36" ry="12" stroke="#3D7BFF" strokeWidth="0.8" />
          <ellipse cx="60" cy="32" rx="22" ry="18" stroke="#323B48" strokeWidth="0.8" />
          <circle cx="28" cy="28" r="2.5" fill="#DCE3EC" />
          <circle cx="86" cy="24" r="2.5" fill="#3D7BFF" />
          <circle cx="64" cy="48" r="2.5" fill="#AEB8C6" />
        </>
      ) : null}
      {id === 'projects' ? (
        <>
          <rect x="20" y="22" width="20" height="22" stroke="#323B48" strokeWidth="0.9" />
          <rect x="50" y="16" width="20" height="28" stroke="#3D7BFF" strokeWidth="1.1" />
          <rect x="80" y="22" width="20" height="22" stroke="#323B48" strokeWidth="0.9" />
          <line x1="8" y1="48" x2="112" y2="48" stroke="#1B212B" strokeWidth="1" />
        </>
      ) : null}
      {id === 'journey' ? (
        <>
          <circle cx="60" cy="32" r="26" stroke="#323B48" strokeWidth="0.8" />
          <circle cx="60" cy="32" r="18" stroke="#AEB8C6" strokeWidth="0.8" />
          <circle cx="60" cy="32" r="10" stroke="#3D7BFF" strokeWidth="1" />
          <line x1="60" y1="4" x2="60" y2="60" stroke="#3D7BFF" strokeOpacity="0.4" strokeWidth="0.7" />
        </>
      ) : null}
      {id === 'contact' ? (
        <>
          <path d="M36 42 Q60 18 84 42" stroke="#AEB8C6" strokeWidth="1" />
          <line x1="60" y1="30" x2="60" y2="16" stroke="#3D7BFF" strokeWidth="1" />
          <circle cx="60" cy="16" r="2.5" fill="#3D7BFF" />
          <circle cx="60" cy="16" r="9" stroke="#3D7BFF" strokeOpacity="0.4" strokeWidth="0.7" />
        </>
      ) : null}
    </svg>
  );
}

interface MenuProps {
  onQualityChange: (pref: QualityPreference) => void;
}

const QUALITY_OPTIONS: { id: QualityPreference; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'high', label: 'High' },
  { id: 'low', label: 'Low' },
  { id: 'lite', label: 'Lite' },
];

export default function Menu({ onQualityChange }: MenuProps) {
  const menuOpen = useSystemStore((s) => s.menuOpen);
  const setMenuOpen = useSystemStore((s) => s.setMenuOpen);
  const chapter = useSystemStore((s) => s.chapter);
  const qualityPreference = useSystemStore((s) => s.qualityPreference);
  const qualityTier = useSystemStore((s) => s.qualityTier);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen, setMenuOpen]);

  const navigate = (sectionId: ChapterId) => {
    setMenuOpen(false);
    scrollToSection(sectionId);
  };

  return (
    <AnimatePresence>
      {menuOpen ? (
        <motion.div
          id="chapter-menu-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Chapter navigation and quality settings"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[70] flex flex-col justify-between overflow-y-auto bg-void/95 px-6 pb-8 pt-24 backdrop-blur-xl sm:px-12"
        >
          <div className="mx-auto w-full max-w-6xl">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-metal-700 pb-4">
              <div>
                <p className="hud-label text-signal-soft">SYSTEM DIRECTORY</p>
                <p className="mt-1 font-display text-2xl font-medium uppercase tracking-wider text-pure sm:text-3xl">
                  CHAPTERS 00 – 06
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="inline-flex min-h-[42px] items-center gap-2.5 border border-metal-500/80 bg-ink px-4 py-2 hud-label text-pure transition hover:border-signal hover:bg-signal/15"
              >
                <span>CLOSE</span>
                <span className="hidden text-silver-300/80 sm:inline">(ESC)</span>
                <X className="h-4 w-4 text-silver-300" aria-hidden="true" />
              </button>
            </div>

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {siteConfig.chapters.map((item) => {
                const isActive = chapter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`group flex items-center gap-4 border p-3.5 text-left transition ${
                      isActive
                        ? 'border-signal bg-signal/10'
                        : 'border-metal-700/80 bg-ink/70 hover:border-silver-300/60'
                    }`}
                  >
                    <ChapterPreviewThumb id={item.id} />
                    <div className="min-w-0 flex-1">
                      <p className="hud-label text-[11px] text-silver-300">
                        {item.index} · {item.space}
                      </p>
                      <p className="mt-1 font-display text-xl font-medium uppercase tracking-wide text-pure">
                        {item.label}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quality selector persisted in localStorage */}
            <div className="mt-10 border-t border-metal-700 pt-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="hud-label text-pure">RENDER QUALITY</p>
                  <p className="mt-1 text-xs text-silver-300">
                    Active tier: <span className="font-mono uppercase text-signal-soft">{qualityTier}</span>.
                    Saved locally in your browser.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2" role="group" aria-label="Render quality selector">
                  {QUALITY_OPTIONS.map((option) => {
                    const active = qualityPreference === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => onQualityChange(option.id)}
                        aria-pressed={active}
                        className={`min-h-[40px] border px-4 py-2 hud-label transition ${
                          active
                            ? 'border-signal bg-signal/15 text-pure'
                            : 'border-metal-700 bg-ink text-silver-300 hover:border-silver-300'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
