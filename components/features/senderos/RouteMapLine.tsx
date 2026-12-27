'use client';

import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { pointAtKm, type RouteMap } from '@/lib/senderos/gpx';

/** Same colour as the drawn route exports (path-<key>.svg) */
const ROUTE_COLOUR = '#1E6A62';
/** Room around the line so the marker ring never clips */
const PAD = 8;
/** Line width on screen, the same for every route however far it is scaled */
const LINE_PX = 2.5;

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

  // The route is scaled to fit its cell, so a wide one would get a thicker line.
  // Divide by the scale instead of `non-scaling-stroke`, which breaks the draw dash.
  const width = map.width + PAD * 2;
  const height = map.height + PAD * 2;
  const svgRef = useRef<ComponentRef<'svg'>>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = svgRef.current;
    if (!el || typeof window.ResizeObserver === 'undefined') return;
    const ro = new window.ResizeObserver(([entry]) => {
      const box = entry.contentRect;
      const next = Math.min(box.width / width, box.height / height);
      if (next > 0) setScale(next);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, height]);

  return (
    <svg
      ref={svgRef}
      viewBox={`${-PAD} ${-PAD} ${width} ${height}`}
      aria-hidden="true"
      data-testid="route-map"
      className={className}
    >
      <g key={animKey} className={`trail-svg-wrapper${animate ? ' trail-animate' : ''}`}>
        <path
          d={d}
          pathLength={1}
          fill="none"
          stroke={ROUTE_COLOUR}
          style={{ strokeWidth: LINE_PX / scale }}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      {marker && (
        <circle
          data-testid="route-marker"
          cx={marker[0]}
          cy={marker[1]}
          r={5 / scale}
          fill="white"
          stroke={ROUTE_COLOUR}
          strokeWidth={LINE_PX / scale}
        />
      )}
    </svg>
  );
}
