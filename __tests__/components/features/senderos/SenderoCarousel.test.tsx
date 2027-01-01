import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { SenderoCarousel } from '@/components/features/senderos/SenderoCarousel';

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ fill: _fill, ...props }: Record<string, unknown>) => <img {...props} />,
}));

const labels = {
  carousel: 'Karussell',
  slide: 'Foto',
  previous: 'Vorheriges Foto',
  next: 'Nächstes Foto',
  position: 'Foto {n} von {total}',
  pause: 'Anhalten',
  play: 'Abspielen',
};

const images = [
  { src: '/a.webp', alt: 'Monstera am Weg' },
  { src: '/b.webp', alt: 'Finca Ganday' },
  { src: '/c.webp', alt: 'Caldo' },
];

beforeAll(() => {
  window.matchMedia = jest.fn().mockReturnValue({ matches: false });
  // jsdom has no PointerEvent; a MouseEvent carries clientX/clientY for the swipe test
  if (!('PointerEvent' in window)) {
    (window as unknown as { PointerEvent: typeof MouseEvent }).PointerEvent = MouseEvent;
  }
});

describe('SenderoCarousel', () => {
  it('is a labelled carousel region', () => {
    render(<SenderoCarousel images={images} name="Sendero del Tigre" labels={labels} />);
    const region = screen.getByRole('region', { name: 'Sendero del Tigre' });
    expect(region).toHaveAttribute('aria-roledescription', 'Karussell');
  });

  it('moves with the arrow buttons, dots and keys, and announces the position', () => {
    render(<SenderoCarousel images={images} name="Sendero del Tigre" labels={labels} />);
    const live = screen.getByText('Foto 1 von 3', { selector: '[aria-live]' });

    fireEvent.click(screen.getByRole('button', { name: 'Nächstes Foto' }));
    expect(live).toHaveTextContent('Foto 2 von 3');

    fireEvent.click(screen.getByRole('button', { name: 'Vorheriges Foto' }));
    fireEvent.click(screen.getByRole('button', { name: 'Vorheriges Foto' }));
    expect(live).toHaveTextContent('Foto 3 von 3'); // wraps around

    fireEvent.click(screen.getByRole('button', { name: 'Foto 1 von 3' }));
    expect(live).toHaveTextContent('Foto 1 von 3');
    expect(screen.getByRole('button', { name: 'Foto 1 von 3' })).toHaveAttribute('aria-current', 'true');

    const region = screen.getByRole('region', { name: 'Sendero del Tigre' });
    fireEvent.keyDown(region, { key: 'ArrowRight' });
    expect(live).toHaveTextContent('Foto 2 von 3');
    fireEvent.keyDown(region, { key: 'ArrowLeft' });
    expect(live).toHaveTextContent('Foto 1 von 3');
  });

  it('hides the arrows on phones', () => {
    render(<SenderoCarousel images={images} name="Sendero del Tigre" labels={labels} />);
    expect(screen.getByRole('button', { name: 'Vorheriges Foto' })).toHaveClass('max-md:hidden');
    expect(screen.getByRole('button', { name: 'Nächstes Foto' })).toHaveClass('max-md:hidden');
  });

  it('keeps the chosen part of a cropped photo', () => {
    const cropped = [{ ...images[0], focus: 'bottom' as const, focusX: '20%' as const }, images[1]];
    render(<SenderoCarousel images={cropped} name="Sendero del Tigre" labels={labels} />);
    expect(screen.getByAltText('Monstera am Weg').style.objectPosition).toBe('20% bottom');
    expect(screen.getAllByAltText('Finca Ganday')[0].style.objectPosition).toBe('center center');
  });

  it('swipes with a horizontal drag', () => {
    render(<SenderoCarousel images={images} name="Sendero del Tigre" labels={labels} />);
    const region = screen.getByRole('region', { name: 'Sendero del Tigre' });
    fireEvent.pointerDown(region, { clientX: 300, clientY: 100 });
    fireEvent.pointerUp(region, { clientX: 200, clientY: 110 });
    expect(screen.getByText('Foto 2 von 3', { selector: '[aria-live]' })).toBeInTheDocument();
  });

  it('follows the pointer while dragging and snaps back after a short drag', () => {
    render(<SenderoCarousel images={images} name="Sendero del Tigre" labels={labels} />);
    const region = screen.getByRole('region', { name: 'Sendero del Tigre' });
    const row = screen.getByTestId('carousel-row');
    fireEvent.pointerDown(region, { clientX: 300, clientY: 100 });
    fireEvent.pointerMove(region, { clientX: 285, clientY: 100 });
    expect(row.style.transform).toContain('-15px');
    // Held for a second: too slow for a flick
    const up = new MouseEvent('pointerup', { bubbles: true, clientX: 285, clientY: 100 });
    Object.defineProperty(up, 'timeStamp', { value: Date.now() + 1000 });
    fireEvent(region, up);
    expect(row.style.transform).toContain('0px');
    expect(screen.getByText('Foto 1 von 3', { selector: '[aria-live]' })).toBeInTheDocument();
  });

  it('leaves vertical drags to the page', () => {
    render(<SenderoCarousel images={images} name="Sendero del Tigre" labels={labels} />);
    const region = screen.getByRole('region', { name: 'Sendero del Tigre' });
    fireEvent.pointerDown(region, { clientX: 300, clientY: 100 });
    fireEvent.pointerMove(region, { clientX: 250, clientY: 200 });
    fireEvent.pointerUp(region, { clientX: 250, clientY: 200 });
    expect(screen.getByText('Foto 1 von 3', { selector: '[aria-live]' })).toBeInTheDocument();
  });

  it('shows the swipe hint until the photos are moved', () => {
    render(<SenderoCarousel images={images} name="Sendero del Tigre" labels={labels} />);
    expect(screen.getByTestId('swipe-hint')).toHaveClass('opacity-90');
    fireEvent.click(screen.getByRole('button', { name: 'Nächstes Foto' }));
    expect(screen.getByTestId('swipe-hint')).toHaveClass('opacity-0');
  });

  it('only mounts the current and neighbouring photos', () => {
    const many = Array.from({ length: 6 }, (_, i) => ({ src: `/${i}.webp`, alt: `Foto ${i}` }));
    render(<SenderoCarousel images={many} name="Sendero del Agua" labels={labels} />);
    expect(document.querySelectorAll('img')).toHaveLength(3); // 0, 1 and the last
  });

  describe('autoplay of a small slideshow', () => {
    const original = window.IntersectionObserver;
    const live = () => screen.getByText(/^Foto \d von 3$/, { selector: '[aria-live]' });
    const wait = (ms: number) => act(() => void jest.advanceTimersByTime(ms));
    let seen: (() => void)[] = [];
    const show = () => {
      render(<SenderoCarousel compact autoplayMs={4000} images={images} name="Yoga" labels={labels} />);
      act(() => seen.forEach((scrolledTo) => scrolledTo()));
    };

    beforeEach(() => {
      jest.useFakeTimers();
      seen = [];
      window.IntersectionObserver = class {
        constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
          seen.push(() => cb([{ isIntersecting: true }]));
        }
        observe() {}
        disconnect() {}
      } as unknown as typeof IntersectionObserver;
    });
    afterEach(() => {
      jest.useRealTimers();
      window.IntersectionObserver = original;
      window.matchMedia = jest.fn().mockReturnValue({ matches: false });
    });

    it('stops with the pause button and goes on with play, also under the pointer', () => {
      show();
      wait(4000);
      expect(live()).toHaveTextContent('Foto 2 von 3');
      fireEvent.mouseEnter(screen.getByRole('region'));
      fireEvent.click(screen.getByRole('button', { name: 'Anhalten' }));
      fireEvent.mouseLeave(screen.getByRole('region'));
      wait(20000);
      expect(live()).toHaveTextContent('Foto 2 von 3');
      fireEvent.mouseEnter(screen.getByRole('region'));
      fireEvent.click(screen.getByRole('button', { name: 'Abspielen' }));
      wait(4000);
      expect(live()).toHaveTextContent('Foto 3 von 3');
    });

    it('stays where the visitor moved it', () => {
      show();
      fireEvent.click(screen.getByRole('button', { name: 'Nächstes Foto' }));
      wait(20000);
      expect(live()).toHaveTextContent('Foto 2 von 3');
      expect(screen.getByRole('button', { name: 'Abspielen' })).toBeInTheDocument();
    });

    it('keeps the first photo with reduced motion until play is pressed', () => {
      window.matchMedia = jest.fn().mockReturnValue({ matches: true });
      show();
      wait(20000);
      expect(live()).toHaveTextContent('Foto 1 von 3');
      fireEvent.click(screen.getByRole('button', { name: 'Abspielen' }));
      wait(4000);
      expect(live()).toHaveTextContent('Foto 2 von 3');
    });
  });

  it('shows the sendero name as a placeholder and no controls without photos', () => {
    render(<SenderoCarousel images={[]} name="Sendero Luminoso" labels={labels} tone="dusk" />);
    expect(screen.getByText('Sendero Luminoso')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
