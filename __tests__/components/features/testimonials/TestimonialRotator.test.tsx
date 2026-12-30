import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { TestimonialRotator } from '@/components/features/testimonials/TestimonialRotator';

const labels = { region: 'Voices', carousel: 'Carousel', slide: 'Quote', position: 'Quote {n} of {total}' };
const items = ['Ana', 'Ben', 'Cleo'].map((name, i) => ({
  key: name,
  quote: `Test ${name}`,
  name,
  country: 'Peru',
  rating: 5 - i,
  ratingLabel: `${5 - i} out of 5 stars`,
  photoAlt: `Photo of ${name}`,
  ...(name === 'Ana' ? { photo: '/ana.webp' } : {}),
}));

jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) => <img {...props} />,
}));

let intersect: (visible: boolean) => void;

beforeEach(() => {
  jest.spyOn(Math, 'random').mockReturnValue(0.999); // keeps the given order
  (window as unknown as { IntersectionObserver: unknown }).IntersectionObserver = class {
    constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
      intersect = (visible) => act(() => cb([{ isIntersecting: visible }]));
    }
    observe() {}
    disconnect() {}
  };
  if (!('PointerEvent' in window)) {
    (window as unknown as { PointerEvent: typeof MouseEvent }).PointerEvent = MouseEvent;
  }
});

afterEach(() => jest.restoreAllMocks());

const region = () => screen.getByRole('region', { name: 'Voices' });
const bar = () => screen.getByTestId('testimonial-progress');
const current = () => screen.getByRole('group').getAttribute('aria-label');

describe('TestimonialRotator', () => {
  it('exposes only the current quote, with photo, stars and name', () => {
    render(<TestimonialRotator items={items} labels={labels} />);
    expect(current()).toBe('Quote 1 of 3');
    expect(screen.getByRole('group')).toHaveTextContent(/^Test AnaAna, Peru$/);
    expect(screen.getByRole('img', { name: 'Photo of Ana' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '5 out of 5 stars' })).toBeInTheDocument();
  });

  it('shows the initial without a photo, and the real rating', () => {
    render(<TestimonialRotator items={items.slice(1)} labels={labels} />);
    expect(screen.queryByRole('img', { name: /photo/i })).not.toBeInTheDocument();
    expect(screen.getByRole('group')).toHaveTextContent('BTest BenBen, Peru');
    const stars = screen.getByRole('img', { name: '4 out of 5 stars' });
    expect(stars.querySelectorAll('svg[fill="currentColor"]')).toHaveLength(4);
  });

  it('shuffles on load and still shows every guest exactly once', async () => {
    (Math.random as jest.Mock).mockReturnValue(0);
    render(<TestimonialRotator items={items} labels={labels} />);
    await act(() => new Promise<void>((done) => window.requestAnimationFrame(() => done())));
    const names = items.map(() => {
      const text = screen.getByRole('group').querySelector('blockquote')?.textContent;
      fireEvent.animationEnd(bar());
      return text;
    });
    expect(names).toEqual(['Test Ben', 'Test Cleo', 'Test Ana']);
  });

  it('moves on when the bar has filled, and wraps around', () => {
    render(<TestimonialRotator items={items} labels={labels} />);
    fireEvent.animationEnd(bar());
    expect(current()).toBe('Quote 2 of 3');
    fireEvent.animationEnd(bar());
    fireEvent.animationEnd(bar());
    expect(current()).toBe('Quote 1 of 3');
  });

  it('only runs on screen and pauses on hover and focus', () => {
    render(<TestimonialRotator items={items} labels={labels} />);
    expect(bar().style.animationPlayState).toBe('paused');
    intersect(true);
    expect(bar().style.animationPlayState).toBe('running');
    fireEvent.mouseEnter(region());
    expect(bar().style.animationPlayState).toBe('paused');
    fireEvent.mouseLeave(region());
    fireEvent.focus(screen.getByRole('button', { name: 'Quote 1 of 3' }));
    expect(bar().style.animationPlayState).toBe('paused');
  });

  it('changes by bar part, arrow keys and swipe, and then stops rotating', () => {
    render(<TestimonialRotator items={items} labels={labels} />);
    expect(bar()).toHaveClass('testimonial-progress');
    fireEvent.click(screen.getByRole('button', { name: 'Quote 3 of 3' }));
    expect(current()).toBe('Quote 3 of 3');
    expect(bar()).not.toHaveClass('testimonial-progress');

    fireEvent.keyDown(region(), { key: 'ArrowLeft' });
    expect(current()).toBe('Quote 2 of 3');
    fireEvent.pointerDown(region(), { clientX: 200, clientY: 10 });
    fireEvent.pointerUp(region(), { clientX: 100, clientY: 12 });
    expect(current()).toBe('Quote 3 of 3');
  });

  it('shows a single quote without controls', () => {
    render(<TestimonialRotator items={items.slice(0, 1)} labels={labels} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
