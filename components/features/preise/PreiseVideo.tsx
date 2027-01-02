'use client';

import { useEffect, useRef, useState } from 'react';
import { getImageProps } from 'next/image';
import HeroVideo from '@/components/HeroVideo';
import { PHONE_PORTRAIT } from '@/lib/media';

/** The first frame of each cut, so the fade-in has no visible jump */
const POSTER = { alt: '', fill: true, sizes: '100vw' } as const;
const { props: phonePoster } = getImageProps({ ...POSTER, src: '/images/preise/video-poster-phone.webp' });
const { props: widePoster } = getImageProps({ ...POSTER, src: '/images/preise/video-poster.webp' });
/** Start loading a little before the band scrolls into view */
const PRELOAD_MARGIN = '600px 0px';

/**
 * A day in the mountains across the full width, decorative: 5:2 on desktop, full
 * screen with its own portrait cut on phones held upright (PHONE_PORTRAIT). The
 * poster shows first; the video only loads once the band is near and when motion
 * is allowed.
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
      className="relative aspect-[4/3] w-full overflow-hidden bg-gray-950 max-md:portrait:aspect-auto max-md:portrait:h-[100svh] md:aspect-[5/2]"
    >
      <picture>
        <source media={PHONE_PORTRAIT} srcSet={phonePoster.srcSet} sizes={phonePoster.sizes} />
        <img {...widePoster} className="object-cover" />
      </picture>
      {near && allowMotion && (
        <HeroVideo
          webmSrc="/videos/preise.webm"
          mp4Src="/videos/preise.mp4"
          phoneWebmSrc="/videos/preise-phone.webm"
          phoneMp4Src="/videos/preise-phone.mp4"
        />
      )}
    </div>
  );
}
