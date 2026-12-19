import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let lenisInstance: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;

export function initSmoothScroll(reducedMotion: boolean): Lenis | null {
  if (typeof window === 'undefined') return null;

  gsap.registerPlugin(ScrollTrigger);

  if (reducedMotion) {
    destroySmoothScroll();
    return null;
  }

  if (lenisInstance) return lenisInstance;

  const lenis = new Lenis({
    lerp: 0.14,
    smoothWheel: true,
    syncTouch: false,
    wheelMultiplier: 1.05,
  });

  lenis.on('scroll', ScrollTrigger.update);

  tickerCallback = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);

  lenisInstance = lenis;
  return lenis;
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function scrollToProgress(progress: number, immediate = false): void {
  if (typeof window === 'undefined') return;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const targetY = Math.max(0, Math.min(1, progress)) * maxScroll;

  if (lenisInstance) {
    lenisInstance.scrollTo(targetY, {
      immediate,
      duration: immediate ? 0 : 0.95,
      easing: (t) => 1 - Math.pow(1 - t, 3),
    });
  } else {
    window.scrollTo({
      top: targetY,
      behavior: immediate ? 'auto' : 'smooth',
    });
  }
}

/**
 * Scroll accurately to a DOM chapter section so headings & cards always align
 * perfectly inside the viewport regardless of screen height or aspect ratio.
 */
export function scrollToSection(sectionId: string, immediate = false): void {
  if (typeof window === 'undefined') return;

  if (sectionId === 'boot' || sectionId === 'core') {
    scrollToProgress(0, immediate);
    return;
  }

  const el = document.getElementById(sectionId);
  if (!el) return;

  const targetY = Math.max(0, el.getBoundingClientRect().top + window.scrollY);
  if (lenisInstance) {
    lenisInstance.scrollTo(targetY, {
      immediate,
      duration: immediate ? 0 : 0.95,
      easing: (t) => 1 - Math.pow(1 - t, 3),
    });
  } else {
    window.scrollTo({
      top: targetY,
      behavior: immediate ? 'auto' : 'smooth',
    });
  }
}

export function destroySmoothScroll(): void {
  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback);
    tickerCallback = null;
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
}
