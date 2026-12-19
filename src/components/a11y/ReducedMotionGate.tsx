'use client';

import type { ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export default function ReducedMotionGate({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  return <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>{children}</MotionConfig>;
}
