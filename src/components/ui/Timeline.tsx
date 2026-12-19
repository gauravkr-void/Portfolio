'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import type { TimelineEntry } from '@/lib/schemas';

interface TimelineProps {
  entries: TimelineEntry[];
}

/**
 * Clean 2-column split:
 * - Left: Education ONLY (B.Tech CSE 8.1 CGPA, Paramount Academy 75%, Sant Pathik Vidyalaya 81%)
 * - Right: Certifications & Experience (expandable rows)
 */
export default function Timeline({ entries }: TimelineProps) {
  const educationEntries = entries.filter((e) => e.kind === 'education');
  const certAndExpEntries = entries.filter(
    (e) => e.kind === 'experience' || e.kind === 'milestone'
  );
  const [expandedId, setExpandedId] = useState<string | null>(
    certAndExpEntries[0]?.id ?? null
  );

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:items-stretch">
      {/* LEFT: EDUCATION ONLY */}
      <div className="flex flex-col">
        <div className="mb-4 flex items-center justify-between border-b border-metal-700 pb-3">
          <h3 className="hud-label text-sm text-signal-soft">EDUCATION</h3>
          <span className="hud-label text-[11px] text-silver-300">
            0{educationEntries.length} RECORDS
          </span>
        </div>

        <ol className="flex flex-1 flex-col gap-4" aria-label="Education history">
          {educationEntries.map((entry) => {
            const scoreBadge = entry.tags[0] ?? '';
            return (
              <li
                key={entry.id}
                className="hud-frame flex flex-1 flex-col justify-between p-6 sm:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="hud-label text-[11px] text-silver-300">
                      {entry.date}
                    </p>
                    <h4 className="mt-2 font-display text-xl font-semibold tracking-wide text-pure sm:text-2xl">
                      {entry.title}
                    </h4>
                    {entry.org ? (
                      <p className="mt-1 text-sm text-signal-soft">{entry.org}</p>
                    ) : null}
                  </div>

                  {scoreBadge ? (
                    <span className="shrink-0 border border-signal/60 bg-signal/15 px-3 py-1.5 font-mono text-sm font-semibold text-pure">
                      {scoreBadge}
                    </span>
                  ) : null}
                </div>

                {entry.detail ? (
                  <p className="mt-4 text-base leading-relaxed text-silver-100">
                    {entry.detail}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>

      {/* RIGHT: CERTIFICATIONS & EXPERIENCE */}
      <div className="flex flex-col">
        <div className="mb-4 flex items-center justify-between border-b border-metal-700 pb-3">
          <h3 className="hud-label text-sm text-signal-soft">
            CERTIFICATIONS &amp; EXPERIENCE
          </h3>
          <span className="hud-label text-[11px] text-silver-300">
            0{certAndExpEntries.length} ITEMS
          </span>
        </div>

        <ol
          className="flex flex-1 flex-col gap-4"
          aria-label="Certifications and experience"
        >
          {certAndExpEntries.map((entry) => {
            const isExpanded = expandedId === entry.id;
            const panelId = `timeline-detail-${entry.id}`;
            const isExp = entry.kind === 'experience';

            return (
              <li
                key={entry.id}
                className={`hud-frame transition ${
                  isExpanded ? 'border-signal/60' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  className="flex min-h-[76px] w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5 hud-label text-[11px]">
                      <span className="text-signal-soft">{entry.date}</span>
                      <span className="border border-metal-700 px-2 py-0.5 text-[10px] text-silver-300">
                        {isExp ? 'EXPERIENCE' : 'CERTIFICATION'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-lg font-semibold text-pure">
                      {entry.title}
                    </p>
                    {entry.org ? (
                      <p className="mt-0.5 text-[0.95rem] text-silver-300">{entry.org}</p>
                    ) : null}
                  </div>

                  <span
                    aria-hidden="true"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-metal-700 text-silver-300 transition hover:border-signal hover:text-pure"
                  >
                    {isExpanded ? (
                      <Minus className="h-4 w-4" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isExpanded ? (
                    <motion.div
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-metal-700/80 px-6 pb-5 pt-4">
                        {entry.detail ? (
                          <p className="text-base leading-relaxed text-silver-100">
                            {entry.detail}
                          </p>
                        ) : null}
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
