import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { AccommodationSection } from '@/components/features/accommodation/AccommodationSection';

jest.mock('next-intl', () => ({
  useTranslations: (ns: string) =>
    Object.assign((key: string) => `${ns}.${key}`, {
      raw: () => ['Text 1', 'Text 2', 'Text 3', 'Text 4'],
      rich: (key: string) => `Text ${Number(key.split('.')[1]) + 1}`,
    }),
}));

jest.mock('@/components/features/senderos/SenderoCarousel', () => ({
  SenderoCarousel: ({ name, images, className }: { name: string; images: { src: string; alt: string }[]; className: string }) => (
    <div data-testid="carousel" className={className}>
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
    expect(screen.getAllByTestId('carousel')[0].compareDocumentPosition(heading)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('shows Casa Tacay as the only house, with photos, the text in two columns and four activities', () => {
    render(<AccommodationSection />);
    const ns = casa;
    expect(screen.getAllByRole('article')).toHaveLength(1);
    const house = screen.getByRole('article', { name: `${ns}.name` });
    expect(house).toHaveAttribute('id', 'casa-tacay');
    expect(within(house).getAllByTestId('carousel')[0]).toHaveTextContent(`${ns}.name`);
    const column = (text: string) => within(house).getByText(text).parentElement;
    expect(column('Text 1')).toBe(column('Text 2'));
    expect(column('Text 3')).toBe(column('Text 4'));
    expect(column('Text 1')).not.toBe(column('Text 3'));
    expect(within(house).getByRole('heading', { level: 3 })).toHaveTextContent(`${ns}.activitiesHeading`);
    expect(within(house).getAllByRole('listitem')).toHaveLength(4);
  });

  it('opens at the entrance, ends with the dog, and gives each photo its own alt text', () => {
    render(<AccommodationSection />);
    const house = screen.getByRole('article', { name: `${casa}.name` });
    const photos = within(within(house).getAllByTestId('carousel')[0]).getAllByRole('img');
    expect(photos[0]).toHaveAttribute('src', '/images/casa-tacay/11.webp');
    expect(photos.map((p) => p.getAttribute('alt'))).toEqual(
      ['11', '14', '15', '21', '17', '18', '19', '20', '22', '23', '24', '16'].map((n) => `${casa}.photoAlts.${n}`)
    );
  });

  it('shows a slideshow of four per activity and keeps the anchor older links lead to', () => {
    const { container } = render(<AccommodationSection />);
    const heading = container.querySelector('#casa-tacay-ruhetag') as HTMLElement;
    const row = heading.nextElementSibling as HTMLElement;
    const tile = (key: string) =>
      within(row).getByRole('heading', { name: `${casa}.activities.${key}.title` }).closest('li') as HTMLElement;
    const yoga = tile('yoga').querySelector('img') as HTMLElement;
    expect(yoga).toHaveAttribute('src', '/images/casa-tacay/yoga-stretch.webp');
    expect(yoga.parentElement).toHaveClass('aspect-square');
    expect(yoga.parentElement).not.toHaveClass('rounded-full');
    expect(tile('tasting').querySelector('img')).toHaveAttribute('src', '/images/casa-tacay/tasting-cherries.webp');
    expect(tile('painting').querySelector('img')).toHaveAttribute('src', '/images/casa-tacay/painting-easel.webp');
    for (const key of ['yoga', 'tasting', 'painting', 'birds']) {
      expect(within(tile(key)).getAllByRole('img')).toHaveLength(4);
    }
    expect(within(row).getByText(`${casa}.activities.birds.text`)).toBeInTheDocument();
  });
});
