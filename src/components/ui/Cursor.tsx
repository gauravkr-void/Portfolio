'use client';

import { useEffect, useRef, useState } from 'react';
import { useIsTouch } from '@/hooks/useIsTouch';
import { useSystemStore } from '@/lib/store';

/**
 * Desktop-only (pointer: fine) subtle ring cursor.
 * Scales smoothly on interactive elements and hides over form inputs / touch devices.
 */
export default function Cursor() {
  const isTouch = useIsTouch();
  const reducedMotion = useSystemStore((s) => s.reducedMotion);
  const theme = useSystemStore((s) => s.theme);
  const isLight = theme === 'light';
  const ringRef = useRef<HTMLDivElement>(null);
  const [hoveringInteractive, setHoveringInteractive] = useState(false);
  const [hiddenInInput, setHiddenInInput] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer || isTouch || reducedMotion) {
      setEnabled(false);
      document.body.classList.remove('custom-cursor-active');
      return undefined;
    }

    setEnabled(true);
    document.body.classList.add('custom-cursor-active');

    let rafId = 0;
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      const target = event.target as HTMLElement | null;
      if (!target) return;

      const isInput = Boolean(target.closest('input, textarea, select'));
      setHiddenInInput(isInput);

      const isInteractive = Boolean(target.closest('a, button, [role="button"]'));
      setHoveringInteractive(isInteractive && !isInput);
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('pointermove', onMove);
      window.cancelAnimationFrame(rafId);
    };
  }, [isTouch, reducedMotion]);

  if (!enabled) return null;

  // High-contrast polarity: black ring on Day (light) mode, white ring on Night (dark) mode.
  const strokeColor = isLight ? '#0f172a' : '#ffffff';
  const hoverFill = isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.1)';

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[999] flex -translate-x-1/2 -translate-y-1/2 items-center justify-center transition-[width,height,opacity,border-color,background-color] duration-150"
      style={{
        width: hoveringInteractive ? 42 : 22,
        height: hoveringInteractive ? 42 : 22,
        borderRadius: '9999px',
        border: `1.75px solid ${strokeColor}`,
        opacity: hiddenInInput ? 0 : 1,
        backgroundColor: hoveringInteractive ? hoverFill : 'transparent',
      }}
    >
      <span
        style={{
          width: 3,
          height: 3,
          borderRadius: '9999px',
          backgroundColor: strokeColor,
        }}
      />
    </div>
  );
}
