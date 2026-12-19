'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSystemStore } from '@/lib/store';

/**
 * Chapter 00: BOOT loader.
 * - Draws a thin signal-blue line horizontally
 * - Displays real loading progress bound to shader compile / useProgress (min 1.2s)
 * - Splits and opens vertically like a shutter at 100%
 * - Auto-skips when prefers-reduced-motion is set; includes Skip intro button
 */
export default function Loader() {
  const bootComplete = useSystemStore((s) => s.bootComplete);
  const bootProgress = useSystemStore((s) => s.bootProgress);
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
    const minDisplayMs = 1200;

    const timer = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const timeFraction = Math.min(1, elapsed / minDisplayMs);
      const target = Math.min(100, Math.max(bootProgress, Math.round(timeFraction * 100)));

      setDisplayProgress((prev) => Math.max(prev, target));

      if (elapsed >= minDisplayMs && (bootProgress >= 100 || elapsed >= 2600)) {
        setDisplayProgress(100);
        window.clearInterval(timer);
        window.setTimeout(() => setBootComplete(true), 220);
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [bootProgress, qualityTier, reducedMotion, setBootComplete]);

  return (
    <AnimatePresence>
      {!bootComplete ? (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Initializing portfolio experience"
          className="fixed inset-0 z-[90] flex items-center justify-center overflow-hidden bg-void"
          exit={{ opacity: 0, transition: { duration: 0.55, delay: 0.15 } }}
        >
          {/* Shutter halves */}
          <motion.div
            className="absolute inset-x-0 top-0 h-1/2 border-b border-signal/30 bg-void"
            exit={{ y: '-100%', transition: { duration: 0.72, ease: [0.22, 1, 0.36, 1] } }}
          />
          <motion.div
            className="absolute inset-x-0 bottom-0 h-1/2 border-t border-signal/30 bg-void"
            exit={{ y: '100%', transition: { duration: 0.72, ease: [0.22, 1, 0.36, 1] } }}
          />

          {/* Center readout */}
          <motion.div
            className="relative z-10 flex w-full max-w-md flex-col items-center px-6"
            exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.2 } }}
          >
            <div className="mb-4 flex w-full items-center justify-between hud-label text-silver-300">
              <span>SYSTEM INIT</span>
              <span className="text-pure">{String(displayProgress).padStart(2, '0')}%</span>
            </div>

            <div className="relative h-px w-full bg-metal-700">
              <div
                className="h-px bg-signal transition-[width] duration-150"
                style={{
                  width: `${displayProgress}%`,
                  boxShadow: '0 0 14px rgba(61,123,255,0.65)',
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => setBootComplete(true)}
              className="mt-8 border border-metal-500/60 px-4 py-2 hud-label text-silver-300 transition hover:border-signal hover:text-pure"
            >
              Skip intro
            </button>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
