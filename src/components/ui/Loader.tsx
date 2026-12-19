'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSystemStore } from '@/lib/store';

/**
 * Chapter 00: Fast, crisp BOOT loader.
 * Shows briefly (~350-650ms) so the site opens near-instantly with zero sluggish wait.
 */
export default function Loader() {
  const bootComplete = useSystemStore((s) => s.bootComplete);
  const reducedMotion = useSystemStore((s) => s.reducedMotion);
  const qualityTier = useSystemStore((s) => s.qualityTier);
  const setBootComplete = useSystemStore((s) => s.setBootComplete);

  const [displayProgress, setDisplayProgress] = useState(0);

  useEffect(() => {
    if (reducedMotion || qualityTier === 'lite') {
      setBootComplete(true);
      return undefined;
    }

    const startTime = performance.now();
    const targetDurationMs = 450;

    const timer = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const pct = Math.min(100, Math.round((elapsed / targetDurationMs) * 100));
      setDisplayProgress(pct);

      if (elapsed >= targetDurationMs) {
        setDisplayProgress(100);
        window.clearInterval(timer);
        window.setTimeout(() => setBootComplete(true), 90);
      }
    }, 30);

    return () => window.clearInterval(timer);
  }, [qualityTier, reducedMotion, setBootComplete]);

  return (
    <AnimatePresence>
      {!bootComplete ? (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Initializing portfolio experience"
          className="fixed inset-0 z-[90] flex items-center justify-center overflow-hidden bg-void"
          exit={{ opacity: 0, transition: { duration: 0.35, delay: 0.05 } }}
        >
          {/* Shutter halves */}
          <motion.div
            className="absolute inset-x-0 top-0 h-1/2 border-b border-signal/30 bg-void"
            exit={{ y: '-100%', transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
          />
          <motion.div
            className="absolute inset-x-0 bottom-0 h-1/2 border-t border-signal/30 bg-void"
            exit={{ y: '100%', transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
          />

          <motion.div
            className="relative z-10 flex w-full max-w-md flex-col items-center px-6"
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
          >
            <div className="mb-3 flex w-full items-center justify-between hud-label text-silver-300">
              <span>SYSTEM INIT</span>
              <span className="text-pure">{String(displayProgress).padStart(2, '0')}%</span>
            </div>

            <div className="relative h-px w-full bg-metal-700">
              <div
                className="h-px bg-signal transition-[width] duration-75"
                style={{ width: `${displayProgress}%` }}
              />
            </div>

            <button
              type="button"
              onClick={() => setBootComplete(true)}
              className="mt-6 border border-metal-500 px-4 py-1.5 hud-label text-silver-300 transition hover:border-signal hover:text-pure"
            >
              Skip intro
            </button>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
