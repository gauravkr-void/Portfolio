'use client';

import { useEffect } from 'react';
import { useSystemStore } from '@/lib/store';

export function useReducedMotion(): boolean {
  const reducedMotion = useSystemStore((s) => s.reducedMotion);
  const setReducedMotion = useSystemStore((s) => s.setReducedMotion);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);

    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [setReducedMotion]);

  return reducedMotion;
}
