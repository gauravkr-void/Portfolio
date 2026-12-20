'use client';

import { siteConfig } from '@/content/site';
import { useSystemStore } from '@/lib/store';
import { scrollToSection } from '@/lib/scroll';

/**
 * Clickable vertical chapter progress rail along the right viewport edge.
 */
export default function ChapterRail() {
  const chapter = useSystemStore((s) => s.chapter);
  const scrollProgress = useSystemStore((s) => s.scrollProgress);

  const visibleChapters = siteConfig.chapters.filter((c) => c.id !== 'boot');

  return (
    <nav
      aria-label="Chapter progress navigation"
      className="pointer-events-auto fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 lg:flex xl:right-6"
    >
      {/* Continuous hairline progress line */}
      <div className="relative flex flex-col items-end gap-3.5 py-2 pr-3">
        <div
          aria-hidden="true"
          className="absolute bottom-2 right-0 top-2 w-px bg-metal-700"
        >
          <div
            className="w-px bg-signal transition-[height] duration-150"
            style={{ height: `${Math.round(scrollProgress * 100)}%` }}
          />
        </div>

        {visibleChapters.map((item) => {
          const isActive = chapter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              aria-current={isActive ? 'step' : undefined}
              aria-label={`Jump to chapter ${item.index}: ${item.label}`}
              className="group flex min-h-[24px] items-center gap-2 text-right transition-colors"
            >
              <span
                className={`pointer-events-none whitespace-nowrap border px-2 py-0.5 hud-label text-[10px] transition-opacity ${
                  isActive
                    ? 'border-signal/60 bg-ink text-pure opacity-100 shadow-sm'
                    : 'border-metal-700 bg-ink text-silver-300 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                }`}
              >
                {item.index} {item.label}
              </span>
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full transition ${
                  isActive
                    ? 'bg-signal shadow-[0_0_8px_rgba(61,123,255,0.9)]'
                    : 'bg-metal-500 group-hover:bg-silver-300'
                }`}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
