import { useCallback, useEffect, useRef, type RefObject } from 'react';

const SWEEP_MS = 2200;
/** The cursor comes to rest at this share of the route */
const REST_AT = 0.4;

/**
 * Touch screens have no hover to give the profile away. When it scrolls into
 * view the cursor runs along it once and rests, like a handle to drag. Reduced
 * motion skips the run and only shows the handle. Returns a function that stops
 * it for good, for the first touch.
 */
export function useProfileSweep(
  ref: RefObject<HTMLElement | null>,
  lengthKm: number,
  onMove: (km: number) => void
): () => void {
  const done = useRef(false);
  const frame = useRef(0);

  const stop = useCallback(() => {
    done.current = true;
    window.cancelAnimationFrame(frame.current);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !lengthKm || done.current || typeof IntersectionObserver === 'undefined') return;
    if (!window.matchMedia('(pointer: coarse)').matches) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        if (done.current) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          onMove(lengthKm * REST_AT);
          return;
        }
        let from: number | null = null;
        const tick = (now: number) => {
          if (done.current) return;
          from ??= now;
          const t = Math.min(1, (now - from) / SWEEP_MS);
          // Ease in and out
          onMove(lengthKm * REST_AT * (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2));
          if (t < 1) frame.current = window.requestAnimationFrame(tick);
        };
        frame.current = window.requestAnimationFrame(tick);
      },
      { threshold: 0.8 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.cancelAnimationFrame(frame.current);
    };
  }, [ref, lengthKm, onMove]);

  return stop;
}
