import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { TourGrid } from '@/components/features/tourGrid/TourGrid';

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ fill: _fill, ...props }: any) => <img {...props} />,
}));

const cards = [
  {
    id: 'tigre',
    title: 'Sendero del Tigre',
    imageSrc: '/tours/sendero-tigre.webp',
    imageAlt: 'Sendero del Tigre',
    description: 'Scenic and accessible rural loops. Organic Farm Lunch.',
  },
];

describe('TourGrid', () => {
  it('renders heading copy above the route cards', () => {
    render(
      <TourGrid
        cards={cards}
        heading="More than bike trails."
        subheading="Paths that connect lives."
      />
    );

    expect(
      screen.getByRole('heading', { name: 'More than bike trails.' })
    ).toBeInTheDocument();
    expect(screen.getByText('Paths that connect lives.')).toBeInTheDocument();
  });

  it('loads the photo through next/image, with its size hint and focus point', () => {
    render(<TourGrid cards={[{ ...cards[0], imagePosition: '30% center' }]} />);
    const photo = screen.getByRole('img', { name: 'Sendero del Tigre' });
    expect(photo).toHaveAttribute('src', '/tours/sendero-tigre.webp');
    expect(photo).toHaveAttribute('sizes', expect.stringContaining('100vw'));
    expect(photo).toHaveStyle({ objectPosition: '30% center' });
  });

  it('renders the trail name in the card title', () => {
    const { container } = render(<TourGrid cards={cards} />);
    expect(container.textContent).toContain('Sendero del');
    expect(container.textContent).toContain('Tigre');
  });

  it('reads the one-liner whole, and animates it word by word for the eye', () => {
    const { container } = render(<TourGrid cards={[{ ...cards[0], subtitle: 'Organic Farm Lunch.' }]} />);
    expect(screen.getByText('Organic Farm Lunch.')).toHaveClass('sr-only');
    const words = container.querySelectorAll('.tour-card-word');
    expect(Array.from(words).map((w) => w.textContent?.trim())).toEqual(['Organic', 'Farm', 'Lunch.']);
    expect(words[0].parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByText('Scenic and accessible rural loops')).not.toBeInTheDocument();
  });

  it('carries the sendero glyph, drawn in on hover, and an overlay to darken the card', () => {
    const { container } = render(<TourGrid cards={[{ ...cards[0], href: '#sendero-tigre' }]} />);
    const glyph = container.querySelector('svg[data-glyph="tigre"]');
    expect(glyph).toHaveClass('tour-card-glyph');
    expect(glyph?.querySelectorAll('.glyph-stroke')).toHaveLength(1);
    expect(glyph?.querySelectorAll('.glyph-dot')).toHaveLength(1);
    expect(container.querySelector('.tour-card-overlay')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveClass('tour-card');
  });

  it('is a 4:5 portrait on phones and square from sm up, with a 96px glyph', () => {
    const { container } = render(<TourGrid cards={cards} />);
    expect(container.querySelector('.tour-card')).toHaveClass('aspect-[4/5]', 'sm:aspect-square');
    expect(container.querySelector('svg[data-glyph="tigre"]')).toHaveClass('h-24', 'w-24');
  });

  it('shades a card less only when its photo is marked as dark already', () => {
    const { container } = render(<TourGrid cards={[cards[0], { ...cards[0], id: 'luminoso', shade: 'light' }]} />);
    const [normal, light] = Array.from(container.querySelectorAll('.tour-card'));
    expect(normal).not.toHaveAttribute('data-shade');
    expect(light).toHaveAttribute('data-shade', 'light');
  });

  it('reveals the card once it is fully in view on a touch screen', () => {
    type ObserverCallback = (entries: { intersectionRatio: number }[]) => void;
    const observers: { cb: ObserverCallback }[] = [];
    const original = { mm: window.matchMedia, io: window.IntersectionObserver };
    window.matchMedia = ((q: string) => ({ matches: q === '(hover: none)' })) as unknown as typeof window.matchMedia;
    window.IntersectionObserver = class {
      constructor(cb: ObserverCallback) {
        observers.push({ cb });
      }
      observe() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
    try {
      render(<TourGrid cards={[{ ...cards[0], href: '#sendero-tigre' }]} />);
      const link = screen.getByRole('link');
      expect(link).not.toHaveAttribute('data-revealed');
      act(() => observers[0].cb([{ intersectionRatio: 0.95 }]));
      expect(link).toHaveAttribute('data-revealed', 'true');
    } finally {
      window.matchMedia = original.mm;
      window.IntersectionObserver = original.io;
    }
  });

  it('renders a 2-column grid container', () => {
    const { container } = render(<TourGrid cards={cards} />);
    const grid = container.querySelector('.grid');
    expect(grid).toHaveClass('grid-cols-1', 'md:grid-cols-2', 'gap-8');
  });

  it('links a card into its detail block when it has an href', () => {
    render(<TourGrid cards={[{ ...cards[0], href: '#sendero-tigre' }]} />);
    expect(screen.getByRole('link')).toHaveAttribute('href', '#sendero-tigre');
  });
});
