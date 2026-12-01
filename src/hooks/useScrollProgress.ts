import { useEffect, useState, type RefObject } from 'react';

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/**
 * Returns normalized scroll progress (0..1) through a section element.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, mode: 'pinned' | 'reveal' = 'pinned'): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;

      if (mode === 'pinned') {
        const stickyTop = window.innerWidth >= 1024 ? 64 : 0;
        const visibleH = Math.max(vh - stickyTop, 1);
        const scrollable = Math.max(rect.height - visibleH, 1);
        const raw = (stickyTop - rect.top) / scrollable;
        setProgress(Math.min(1, Math.max(0, raw)));
      } else {
        const total = vh + rect.height;
        const raw = (vh - rect.top) / Math.max(total, 1);
        setProgress(Math.min(1, Math.max(0, raw)));
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('resize', onScroll);
    };
  }, [ref, mode]);

  return progress;
}

/**
 * Triggers once when an element enters the viewport for clean staggered section reveals.
 */
export function useInViewReveal(ref: RefObject<HTMLElement | null>, threshold = 0.16): boolean {
  const [visible, setVisible] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, threshold, reduced]);

  return visible;
}
