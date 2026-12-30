'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Star } from 'lucide-react';

export interface TestimonialItem {
  key: string;
  name: string;
  country: string;
  /** With quotation marks */
  quote: string;
  /** Stars given on Google, 1–5 */
  rating: number;
  /** "5 von 5 Sternen" */
  ratingLabel: string;
  /** Square photo; without one the circle shows the initial */
  photo?: string;
  photoAlt: string;
}

export interface TestimonialRotatorProps {
  items: TestimonialItem[];
  labels: {
    /** Name of the region, e.g. "Stimmen unserer Gäste" */
    region: string;
    /** aria-roledescription of the whole thing, e.g. "Karussell" */
    carousel: string;
    /** aria-roledescription of one quote, e.g. "Stimme" */
    slide: string;
    /** "Stimme {n} von {total}" */
    position: string;
  };
}

const SWIPE_PX = 40;

/** Fisher–Yates on a copy */
function shuffled<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Crossfading guest quotes in random order, all shown before one repeats. The progress bar is the clock: when the active part
 * has filled (`.testimonial-progress`, 7 s), the next quote comes in, so pausing
 * the bar pauses the rotation. It waits on hover, focus and off screen, stops for
 * good after manual use (WCAG 2.2.2) and never runs with reduced motion.
 */
export function TestimonialRotator({ items: givenItems, labels }: TestimonialRotatorProps) {
  const [items, setItems] = useState(givenItems);
  const count = items.length;
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);

  const running = inView && !hovered && !focused && !stopped;

  useEffect(() => {
    const el = rootRef.current;
    if (!el || count < 2 || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [count]);

  // Shuffled in the browser, right after loading: the page is cached for a day, so
  // a server shuffle would give every visitor the same order (and break hydration).
  useEffect(() => {
    const id = window.requestAnimationFrame(() => setItems(shuffled(givenItems)));
    return () => window.cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per page visit
  }, []);

  const goTo = (next: number) => setIndex((next + count) % count);

  const userGo = (next: number) => {
    setStopped(true);
    goTo(next);
  };

  const position = (i: number) =>
    labels.position.replace('{n}', String(i + 1)).replace('{total}', String(count));

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    userGo(index + (e.key === 'ArrowRight' ? 1 : -1));
  };

  // Mouse drags are left alone so the text can be selected
  const onPointerDown = (e: React.PointerEvent) => {
    pointer.current = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const start = pointer.current;
    pointer.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) userGo(index + (dx < 0 ? 1 : -1));
  };

  const many = count > 1;

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription={labels.carousel}
      aria-label={labels.region}
      onKeyDown={many ? onKeyDown : undefined}
      onPointerDown={many ? onPointerDown : undefined}
      onPointerUp={many ? onPointerUp : undefined}
      onPointerCancel={() => (pointer.current = null)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      className="flex w-full max-w-heading touch-pan-y flex-col items-center gap-4"
    >
      {/* All quotes share one grid cell: the longest sets the height. Photo and
          stars sit at the top, the name at the bottom; only the text in between moves.
          Announced only once the visitor navigates, not while it rotates by itself. */}
      <div className="grid w-full" aria-live={stopped ? 'polite' : 'off'}>
        {items.map((item, i) => (
          <figure
            key={item.key}
            role="group"
            aria-roledescription={labels.slide}
            aria-label={position(i)}
            aria-hidden={i !== index}
            inert={i !== index}
            className={`col-start-1 row-start-1 flex flex-col items-center text-center transition-opacity duration-700 ease-out motion-reduce:transition-none ${
              i === index ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {item.photo ? (
              <Image
                src={item.photo}
                alt={item.photoAlt}
                width={144}
                height={144}
                className="h-28 w-28 rounded-full object-cover lg:h-36 lg:w-36"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-28 w-28 items-center justify-center rounded-full bg-accent-400 text-5xl font-light text-river-forest lg:h-36 lg:w-36"
              >
                {item.name.charAt(0)}
              </span>
            )}
            <div role="img" aria-label={item.ratingLabel} className="mb-4 mt-5 flex gap-1.5 text-accent-400">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} aria-hidden="true" className="h-4 w-4" fill={n <= item.rating ? 'currentColor' : 'none'} />
              ))}
            </div>
            <blockquote className="flex flex-1 items-center">
              <p className="text-pretty text-xl font-light leading-7 tracking-wide text-background lg:text-[26px] lg:leading-9">
                {item.quote}
              </p>
            </blockquote>
            <figcaption className="mt-5 text-base font-bold text-white">{`${item.name}, ${item.country}`}</figcaption>
          </figure>
        ))}
      </div>

      {many && (
        // Pulled into the section's bottom padding, so the bar sits near the lower edge
        <div className="-mb-6 flex w-full max-w-[240px] gap-1.5 lg:-mb-10">
          {items.map((item, i) => (
            <button
              key={item.key}
              type="button"
              onClick={() => userGo(i)}
              aria-label={position(i)}
              aria-current={i === index ? 'true' : undefined}
              className="group flex h-11 flex-1 cursor-pointer items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400"
            >
              <span className="block h-0.5 w-full overflow-hidden bg-white/25 transition-colors group-hover:bg-white/50">
                {i === index && (
                  <span
                    data-testid="testimonial-progress"
                    onAnimationEnd={() => goTo(index + 1)}
                    style={{ animationPlayState: running ? 'running' : 'paused' }}
                    className={`block h-full w-full origin-left bg-accent-400 ${stopped ? '' : 'testimonial-progress'}`}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
