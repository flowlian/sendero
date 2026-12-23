import React from 'react';
import { render, screen } from '@testing-library/react';
import { TourGrid } from '@/components/features/tourGrid/TourGrid';

jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: any) => <img {...props} />,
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

  it('renders the trail name in the card title', () => {
    const { container } = render(<TourGrid cards={cards} />);
    expect(container.textContent).toContain('Sendero del');
    expect(container.textContent).toContain('Tigre');
  });

  it('shows the one-liner under the title, with no hover overlay', () => {
    render(<TourGrid cards={[{ ...cards[0], subtitle: 'Organic Farm Lunch.' }]} />);
    expect(screen.getByText('Organic Farm Lunch.')).toBeInTheDocument();
    expect(screen.queryByText('Scenic and accessible rural loops')).not.toBeInTheDocument();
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
