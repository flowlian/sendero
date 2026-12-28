'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface CarouselImage {
  src: string;
  alt: string;
  /** Edge to keep when the frame is wider than the photo; default: centre */
  focus?: 'top' | 'bottom';
}

export interface SenderoCarouselLabels {
  /** aria-roledescription of the whole thing, e.g. "Karussell" */
  carousel: string;
  /** aria-roledescription of one slide, e.g. "Bild" */
  slide: string;
  previous: string;
  next: string;
  /** "Bild {n} von {total}" */
  position: string;
}

interface SenderoCarouselProps {
  images: CarouselImage[];
  /** Region label and placeholder text: the sendero name */
  name: string;
  labels: SenderoCarouselLabels;
  /** Darker placeholder gradient (night rides) */
  tone?: 'day' | 'dusk';
  /** Slow autoplay interval in ms; 0 = off. Pauses on hover/focus, off with reduced motion. */
  autoplayMs?: number;
  /** `sizes` for next/image */
  sizes?: string;
  className?: string;
}

/** The frame runs edge to edge; the arrows line up with the site frame (1152px of content) */
const ARROW_LEFT = 'left-4 md:left-10 lg:left-[max(4rem,calc((100%-72rem)/2))]';
const ARROW_RIGHT = 'right-4 md:right-10 lg:right-[max(4rem,calc((100%-72rem)/2))]';

const SWIPE_PX = 40;
const WHEEL_LOCK_MS = 700;

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ''));
}

/**
 * Crossfading photo carousel: swipe (touch, pen, mouse drag, trackpad), arrows,
 * dots inside the frame, arrow keys while focused. The frame keeps its size, so
 * loading photos never shift the layout. Only the current, neighbouring and
 * already seen slides are mounted.
 */
export function SenderoCarousel({
  images,
  name,
  labels,
  tone = 'day',
  autoplayMs = 0,
  sizes = '100vw',
  className = '',
}: SenderoCarouselProps) {
  const count = images.length;
  const [index, setIndex] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]));
  const [paused, setPaused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [inView, setInView] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const indexRef = useRef(0);
  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  const goTo = useCallback(
    (next: number) => {
      if (count < 2) return;
      const target = (next + count) % count;
      setIndex(target);
      setSeen((prev) => (prev.has(target) ? prev : new Set(prev).add(target)));
    },
    [count]
  );

  /** Manual navigation stops autoplay for good (WCAG 2.2.2). */
  const userGo = useCallback(
    (next: number) => {
      setStopped(true);
      goTo(next);
    },
    [goTo]
  );

  // Trackpad: horizontal two-finger swipe. Native listener so the browser's
  // back/forward swipe can be stopped; vertical scrolling is never touched.
  useEffect(() => {
    const el = frameRef.current;
    if (!el || count < 2) return;
    let acc = 0;
    let lockedUntil = 0;
    const onWheel = (e: globalThis.WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const now = Date.now();
      if (now < lockedUntil) return;
      acc += e.deltaX;
      if (Math.abs(acc) > SWIPE_PX) {
        userGo(indexRef.current + (acc > 0 ? 1 : -1));
        acc = 0;
        lockedUntil = now + WHEEL_LOCK_MS;
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [count, userGo]);

  // Autoplay only while on screen
  useEffect(() => {
    const el = frameRef.current;
    if (!el || !autoplayMs || count < 2 || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [autoplayMs, count]);

  useEffect(() => {
    if (!autoplayMs || count < 2 || paused || stopped || !inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setTimeout(() => goTo(index + 1), autoplayMs);
    return () => window.clearTimeout(id);
  }, [autoplayMs, count, paused, stopped, inView, index, goTo]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      userGo(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      userGo(index - 1);
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    pointer.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const start = pointer.current;
    pointer.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) userGo(index + (dx < 0 ? 1 : -1));
  };

  const placeholder =
    tone === 'dusk'
      ? 'bg-[linear-gradient(160deg,#112f4c_0%,#154d44_55%,#081b31_100%)] text-white'
      : 'bg-[linear-gradient(160deg,#e8f3da_0%,#c4da99_45%,#86a050_100%)] text-river-forest';

  const position = count ? fill(labels.position, { n: index + 1, total: count }) : '';

  return (
    <div
      ref={frameRef}
      role="region"
      aria-roledescription={labels.carousel}
      aria-label={name}
      tabIndex={count > 1 ? 0 : -1}
      onKeyDown={count > 1 ? onKeyDown : undefined}
      onPointerDown={count > 1 ? onPointerDown : undefined}
      onPointerUp={count > 1 ? onPointerUp : undefined}
      onPointerCancel={() => (pointer.current = null)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`group relative overflow-hidden bg-gray-200 touch-pan-y select-none overscroll-x-contain focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 ${className}`}
    >
      {count === 0 ? (
        <div className={`absolute inset-0 flex items-center justify-center p-8 ${placeholder}`}>
          <p className="text-center text-h3 font-light tracking-wide">{name}</p>
        </div>
      ) : (
        images.map((image, i) => {
          const near = i === index || i === (index + 1) % count || i === (index - 1 + count) % count;
          const active = i === index;
          return (
            <div
              key={image.src + i}
              role="group"
              aria-roledescription={labels.slide}
              aria-label={fill(labels.position, { n: i + 1, total: count })}
              aria-hidden={!active}
              className={`absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none ${
                active ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {(near || seen.has(i)) && (
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes={sizes}
                  loading="lazy"
                  draggable={false}
                  className="object-cover"
                  style={image.focus ? { objectPosition: `center ${image.focus}` } : undefined}
                />
              )}
            </div>
          );
        })
      )}

      {count > 1 && (
        <>
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {position}
          </p>

          <button
            type="button"
            onClick={() => userGo(index - 1)}
            aria-label={labels.previous}
            className={`absolute ${ARROW_LEFT} top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/85 text-foreground shadow-sm transition-opacity hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 cursor-pointer [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 focus-visible:opacity-100`}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => userGo(index + 1)}
            aria-label={labels.next}
            className={`absolute ${ARROW_RIGHT} top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/85 text-foreground shadow-sm transition-opacity hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 cursor-pointer [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 focus-visible:opacity-100`}
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Dots inside the bottom of the frame, as sketched */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-3 flex justify-center">
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => userGo(i)}
                aria-label={fill(labels.position, { n: i + 1, total: count })}
                aria-current={i === index ? 'true' : undefined}
                className="group/dot flex h-6 w-5 items-center justify-center rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span
                  className={`block h-1.5 w-1.5 rounded-full transition-colors ${
                    i === index ? 'bg-white' : 'bg-white/30 group-hover/dot:bg-white/60'
                  }`}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
