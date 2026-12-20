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
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="grid gap-5 lg:grid-cols-2 lg:items-stretch">
      {/* LEFT: EDUCATION ONLY */}
      <div className="flex flex-col">
        <div className="mb-3 flex items-center justify-between border-b border-metal-700 pb-2">
          <h3 className="hud-label text-xs text-signal-soft">EDUCATION</h3>
          <span className="hud-label text-[10px] text-silver-300">
            0{educationEntries.length} RECORDS
          </span>
        </div>

        <ol className="flex flex-1 flex-col gap-3" aria-label="Education history">
          {educationEntries.map((entry) => {
            const scoreBadge = entry.tags[0] ?? '';
            return (
              <li
                key={entry.id}
                className="hud-frame flex flex-1 flex-col justify-between p-4 sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="hud-label text-[10px] text-silver-300">
                      {entry.date}
                    </p>
                    <h4 className="mt-1 font-display text-lg font-semibold tracking-wide text-pure">
                      {entry.title}
                    </h4>
                    {entry.org ? (
                      <p className="mt-0.5 text-xs text-signal-soft">{entry.org}</p>
                    ) : null}
                  </div>

                  {scoreBadge ? (
                    <span className="shrink-0 border border-signal/60 bg-signal/15 px-2.5 py-1 font-mono text-xs font-semibold text-pure">
                      {scoreBadge}
                    </span>
                  ) : null}
                </div>

                {entry.detail ? (
                  <p className="mt-2.5 text-sm leading-snug text-silver-100">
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
        <div className="mb-3 flex items-center justify-between border-b border-metal-700 pb-2">
          <h3 className="hud-label text-xs text-signal-soft">
            CERTIFICATIONS &amp; EXPERIENCE
          </h3>
          <span className="hud-label text-[10px] text-silver-300">
            0{certAndExpEntries.length} ITEMS
          </span>
        </div>

        <ol
          className="flex flex-1 flex-col justify-between gap-3"
          aria-label="Certifications and experience"
        >
          {certAndExpEntries.map((entry) => {
            const isExpanded = expandedId === entry.id;
            const panelId = `timeline-detail-${entry.id}`;
            const isExp = entry.kind === 'experience';

            return (
              <li
                key={entry.id}
                className={`hud-frame flex flex-1 flex-col justify-center transition ${
                  isExpanded ? 'border-signal/60' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  className="flex min-h-[64px] w-full flex-1 items-center justify-between gap-3 px-4 py-3.5 text-left sm:px-5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 hud-label text-[10px]">
                      <span className="text-signal-soft">{entry.date}</span>
                      <span className="border border-metal-700 px-1.5 py-0.5 text-[9px] text-silver-300">
                        {isExp ? 'EXPERIENCE' : 'CERTIFICATION'}
                      </span>
                    </div>
                    <p className="mt-1 text-base font-semibold text-pure">
                      {entry.title}
                    </p>
                    {entry.org ? (
                      <p className="mt-0.5 text-xs text-silver-300">{entry.org}</p>
                    ) : null}
                  </div>

                  <span
                    aria-hidden="true"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-metal-700 text-silver-300 transition hover:border-signal hover:text-pure"
                  >
                    {isExpanded ? (
                      <Minus className="h-3.5 w-3.5" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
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
                      <div className="border-t border-metal-700/80 px-5 pb-4 pt-3">
                        {entry.detail ? (
                          <p className="text-sm leading-relaxed text-silver-100">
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
