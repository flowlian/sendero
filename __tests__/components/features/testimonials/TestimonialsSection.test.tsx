import React from 'react';
import { render, screen } from '@testing-library/react';
import { TestimonialsSection } from '@/components/features/testimonials/TestimonialsSection';
import { testimonials, type TestimonialPage } from '@/lib/data/testimonials';
import de from '@/messages/de.json';

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ fill: _fill, ...props }: Record<string, unknown>) => <img {...props} />,
}));
jest.mock('next-intl', () => {
  const messages = jest.requireActual('@/messages/de.json');
  const items = { nora: { quote: 'Testzitat', name: 'Testname', country: 'Testland' } };
  return {
    useTranslations: (ns: string) => {
      const get = (path: string) =>
        path === 'items' ? items : path.split('.').reduce((node, part) => node[part], messages[ns]);
      return Object.assign(
        (path: string, values: Record<string, unknown> = {}) =>
          get(path).replace(/\{(\w+)\}/g, (_: string, k: string) => String(values[k])),
        { raw: get }
      );
    },
  };
});
jest.mock('@/lib/data/testimonials', () => ({ testimonials: [] }));

const show = (page: TestimonialPage = 'home') => render(<TestimonialsSection page={page} />);

afterEach(() => {
  testimonials.length = 0;
});

describe('TestimonialsSection', () => {
  it('keeps the intro paragraph while there are no quotes', () => {
    show();
    expect(screen.getByRole('heading', { name: de.heroIntro.heading })).toBeInTheDocument();
    expect(screen.getByText(de.heroIntro.subtitle)).toBeInTheDocument();
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });

  it('shows the review instead once there is one', () => {
    testimonials.push({ key: 'nora', page: 'home', rating: 5 });
    show();
    expect(screen.getByRole('heading', { name: de.heroIntro.heading })).toBeInTheDocument();
    expect(screen.getByText('„Testzitat“')).toBeInTheDocument();
    expect(screen.getByText('Testname, Testland')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '5 von 5 Sternen' })).toBeInTheDocument();
    expect(screen.queryByText(de.heroIntro.subtitle)).not.toBeInTheDocument();
  });

  it('leaves out the reviews of the other page', () => {
    testimonials.push({ key: 'nora', page: 'home', rating: 5 });
    show('anfragen');
    expect(screen.queryByText('„Testzitat“')).not.toBeInTheDocument();
    expect(screen.getByText(de.heroIntro.subtitle)).toBeInTheDocument();
  });
});
