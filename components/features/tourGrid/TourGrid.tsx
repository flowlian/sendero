'use client';

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import Image from 'next/image';
import posthog from 'posthog-js';
import { SenderoGlyph, hasGlyph } from './SenderoGlyph';

interface TourGridCardData {
  id: string;
  title: string;
  /** One-liner under the title, e.g. "Kakao und Schokolade wie Du sie nie erlebt hast." */
  subtitle?: string;
  imageSrc: string;
  imageAlt: string;
  /** CSS object-position of the photo */
  imagePosition?: string;
  /** 'light': less shading, for photos that are dark already */
  shade?: 'light';
  /** In-page target, e.g. "#sendero-tigre": the card becomes a link */
  href?: string;
}

interface TourGridProps {
  cards: TourGridCardData[];
  heading?: string;
  subheading?: string;
}

/** "Sendero del Tigre" → light "Sendero del" + bold "Tigre" */
function CardTitle({ title }: { title: string }) {
  const lastSpace = title.lastIndexOf(' ');
  const first = lastSpace !== -1 ? title.slice(0, lastSpace) : '';
  const last = lastSpace !== -1 ? title.slice(lastSpace + 1) : title;
  return (
    <p className="text-center text-h3 font-light leading-8 tracking-wide text-background">
      {first && <>{first} </>}
      <strong className="font-bold">{last}</strong>
    </p>
  );
}

/** Share of the card on screen that starts the reveal: early enough for a fast scroll */
const REVEAL_RATIO = 0.45;

/**
 * Plays the card reveal once on touch screens, as soon as almost half of the card is in view.
 * With a mouse the reveal is pure CSS (:hover / :focus-visible), see .tour-card in globals.css.
 */
function useTouchReveal() {
  const ref = useRef<HTMLElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window.matchMedia !== 'function' || !window.matchMedia('(hover: none)').matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= REVEAL_RATIO) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: [REVEAL_RATIO] },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, revealed };
}

/**
 * Photo card with the sendero name. On hover (or, on touch, once almost half in view)
 * the card darkens, its glyph draws itself in and the one-liner appears word by
 * word. The details (story, route, figures) live in the block the card links to.
 */
function TourCard({ id, title, subtitle, imageSrc, imageAlt, imagePosition, shade, href }: TourGridCardData) {
  const { ref, revealed } = useTouchReveal();
  // Strength per card and breakpoint: see .tour-card in globals.css
  const shading = 'linear-gradient(360deg, rgb(0 0 0 / var(--tour-card-gradient)) 27.66%, rgb(0 0 0 / 0) 100%)';
  const words = subtitle ? subtitle.split(/\s+/) : [];

  const content = (
    <>
      {/* The 3:2 photos are cropped to the card's height, so from md up they are wider than the card */}
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        sizes="(min-width: 1280px) 840px, (min-width: 768px) 75vw, 100vw"
        className="object-cover"
        style={{ objectPosition: imagePosition ?? 'center' }}
      />
      <div aria-hidden="true" className="absolute inset-0" style={{ background: shading }} />
      {/* Darkens the whole card while revealed, a little more while pressed */}
      <div aria-hidden="true" className="tour-card-overlay absolute inset-0 bg-black/40" />
      <div className="absolute inset-0 flex flex-col items-center justify-end gap-2 px-6 pb-[72px] lg:pb-[110px]">
        {hasGlyph(id) && <SenderoGlyph glyph={id} className="tour-card-glyph mb-2 h-24 w-24 text-white" />}
        <CardTitle title={title} />
        {/* Always two lines high, so the titles line up across the cards */}
        {subtitle && (
          <p className="min-h-12 max-w-[28ch] text-center text-base font-light leading-6 text-background/90 text-balance">
            <span className="sr-only">{subtitle}</span>
            <span aria-hidden="true">
              {words.map((word, i) => (
                <span key={i} className="tour-card-word inline-block" style={{ '--i': i } as CSSProperties}>
                  {word}
                  {i < words.length - 1 ? '\u00a0' : ''}
                </span>
              ))}
            </span>
          </p>
        )}
      </div>
    </>
  );

  const className =
    'tour-card relative block aspect-[4/5] sm:aspect-square w-full overflow-hidden select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-4';

  if (!href) {
    return (
      <div ref={ref as RefObject<HTMLDivElement>} data-revealed={revealed || undefined} data-shade={shade} className={className}>
        {content}
      </div>
    );
  }

  return (
    <a
      ref={ref as RefObject<HTMLAnchorElement>}
      href={href}
      data-revealed={revealed || undefined}
      data-shade={shade}
      className={`${className} cursor-pointer`}
      onClick={() =>
        posthog.capture('tour_card_clicked', { tour_id: id, tour_name: title, source: 'landing_tour_grid' })
      }
    >
      {content}
    </a>
  );
}

export function TourGrid({ cards, heading, subheading }: TourGridProps) {
  return (
    <div className="space-y-10">
      {(heading || subheading) && (
        <div className="text-center space-y-2">
          {heading && <h2 className="text-h2 font-bold">{heading}</h2>}
          {subheading && <p className="text-body">{subheading}</p>}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {cards.map((card) => (
          <TourCard key={card.id} {...card} />
        ))}
      </div>
    </div>
  );
}
