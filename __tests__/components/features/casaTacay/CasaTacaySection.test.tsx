import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { CasaTacaySection } from '@/components/features/casaTacay/CasaTacaySection';

jest.mock('next-intl', () => ({
  useTranslations: (ns: string) => (key: string) => `${ns}.${key}`,
}));

jest.mock('@/components/features/senderos/SenderoCarousel', () => ({
  SenderoCarousel: ({ name, images }: { name: string; images: { src: string; alt: string }[] }) => (
    <div data-testid="carousel">
      {name}
      {images.map((img) => (
        <img key={img.src} src={img.src} alt={img.alt} />
      ))}
    </div>
  ),
}));

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ fill: _fill, ...props }: Record<string, unknown>) => <img {...props} />,
}));

jest.mock('@/components/ui/Container', () => ({
  Container: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe('CasaTacaySection', () => {
  it('shows the house like a sendero block: heading, photos, two paragraphs, no background photo', () => {
    const { container } = render(<CasaTacaySection />);
    const section = screen.getByRole('region', { name: /casaTacay.headingName/ });
    expect(section).toHaveAttribute('id', 'casa-tacay');
    expect(container.querySelector('img[src="/Hero Newsletter.png"]')).toBeNull();
    expect(screen.getByTestId('carousel')).toHaveTextContent('Casa Tacay');
    // The house itself, in its own colours (no overlay)
    expect(screen.getByRole('img', { name: 'casaTacay.photoAlt' })).toHaveAttribute('src', '/images/casa-tacay/01.webp');
    const intro = screen.getByText('casaTacay.intro');
    expect(intro.parentElement).toBe(screen.getByText('casaTacay.unwind').parentElement);
    expect(intro.parentElement?.querySelector('h3')).toBeNull();
  });

  it('shows the four rest day options as square photos with one sentence, where the Café card leads', () => {
    const { container } = render(<CasaTacaySection />);
    const row = container.querySelector('#casa-tacay-ruhetag') as HTMLElement;
    const tiles = within(row).getAllByRole('listitem');
    expect(tiles).toHaveLength(4);
    expect(within(row).queryByRole('heading')).not.toBeInTheDocument();
    expect(within(row).queryByText('casaTacay.bookable')).not.toBeInTheDocument();
    expect(within(tiles[0]).getByRole('img', { name: 'casaTacay.activities.yoga.title' })).toHaveClass('aspect-square');
    expect(within(tiles[3]).getByText('casaTacay.activities.birds.text')).toBeInTheDocument();
  });
});
