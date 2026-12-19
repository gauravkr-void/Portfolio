'use client';

import { useSystemStore } from '@/lib/store';
import { saveQualityPreference } from '@/lib/quality';

export default function SkipLinks() {
  const setBootComplete = useSystemStore((s) => s.setBootComplete);
  const setQualityPreference = useSystemStore((s) => s.setQualityPreference);
  const setQualityTier = useSystemStore((s) => s.setQualityTier);

  return (
    <div className="sr-only focus-within:not-sr-only focus-within:fixed focus-within:left-4 focus-within:top-4 focus-within:z-[100] focus-within:flex focus-within:flex-wrap focus-within:gap-2">
      <a
        href="#main-content"
        className="border border-signal bg-ink px-3 py-2 font-mono text-xs uppercase tracking-widest text-pure"
      >
        Skip to content
      </a>
      <button
        type="button"
        onClick={() => setBootComplete(true)}
        className="border border-signal bg-ink px-3 py-2 font-mono text-xs uppercase tracking-widest text-pure"
      >
        Skip intro
      </button>
      <button
        type="button"
        onClick={() => {
          saveQualityPreference('lite');
          setQualityPreference('lite');
          setQualityTier('lite');
        }}
        className="border border-signal bg-ink px-3 py-2 font-mono text-xs uppercase tracking-widest text-pure"
      >
        Switch to lite mode
      </button>
    </div>
  );
}
