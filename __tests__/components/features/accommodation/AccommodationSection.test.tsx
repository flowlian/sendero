import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { AccommodationSection } from '@/components/features/accommodation/AccommodationSection';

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

const casa = 'accommodation.houses.casaTacay';
const caporal = 'accommodation.houses.haciendaCaporal';

describe('AccommodationSection', () => {
  it('opens with the heading and says the house depends on availability', () => {
    render(<AccommodationSection />);
    expect(screen.getByRole('heading', { level: 2, name: 'accommodation.heading' })).toBeInTheDocument();
    expect(screen.getByText('accommodation.availability')).toBeInTheDocument();
  });

  it.each([
    [casa, 'casa-tacay'],
    [caporal, 'hacienda-caporal'],
  ])('shows %s with photos, two paragraphs and four activities', (ns, anchor) => {
    render(<AccommodationSection />);
    const house = screen.getByRole('article', { name: `${ns}.name` });
    expect(house).toHaveAttribute('id', anchor);
    expect(within(house).getByTestId('carousel')).toHaveTextContent(`${ns}.name`);
    expect(within(house).getByText(`${ns}.intro`).parentElement).toBe(
      within(house).getByText(`${ns}.unwind`).parentElement
    );
    expect(within(house).getAllByRole('listitem')).toHaveLength(4);
  });

  it('follows the house with the Café photos, each with its own alt text', () => {
    render(<AccommodationSection />);
    const house = screen.getByRole('article', { name: `${casa}.name` });
    const photos = within(within(house).getByTestId('carousel')).getAllByRole('img');
    expect(photos).toHaveLength(9);
    expect(photos[1]).toHaveAttribute('alt', `${casa}.photoAlts.02`);
  });

  it('shows the Casa Tacay photo and keeps the anchor the Café card leads to', () => {
    const { container } = render(<AccommodationSection />);
    expect(screen.getByRole('img', { name: `${casa}.photoAlt` })).toHaveAttribute('src', '/images/casa-tacay/01.webp');
    const row = container.querySelector('#casa-tacay-ruhetag') as HTMLElement;
    expect(within(row).getByRole('img', { name: `${casa}.activities.yoga.title` })).toHaveAttribute(
      'src',
      '/images/casa-tacay/yoga.webp'
    );
    expect(within(row).getByText(`${casa}.activities.birds.text`)).toBeInTheDocument();
  });
});
