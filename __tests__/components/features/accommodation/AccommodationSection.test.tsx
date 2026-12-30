import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { AccommodationSection } from '@/components/features/accommodation/AccommodationSection';

jest.mock('next-intl', () => ({
  useTranslations: (ns: string) =>
    Object.assign((key: string) => `${ns}.${key}`, { raw: () => ['Text 1', 'Text 2', 'Text 3', 'Text 4'] }),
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

describe('AccommodationSection', () => {
  it('has its heading under the photos', () => {
    render(<AccommodationSection />);
    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent('accommodation.heading');
    expect(screen.getByTestId('carousel').compareDocumentPosition(heading)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('shows Casa Tacay as the only house, with photos, the text in two columns and four activities', () => {
    render(<AccommodationSection />);
    const ns = casa;
    expect(screen.getAllByRole('article')).toHaveLength(1);
    const house = screen.getByRole('article', { name: `${ns}.name` });
    expect(house).toHaveAttribute('id', 'casa-tacay');
    expect(within(house).getByTestId('carousel')).toHaveTextContent(`${ns}.name`);
    const column = (text: string) => within(house).getByText(text).parentElement;
    expect(column('Text 1')).toBe(column('Text 2'));
    expect(column('Text 3')).toBe(column('Text 4'));
    expect(column('Text 1')).not.toBe(column('Text 3'));
    expect(within(house).getByRole('heading', { level: 3 })).toHaveTextContent(`${ns}.activitiesHeading`);
    expect(within(house).getAllByRole('listitem')).toHaveLength(4);
  });

  it('opens with the coffee picking, then the house and garden, and ends with the workshop, each with its own alt text', () => {
    render(<AccommodationSection />);
    const house = screen.getByRole('article', { name: `${casa}.name` });
    const photos = within(within(house).getByTestId('carousel')).getAllByRole('img');
    expect(photos).toHaveLength(9);
    expect(photos[0]).toHaveAttribute('src', '/images/casa-tacay/10.webp');
    expect(photos[0]).toHaveAttribute('alt', `${casa}.photoAlts.10`);
    expect(photos[1]).toHaveAttribute('alt', `${casa}.photoAlt`);
    expect(photos.slice(2).map((p) => p.getAttribute('alt'))).toEqual(
      ['11', '02', '04', '05', '08', '12', '13'].map((n) => `${casa}.photoAlts.${n}`)
    );
  });

  it('shows the Casa Tacay photo and keeps the anchor the Café card leads to', () => {
    const { container } = render(<AccommodationSection />);
    expect(screen.getByRole('img', { name: `${casa}.photoAlt` })).toHaveAttribute('src', '/images/casa-tacay/01.webp');
    const heading = container.querySelector('#casa-tacay-ruhetag') as HTMLElement;
    const row = heading.nextElementSibling as HTMLElement;
    const tile = (key: string) =>
      within(row).getByRole('heading', { name: `${casa}.activities.${key}.title` }).closest('li') as HTMLElement;
    const yoga = tile('yoga').querySelector('img') as HTMLElement;
    expect(yoga).toHaveAttribute('src', '/images/casa-tacay/yoga-three.webp');
    expect(yoga.parentElement).toHaveClass('aspect-square');
    expect(yoga.parentElement).not.toHaveClass('rounded-full');
    expect(tile('tasting').querySelector('img')).toHaveAttribute('src', '/images/casa-tacay/tasting-bag.webp');
    expect(tile('painting').querySelector('img')).toHaveAttribute('src', '/images/casa-tacay/painting.webp');
    expect(within(row).getByText(`${casa}.activities.birds.text`)).toBeInTheDocument();
  });
});
