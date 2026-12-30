import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { SenderoBlock } from '@/components/features/senderos/SenderoBlock';
import { buildRouteMap, buildRouteProfile } from '@/lib/senderos/gpx';

const messages: Record<string, string> = {
  'tourGrid.cards.tigre.name': 'Sendero del Tigre',
  'senderos.rideHeading': 'Die Strecke',
  'senderos.experienceHeading': 'Das Erlebnis',
  'senderos.blocks.tigre.ride': '<p>Eine <b>leichte</b> erste Fahrt.</p><p>Und dann ein Ausblick.</p>',
  'senderos.blocks.tigre.experience': '<p>Ein Halt an einem Aussichtspunkt.</p>',
  'senderos.facts.distance': 'Distanz',
  'senderos.facts.ascent': 'Aufstieg',
  'senderos.facts.descent': 'Abstieg',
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
  'senderos.swipeHint': 'Wisch über das Profil',
  'senderos.detailsToggle': 'Höhenprofil & Karte',
  'senderos.map.start': 'Start',
  'senderos.map.finish': 'Ziel',
  'senderos.map.loop': 'Start & Ziel',
};

jest.mock('next-intl', () => ({
  useLocale: () => 'de',
  useTranslations: (ns: string) => {
    const t = (key: string, values?: Record<string, string | number>) =>
      (messages[`${ns}.${key}`] ?? `${ns}.${key}`).replace(/\{(\w+)\}/g, (_: string, k: string) =>
        String(values?.[k] ?? `{${k}}`)
      );
    // Only <p> with <b> inside is used in the copy
    type Tag = (chunks: React.ReactNode) => React.ReactNode;
    t.rich = (key: string, tags: { p: Tag; b: Tag }) =>
      [...t(key).matchAll(/<p>(.*?)<\/p>/g)].map(([, text], n) => (
        <React.Fragment key={n}>
          {tags.p(
            text
              .split(/<b>(.*?)<\/b>/)
              .map((part, i) => <React.Fragment key={i}>{i % 2 ? tags.b(part) : part}</React.Fragment>)
          )}
        </React.Fragment>
      ));
    return t;
  },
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
  color: '#d84900',
  images: [{ src: '/tours/sendero-tigre.webp', alt: 'Sendero del Tigre' }],
  pathSrc: '/svg/trails/elements/path-tigre.svg',
  figures: { distanceKm: 20, ascentM: 320 },
  profile: null,
};

const gpxText = (points: [number, number][]) =>
  `<gpx>${points.map(([lat, ele]) => `<trkpt lat="${lat}" lon="-75.7"><ele>${ele}</ele></trkpt>`).join('')}</gpx>`;
const gpx = (points: [number, number][]) => buildRouteProfile(gpxText(points));

/** Figure by its (screen reader) label */
const figure = (label: string) => screen.getByText(label).closest('div')?.querySelector('dd')?.textContent;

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
    const title = screen.getByRole('heading', { level: 2 });
    expect(title).toHaveTextContent('Sendero del Tigre');
    // Under the photos, right above the ride
    const photos = screen.getByRole('region', { name: 'Sendero del Tigre' });
    expect(photos.compareDocumentPosition(title)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(title.compareDocumentPosition(screen.getByRole('heading', { name: 'Die Strecke' }))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
  });

  it('keeps profile and map closed on phones until the button is pressed', () => {
    render(<SenderoBlock {...base} />);
    const toggle = screen.getByRole('button', { name: 'Höhenprofil & Karte' });
    const panels = toggle.getAttribute('aria-controls')!.split(' ').map((id) => document.getElementById(id));
    expect(panels).toHaveLength(2);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    panels.forEach((panel) => expect(panel).toHaveClass('max-md:hidden'));

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    panels.forEach((panel) => expect(panel).not.toHaveClass('max-md:hidden'));

    fireEvent.click(toggle);
    panels.forEach((panel) => expect(panel).toHaveClass('max-md:hidden'));
  });

  it('shows everything at once: photos, ride with its keywords in bold, experience, route', () => {
    render(<SenderoBlock {...base} />);
    expect(screen.getByRole('region', { name: 'Sendero del Tigre' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Die Strecke' })).toBeInTheDocument();
    expect(screen.getByText('Ein Halt an einem Aussichtspunkt.')).toBeInTheDocument();
    expect(screen.getByTestId('trail-path')).toBeInTheDocument();
    expect(screen.getByText('leichte').tagName).toBe('STRONG');
    expect(screen.getByText('Und dann ein Ausblick.').tagName).toBe('P');
    // Route on the surface pattern from Figma: only the pattern fades, not the route
    const surface = screen.getByTestId('map-surface');
    expect(surface.style.backgroundImage).toContain('/svg/trails/surface.svg');
    expect(surface).toHaveClass('map-surface-fade');
    expect(screen.getByTestId('trail-path').closest('.map-surface-fade')).toBeNull();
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
    render(
      <SenderoBlock {...base} profile={profile} routeMap={routeMap} figures={{ distanceKm: 2.2, ascentM: 50 }} />
    );
    expect(screen.queryByTestId('trail-path')).not.toBeInTheDocument();
    expect(screen.getByTestId('route-map').querySelector('path')).toHaveAttribute('pathLength', '1');
    expect(screen.queryByTestId('route-marker')).not.toBeInTheDocument();

    // Pointer halfway across the plot (the svg is 600 wide in jsdom's fake box)
    const svg = screen.getByRole('img', { name: /Höhenprofil:/ });
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 600, height: 200, right: 600, bottom: 200, x: 0, y: 0, toJSON: () => ({}) });
    const hit = screen.getByTestId('profile-plot');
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

  describe('map details', () => {
    const points: [number, number][] = [
      [4.8, 1154],
      [4.81, 1253],
      [4.82, 1180],
    ];
    const route = { profile: gpx(points), routeMap: buildRouteMap(gpxText(points)), figures: { distanceKm: 2.2 } };

    it('marks only start and finish, with the house beside the start', () => {
      render(
        <SenderoBlock {...base} {...route} startPlace="Casa Tacay" />
      );
      const map = screen.getByTestId('route-map');
      expect([...map.querySelectorAll('text')].map((n) => n.textContent)).toEqual(['StartCasa Tacay', 'Ziel']);
      expect(screen.getByTestId('route-finish')).toBeInTheDocument();
      expect(map.querySelectorAll('circle')).toHaveLength(2);
    });

    it('shows one marker when the route ends where it began', () => {
      const loop: [number, number][] = [[4.8, 1154], [4.81, 1253], [4.8, 1154]];
      render(<SenderoBlock {...base} {...route} profile={gpx(loop)} routeMap={buildRouteMap(gpxText(loop))} />);
      expect(screen.getByText('Start & Ziel')).toBeInTheDocument();
      expect(screen.queryByTestId('route-finish')).not.toBeInTheDocument();
    });

    it('names the place of a loop, and splits start and finish when the ride ends on the way', () => {
      const pts: [number, number][] = [[4.8, 1154], [4.81, 1253], [4.8, 1154]];
      const loop = { ...route, profile: gpx(pts), routeMap: buildRouteMap(gpxText(pts)), startPlace: 'Casa Tacay' };
      const { rerender } = render(<SenderoBlock {...base} {...loop} />);
      // jsdom has no layout, so the map counts as narrow and the place gets its own line
      expect(screen.getByText('Start & Ziel').closest('text')).toHaveTextContent('Start & ZielCasa Tacay');
      rerender(<SenderoBlock {...base} {...loop} finishKm={1.1} />);
      expect(screen.getByText('Start').closest('text')).toHaveTextContent('StartCasa Tacay');
      expect(screen.getByText('Ziel').closest('text')).toHaveTextContent(/^Ziel$/);
      const [start, finish] = ['route-start', 'route-finish'].map((id) => Number(screen.getByTestId(id).getAttribute('cy')));
      expect(start - finish).toBeGreaterThan(200);
    });

    it('puts the figures below the chart, as large as its heading, with icons in its colour', () => {
      render(<SenderoBlock {...base} {...route} />);
      const figures = screen.getByText('Höchster Punkt').closest('dl')!;
      const after = Node.DOCUMENT_POSITION_FOLLOWING;
      expect(screen.getByRole('img', { name: /Höhenprofil:/ }).compareDocumentPosition(figures) & after).toBeTruthy();
      expect(figures.querySelector('dd')).toHaveClass('text-lg', 'font-bold');
      figures.querySelectorAll('svg').forEach((icon) => expect(icon).toHaveClass('text-(--sendero-color)'));
    });

    it('marks where the route crosses a height while its number is hovered', () => {
      render(<SenderoBlock {...base} {...route} />);
      const number = screen.getByTestId('height-1200');
      fireEvent.pointerEnter(number);
      expect(screen.getAllByTestId('profile-crossing')).toHaveLength(2);
      expect(screen.getAllByTestId('route-crossing')).toHaveLength(2);
      fireEvent.pointerLeave(number);
      expect(screen.queryByTestId('route-crossing')).not.toBeInTheDocument();
    });
  });
});
