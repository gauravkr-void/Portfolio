'use client';

import { useEffect } from 'react';
import { useSystemStore } from '@/lib/store';

export function useIsTouch(): boolean {
  const isTouch = useSystemStore((s) => s.isTouch);
  const setIsTouch = useSystemStore((s) => s.setIsTouch);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    const update = () => {
      setIsTouch(mq.matches || navigator.maxTouchPoints > 0);
    };
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [setIsTouch]);

  return isTouch;
}
