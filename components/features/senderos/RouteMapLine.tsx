'use client';

import { pointAtKm, type RouteMap } from '@/lib/senderos/gpx';

/** Same colour as the drawn route exports (path-<key>.svg) */
const ROUTE_COLOUR = '#1E6A62';
/** Room around the line so the marker ring never clips */
const PAD = 8;

interface RouteMapLineProps {
  map: RouteMap;
  /** Draw the line on (the `trail-animate` CSS in globals.css) */
  animate: boolean;
  /** Change it to replay the draw */
  animKey?: number;
  /** km under the profile cursor; null hides the marker */
  cursorKm: number | null;
  className?: string;
}

/**
 * The route from its GPX, north up, drawn like the route exports. A ring marks
 * the spot the elevation profile cursor points at, like komoot.
 */
export function RouteMapLine({ map, animate, animKey = 0, cursorKm, className = '' }: RouteMapLineProps) {
  const d = map.points.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ');
  const marker = cursorKm === null ? null : pointAtKm(map.points, cursorKm, (p) => [p.x, p.y]);

  return (
    <svg
      viewBox={`${-PAD} ${-PAD} ${map.width + PAD * 2} ${map.height + PAD * 2}`}
      aria-hidden="true"
      data-testid="route-map"
      className={className}
    >
      <g key={animKey} className={`trail-svg-wrapper${animate ? ' trail-animate' : ''}`}>
        <path d={d} pathLength={1} fill="none" stroke={ROUTE_COLOUR} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {marker && (
        <circle
          data-testid="route-marker"
          cx={marker[0]}
          cy={marker[1]}
          r={5}
          fill="white"
          stroke={ROUTE_COLOUR}
          strokeWidth={2.5}
        />
      )}
    </svg>
  );
}
