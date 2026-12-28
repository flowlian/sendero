'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import HeroVideo from '@/components/HeroVideo';

/** The video's first frame, so the fade-in has no visible jump */
const POSTER_SRC = '/images/preise/video-poster.webp';
/** Start loading a little before the band scrolls into view */
const PRELOAD_MARGIN = '600px 0px';

/**
 * Landscape video across the full width, decorative. The poster shows first; the
 * video only loads once the band is near and when motion is allowed.
 */
export function PreiseVideo() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [allowMotion, setAllowMotion] = useState(false);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setAllowMotion(!query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: PRELOAD_MARGIN }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-testid="preise-video"
      className="relative aspect-[4/3] w-full overflow-hidden bg-gray-950 md:aspect-[5/2]"
    >
      <Image src={POSTER_SRC} alt="" fill sizes="100vw" className="object-cover" />
      {near && allowMotion && <HeroVideo webmSrc="/videos/preise.webm" mp4Src="/videos/preise.mp4" />}
    </div>
  );
}
