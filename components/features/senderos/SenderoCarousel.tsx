'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { SwipeHint } from './SwipeHint';

export type PhotoFocus = 'top' | 'bottom' | `${number}%`;

export interface CarouselImage {
  src: string;
  alt: string;
  /** Part to keep when the frame is wider than the photo: an edge or a height in %; default: centre */
  focus?: PhotoFocus;
  /** Part to keep when the frame is narrower than the photo (phones), from left to right; default: centre */
  focusX?: `${number}%`;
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
  /** Button that stops or starts the autoplay of small slideshows */
  pause: string;
  play: string;
}

interface SenderoCarouselProps {
  images: CarouselImage[];
  /** Region label and placeholder text: the sendero name */
  name: string;
  labels: SenderoCarouselLabels;
  /** Darker placeholder gradient (night rides) */
  tone?: 'day' | 'dusk';
  /** Slow autoplay interval in ms; 0 = off. Pauses on hover/focus; with reduced motion the first photo stays. */
  autoplayMs?: number;
  /** Small slideshow: only a faint pause button on the photo; dragging, swiping and arrow keys still work */
  compact?: boolean;
  /** `sizes` for next/image */
  sizes?: string;
  className?: string;
}

/** Bare chevrons close to the photo's edges, from tablets up (phones swipe), with a shadow so they show on light photos */
const ARROW =
  'absolute top-1/2 -translate-y-1/2 flex h-16 w-16 items-center justify-center rounded-lg text-white [filter:drop-shadow(0_0_1px_rgb(0_0_0/0.5))_drop-shadow(0_1px_4px_rgb(0_0_0/0.6))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer max-md:hidden';

/**
 * The 4:5 phone frame draws a 3:2 photo about 190vw wide. 155vw stays just under that, so
 * 3x phones load the 1920/2048 px file instead of the full-size original.
 */
const DEFAULT_SIZES = '(min-width: 768px) 100vw, 155vw';

/** Shortest drag that changes the photo; wide frames ask for DRAG_SHARE of their width */
const SWIPE_PX = 40;
const DRAG_SHARE = 0.15;
/** A quick flick (px per ms) counts even when it is short */
const FLICK_SPEED = 0.4;
const FLICK_PX = 16;
/** Movement before a press becomes a drag */
const DRAG_START_PX = 8;
const WHEEL_LOCK_MS = 700;

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
function watchReducedMotion(onChange: () => void) {
  const query = window.matchMedia?.(REDUCED_MOTION);
  query?.addEventListener?.('change', onChange);
  return () => query?.removeEventListener?.('change', onChange);
}
const prefersReducedMotion = () => window.matchMedia?.(REDUCED_MOTION)?.matches ?? false;

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ''));
}

/**
 * Where the row of photos stands. Slots go on forever in both directions, so the
 * last photo slides on to the first one. `trail` keeps the photos just left in
 * their slots until the slide has ended.
 */
interface Row {
  slot: number;
  index: number;
  trail: Record<number, number>;
}

/**
 * Sliding photo carousel: the photo follows the finger, pen or mouse and snaps on
 * release; also trackpad, arrows, dots inside the frame and arrow keys while
 * focused. The frame keeps its size, so loading photos never shift the layout.
 * Only the current photo and its neighbours are mounted.
 */
export function SenderoCarousel({
  images,
  name,
  labels,
  tone = 'day',
  autoplayMs = 0,
  compact = false,
  sizes = DEFAULT_SIZES,
  className = '',
}: SenderoCarouselProps) {
  const count = images.length;
  const [{ slot, index, trail }, setRow] = useState<Row>({ slot: 0, index: 0, trail: {} });
  /** Distance dragged in px; null = not dragging */
  const [drag, setDrag] = useState<number | null>(null);
  /** The frame is close to the screen: load the neighbours too, which sit clipped beside it */
  const [warm, setWarm] = useState(false);
  const [paused, setPaused] = useState(false);
  /** 'auto' until the visitor decides: 'on' = pressed play, 'off' = pressed pause or moved the photos */
  const [mode, setMode] = useState<'auto' | 'on' | 'off'>('auto');
  const stopped = mode === 'off';
  const reducedMotion = useSyncExternalStore(watchReducedMotion, prefersReducedMotion, () => false);
  const playing = mode === 'on' || (mode === 'auto' && !reducedMotion);
  const [inView, setInView] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ x: number; y: number; time: number } | null>(null);
  const dragged = useRef(false);
  const indexRef = useRef(0);
  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  /** `next` may run past either end; the photos move the way the number does */
  const goTo = useCallback(
    (next: number) => {
      if (count < 2) return;
      setRow((row) => {
        if (next === row.index) return row;
        const to = row.slot + (next > row.index ? 1 : -1);
        const kept = { ...row.trail, [row.slot]: row.index };
        delete kept[to];
        return { slot: to, index: (next + count) % count, trail: kept };
      });
    },
    [count]
  );
  const clearTrail = () =>
    setRow((row) => (Object.keys(row.trail).length ? { ...row, trail: {} } : row));

  /** Manual navigation stops autoplay for good (WCAG 2.2.2). */
  const userGo = useCallback(
    (next: number) => {
      setMode('off');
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

  useEffect(() => {
    const el = frameRef.current;
    if (!el || count < 2 || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setWarm(true);
        io.disconnect();
      },
      { rootMargin: '300px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [count]);

  // Autoplay only while on screen
  useEffect(() => {
    const el = frameRef.current;
    if (!el || !autoplayMs || count < 2 || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [autoplayMs, count]);

  useEffect(() => {
    // Once play was pressed it goes on under the pointer, which still rests on the button
    if (!autoplayMs || count < 2 || !playing || (paused && mode === 'auto') || !inView) return;
    const id = window.setTimeout(() => goTo(index + 1), autoplayMs);
    return () => window.clearTimeout(id);
  }, [autoplayMs, count, paused, playing, mode, inView, index, goTo]);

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
    dragged.current = false;
    if (e.button > 0) return;
    pointer.current = { x: e.clientX, y: e.clientY, time: e.timeStamp };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const start = pointer.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    if (!dragged.current) {
      if (Math.abs(dx) < DRAG_START_PX || Math.abs(dx) <= Math.abs(e.clientY - start.y)) return;
      dragged.current = true;
      frameRef.current?.setPointerCapture?.(e.pointerId);
      setMode('off');
      clearTrail();
    }
    setDrag(dx);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const start = pointer.current;
    pointer.current = null;
    setDrag(null);
    if (!start) return;
    const dx = e.clientX - start.x;
    const distance = Math.abs(dx);
    if (distance <= Math.abs(e.clientY - start.y)) return;
    const far = distance > Math.max(SWIPE_PX, (frameRef.current?.clientWidth ?? 0) * DRAG_SHARE);
    const flick = distance > FLICK_PX && distance / Math.max(1, e.timeStamp - start.time) > FLICK_SPEED;
    if (far || flick) userGo(index + (dx < 0 ? 1 : -1));
  };
  const onPointerCancel = () => {
    pointer.current = null;
    setDrag(null);
  };
  /** A drag that began on an arrow or a dot must not press it as well */
  const onClickCapture = (e: React.MouseEvent) => {
    if (!dragged.current) return;
    dragged.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  // Slots on stage: the photo, one neighbour on each side, and those just left
  const stage: Record<number, number> = { [slot]: index };
  if (count > 1) {
    stage[slot + 1] = (index + 1) % count;
    stage[slot - 1] = (index - 1 + count) % count;
    Object.assign(stage, trail);
  }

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
      onPointerMove={count > 1 ? onPointerMove : undefined}
      onPointerCancel={onPointerCancel}
      onClickCapture={onClickCapture}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`group relative overflow-hidden bg-gray-200 touch-pan-y select-none overscroll-x-contain ${
        compact ? 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500' : 'focus-visible:outline-none'
      } ${
        count > 1 ? (drag === null ? 'cursor-grab' : 'cursor-grabbing') : ''
      } ${className}`}
    >
      {count === 0 ? (
        <div className={`absolute inset-0 flex items-center justify-center p-8 ${placeholder}`}>
          <p className="text-center text-h3 font-light tracking-wide">{name}</p>
        </div>
      ) : (
        <div
          data-testid="carousel-row"
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget) clearTrail();
          }}
          className={`absolute inset-0 ${
            drag === null ? 'transition-transform duration-500 ease-out-strong motion-reduce:transition-none' : ''
          }`}
          style={{ transform: `translate3d(calc(${-slot * 100}% + ${drag ?? 0}px), 0, 0)` }}
        >
          {Object.entries(stage).map(([key, i]) => {
            const image = images[i];
            const active = Number(key) === slot;
            return (
              <div
                key={key}
                role="group"
                aria-roledescription={labels.slide}
                aria-label={fill(labels.position, { n: i + 1, total: count })}
                aria-hidden={!active}
                className="absolute inset-y-0 w-full"
                style={{ left: `${Number(key) * 100}%` }}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes={sizes}
                  loading={warm ? 'eager' : 'lazy'}
                  draggable={false}
                  className="object-cover"
                  style={{ objectPosition: `${image.focusX ?? 'center'} ${image.focus ?? 'center'}` }}
                />
              </div>
            );
          })}
        </div>
      )}

      {count > 1 && (
        <>
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {position}
          </p>

          {!compact && (
            <>
              <button
                type="button"
                onClick={() => userGo(index - 1)}
                aria-label={labels.previous}
                className={`${ARROW} left-3`}
              >
                <ChevronLeft className="h-12 w-12" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => userGo(index + 1)}
                aria-label={labels.next}
                className={`${ARROW} right-3`}
              >
                <ChevronRight className="h-12 w-12" aria-hidden="true" />
              </button>

              {/* Dots inside the bottom of the frame, as sketched. Keyboard focus on the carousel
                  shows as a line around them: a ring around the whole photo looked like a stray border. */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-3 flex justify-center px-3">
                {/* min-w-0: on phones the dots move closer together instead of running off the photo */}
                <div className="flex min-w-0 rounded-full group-focus-visible:ring-1 group-focus-visible:ring-white">
                  {images.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => userGo(i)}
                      aria-label={fill(labels.position, { n: i + 1, total: count })}
                      aria-current={i === index ? 'true' : undefined}
                      className="group/dot flex h-6 w-5 min-w-0 items-center justify-center rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span
                        className={`block h-1.5 w-1.5 rounded-full transition-colors ${
                          i === index ? 'bg-white' : 'bg-white/30 group-hover/dot:bg-white/60'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <SwipeHint hidden={stopped} />
            </>
          )}

          {compact && autoplayMs > 0 && (
            <button
              type="button"
              onClick={() => setMode(playing ? 'off' : 'on')}
              aria-label={playing ? labels.pause : labels.play}
              className="absolute bottom-0 right-0 flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-white opacity-60 transition-opacity [filter:drop-shadow(0_0_2px_rgb(0_0_0/0.5))] hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
            >
              {playing ? (
                <Pause className="h-3 w-3 fill-current" aria-hidden="true" />
              ) : (
                <Play className="h-3 w-3 fill-current" aria-hidden="true" />
              )}
            </button>
          )}
        </>
      )}
    </div>
  );
}
