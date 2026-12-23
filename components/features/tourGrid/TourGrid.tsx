'use client';

import posthog from 'posthog-js';

interface TourGridCardData {
  id: string;
  title: string;
  /** One-liner under the title, e.g. "Kakao und Schokolade wie Du sie nie erlebt hast." */
  subtitle?: string;
  imageSrc: string;
  imageAlt: string;
  /** CSS background-position of the photo */
  imagePosition?: string;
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

/**
 * Photo card with the sendero name and its one-liner. The details (story,
 * route, figures) live in the detail block the card links to.
 */
function TourCard({ id, title, subtitle, imageSrc, imageAlt, imagePosition, href }: TourGridCardData) {
  const backgroundStyle = {
    background: `linear-gradient(360deg, rgba(0, 0, 0, 0.6) 27.66%, rgba(0, 0, 0, 0) 100%), url(${imageSrc})`,
    backgroundSize: 'cover',
    backgroundPosition: imagePosition ?? 'center',
  };

  const content = (
    <>
      <div className="absolute inset-0" style={backgroundStyle} role="img" aria-label={imageAlt} />
      <div className="absolute inset-0 flex flex-col justify-end items-center gap-2 px-6 pb-[72px] lg:pb-[110px]">
        <CardTitle title={title} />
        {subtitle && (
          <p className="max-w-[28ch] text-center text-base font-light leading-6 text-background/90 text-balance">
            {subtitle}
          </p>
        )}
      </div>
    </>
  );

  const className =
    'relative block aspect-square w-full overflow-hidden select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-4';

  if (!href) return <div className={className}>{content}</div>;

  return (
    <a
      href={href}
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
