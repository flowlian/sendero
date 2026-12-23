import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { SenderoBlock } from '@/components/features/senderos/SenderoBlock';
import { buildRouteMap, buildRouteProfile } from '@/lib/senderos/gpx';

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
  'senderos.cursor': '{km} km · {ele} m',
  'senderos.profileHint': 'Über das Höhenprofil fahren.',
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

const gpxText = (points: [number, number][]) =>
  `<gpx>${points.map(([lat, ele]) => `<trkpt lat="${lat}" lon="-75.7"><ele>${ele}</ele></trkpt>`).join('')}</gpx>`;
const gpx = (points: [number, number][]) => buildRouteProfile(gpxText(points));

/** Visible figure value by its label (the label sits below its value) */
const figure = (label: string) => screen.getByText(label).parentElement?.querySelector('dd')?.textContent;

// jsdom has no PointerEvent: without it fireEvent.pointerMove drops clientX
if (typeof window.PointerEvent === 'undefined') {
  class PointerEventPolyfill extends MouseEvent {
    pointerType: string;
    constructor(type: string, init: ConstructorParameters<typeof MouseEvent>[1] & { pointerType?: string } = {}) {
      super(type, init);
      this.pointerType = init.pointerType ?? 'mouse';
    }
  }
  (window as unknown as { PointerEvent: typeof PointerEventPolyfill }).PointerEvent = PointerEventPolyfill;
}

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
    // Difficulty chip top left of the map
    expect(screen.getByText('Einfach').closest('p')).toHaveClass('left-3', 'top-3');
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

  it('draws the route from the GPX and moves a ring on it with the profile cursor', () => {
    const points: [number, number][] = [
      [4.8, 1154],
      [4.81, 1203],
      [4.82, 1180],
    ];
    const profile = gpx(points);
    const routeMap = buildRouteMap(gpxText(points));
    const { container } = render(
      <SenderoBlock {...base} profile={profile} routeMap={routeMap} figures={{ distanceKm: 2.2, ascentM: 50 }} />
    );
    expect(screen.queryByTestId('trail-path')).not.toBeInTheDocument();
    expect(screen.getByTestId('route-map').querySelector('path')).toHaveAttribute('pathLength', '1');
    expect(screen.queryByTestId('route-marker')).not.toBeInTheDocument();

    // Pointer halfway across the plot (the svg is 600 wide in jsdom's fake box)
    const svg = screen.getByRole('img', { name: /Höhenprofil:/ });
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 600, height: 200, right: 600, bottom: 200, x: 0, y: 0, toJSON: () => ({}) });
    const hit = container.querySelector('rect[fill="transparent"]')!;
    fireEvent.pointerMove(hit, { clientX: 80 + 255, clientY: 100 });
    expect(screen.getByTestId('profile-cursor')).toBeInTheDocument();
    expect(screen.getByTestId('route-marker')).toBeInTheDocument();
    expect(screen.getByText(/^1,1 km · 1\.\d{3} m$/)).toBeInTheDocument();

    fireEvent.pointerLeave(hit);
    expect(screen.queryByTestId('route-marker')).not.toBeInTheDocument();
  });

  it('moves the cursor with the arrow keys', () => {
    const points: [number, number][] = [
      [4.8, 1154],
      [4.81, 1203],
      [4.82, 1180],
    ];
    render(
      <SenderoBlock {...base} profile={gpx(points)} routeMap={buildRouteMap(gpxText(points))} figures={{ distanceKm: 2.2 }} />
    );
    const svg = screen.getByRole('img', { name: /Höhenprofil:/ });
    expect(svg).toHaveAttribute('tabindex', '0');
    // The first press puts the cursor at the start, the next ones walk 0,5 km
    fireEvent.keyDown(svg, { key: 'ArrowRight' });
    expect(screen.getByText(/^0 km · 1\.154 m$/)).toBeInTheDocument();
    fireEvent.keyDown(svg, { key: 'ArrowRight' });
    expect(screen.getByText(/^0,5 km · /)).toBeInTheDocument();
    fireEvent.keyDown(svg, { key: 'Escape' });
    expect(screen.queryByTestId('route-marker')).not.toBeInTheDocument();
  });
});
