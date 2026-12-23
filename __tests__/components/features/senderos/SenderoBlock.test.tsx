import React from 'react';
import { render, screen } from '@testing-library/react';
import { SenderoBlock } from '@/components/features/senderos/SenderoBlock';
import { buildRouteProfile } from '@/lib/senderos/gpx';

const messages: Record<string, string> = {
  'tourGrid.cards.tigre.name': 'Sendero del Tigre',
  'senderos.rideHeading': 'Die Ride',
  'senderos.experienceHeading': 'Das Erlebnis',
  'senderos.blocks.tigre.ride': 'Eine leichte erste Fahrt.',
  'senderos.blocks.tigre.experience': 'Ein Halt an einem Aussichtspunkt.',
  'senderos.facts.distance': 'Distanz',
  'senderos.facts.ascent': 'Aufstieg',
  'senderos.facts.descent': 'Abstieg',
  'senderos.facts.difficulty': 'Schwierigkeit',
  'senderos.difficulty.easy': 'Einfach',
  'senderos.profile': 'Höhenprofil: {min} bis {max} m auf {km} km',
  'senderos.profileTitle': 'Höhenprofil',
  'senderos.stats.ascent': 'Anstieg',
  'senderos.stats.descent': 'Abstieg',
  'senderos.stats.highest': 'Höchster Punkt',
  'senderos.stats.lowest': 'Tiefster Punkt',
  'senderos.carousel.carousel': 'Karussell',
  'senderos.carousel.slide': 'Foto',
  'senderos.carousel.previous': 'Vorheriges Foto',
  'senderos.carousel.next': 'Nächstes Foto',
  'senderos.carousel.position': 'Foto {n} von {total}',
};

jest.mock('next-intl', () => ({
  useLocale: () => 'de',
  useTranslations: (ns: string) => (key: string, values?: Record<string, string | number>) =>
    (messages[`${ns}.${key}`] ?? `${ns}.${key}`).replace(/\{(\w+)\}/g, (_: string, k: string) =>
      String(values?.[k] ?? `{${k}}`)
    ),
}));

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ fill: _fill, ...props }: Record<string, unknown>) => <img {...props} />,
}));

jest.mock('@/components/features/senderos/TrailPath', () => ({
  TrailPath: () => <div data-testid="trail-path" />,
}));

const base = {
  senderoKey: 'tigre',
  anchor: 'sendero-tigre',
  images: [{ src: '/tours/sendero-tigre.webp', alt: 'Sendero del Tigre' }],
  pathSrc: '/svg/trails/elements/path-tigre.svg',
  figures: { distanceKm: 20, ascentM: 320 },
  difficulty: 'easy' as const,
  profile: null,
};

const gpx = (points: [number, number][]) =>
  buildRouteProfile(
    `<gpx>${points.map(([lat, ele]) => `<trkpt lat="${lat}" lon="-75.7"><ele>${ele}</ele></trkpt>`).join('')}</gpx>`
  );

/** Visible figure value by its label (the label sits below its value) */
const figure = (label: string) => screen.getByText(label).parentElement?.querySelector('dd')?.textContent;

describe('SenderoBlock', () => {
  beforeEach(() => {
    window.matchMedia = jest.fn().mockReturnValue({ matches: false, addEventListener: jest.fn(), removeEventListener: jest.fn() });
  });

  it('is an article reachable by its hash, titled with the sendero name', () => {
    render(<SenderoBlock {...base} />);
    const article = screen.getByRole('article', { name: 'Sendero del Tigre' });
    expect(article).toHaveAttribute('id', 'sendero-tigre');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Sendero del Tigre');
  });

  it('shows everything at once: photos, ride, experience, route with its difficulty', () => {
    render(<SenderoBlock {...base} />);
    expect(screen.getByRole('region', { name: 'Sendero del Tigre' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Die Ride' })).toBeInTheDocument();
    expect(screen.getByText('Ein Halt an einem Aussichtspunkt.')).toBeInTheDocument();
    expect(screen.getByTestId('trail-path')).toBeInTheDocument();
    expect(screen.getByText('Einfach')).toHaveClass('bg-landscape-verde-musgo', 'text-white');
    // Route on the surface pattern from Figma
    const map = screen.getByTestId('trail-path').closest('[style]') as HTMLElement;
    expect(map.style.backgroundImage).toContain('/svg/trails/surface.svg');
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('shows the card figures in place of the profile without a GPX', () => {
    render(<SenderoBlock {...base} />);
    expect(screen.queryByRole('img', { name: /Höhenprofil/ })).not.toBeInTheDocument();
    expect(figure('Distanz')).toBe('20 km');
    expect(figure('Anstieg')).toBe('320 m');
  });

  it('shows the profile with komoot style figures, highest and lowest rounded to 10 m', () => {
    const profile = gpx([
      [4.8, 1154],
      [4.81, 1203],
      [4.82, 1180],
    ]);
    render(<SenderoBlock {...base} profile={profile} figures={{ distanceKm: 25.1, ascentM: 160, descentM: 150 }} />);
    expect(screen.getByRole('heading', { name: 'Höhenprofil' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Höhenprofil: 1.150 bis 1.200 m auf 25,1 km' })).toBeInTheDocument();
    expect(figure('Anstieg')).toBe('160 m');
    expect(figure('Abstieg')).toBe('150 m');
    expect(figure('Höchster Punkt')).toBe('1.200 m');
    expect(figure('Tiefster Punkt')).toBe('1.150 m');
  });
});
