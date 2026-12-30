'use client';

import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { isLoop, pointAtKm, type RouteMap } from '@/lib/senderos/gpx';
import { LINE_PX as LABEL_LINE_PX, placeLabels } from '@/lib/senderos/labels';

/** Same colour as the drawn route exports (path-<key>.svg) */
const ROUTE_COLOUR = '#1E6A62';
/** Room around the line so the marker ring never clips */
const PAD = 8;
/** Line width on screen, the same for every route however far it is scaled */
const LINE_PX = 3.5;
/** Below this width the place beside an end label gets its own line */
const NARROW_PX = 360;

interface EndLabel {
  /** "Ziel" */
  text: string;
  /** "Casa Tacay" */
  place?: string;
}

interface RouteMapLineProps {
  map: RouteMap;
  /** Draw the line on (the `trail-animate` CSS in globals.css) */
  animate: boolean;
  /** Change it to replay the draw */
  animKey?: number;
  /** km under the profile cursor; null hides the marker */
  cursorKm: number | null;
  /** Spots at the height picked on the profile axis */
  crossingKms?: number[];
  /** GPX km of the finish when the ride ends before the track does (the way back is in the GPX) */
  finishKm?: number;
  /** Names of start and finish; `loop` when both are the same spot */
  labels: { start: EndLabel; finish: EndLabel; loop: EndLabel };
  className?: string;
}

/**
 * The route from its GPX, north up, drawn like the route exports, with start
 * and finish. A ring marks the spot the elevation profile
 * cursor points at, like komoot.
 */
export function RouteMapLine({
  map,
  animate,
  animKey = 0,
  cursorKm,
  crossingKms = [],
  finishKm,
  labels,
  className = '',
}: RouteMapLineProps) {
  const d = map.points.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ');
  const at = (km: number) => pointAtKm(map.points, km, (p) => [p.x, p.y]);
  const marker = cursorKm === null ? null : at(cursorKm);

  // The route is scaled to fit its cell, so a wide one would get a thicker line.
  // Divide by the scale instead of `non-scaling-stroke`, which breaks the draw dash.
  const width = map.width + PAD * 2;
  const height = map.height + PAD * 2;
  const svgRef = useRef<ComponentRef<'svg'>>(null);
  const [cell, setCell] = useState({ w: width, h: height });
  useEffect(() => {
    const el = svgRef.current;
    if (!el || typeof window.ResizeObserver === 'undefined') return;
    const ro = new window.ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect;
      if (w > 0 && h > 0) setCell({ w, h });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const scale = Math.min(cell.w / width, cell.h / height);

  const loop = finishKm === undefined && isLoop(map);
  const start = map.points[0];
  const [finishX, finishY] = at(finishKm ?? map.points[map.points.length - 1].km);
  const finish = { x: finishX, y: finishY };
  const narrow = cell.w < NARROW_PX;
  const endText = ({ text, place }: EndLabel) => (place ? `${text}${narrow ? '\n' : ' · '}${place}` : text);
  const ends = loop
    ? [{ text: endText(labels.loop), x: start.x, y: start.y }]
    : [
        { text: endText(labels.start), x: start.x, y: start.y },
        { text: endText(labels.finish), x: finish.x, y: finish.y },
      ];

  // Labels are placed in screen px around the middle of the route, then scaled back
  const toPx = <T extends { x: number; y: number }>(p: T) => ({
    ...p,
    x: (p.x - map.width / 2) * scale,
    y: (p.y - map.height / 2) * scale,
  });
  const line = map.points.map(toPx);
  const bounds = { x0: -cell.w / 2, y0: -cell.h / 2, x1: cell.w / 2, y1: cell.h / 2 };
  const placed = placeLabels(ends.map(toPx), line, bounds);

  return (
    <svg
      ref={svgRef}
      viewBox={`${-PAD} ${-PAD} ${width} ${height}`}
      aria-hidden="true"
      data-testid="route-map"
      className={`overflow-visible ${className}`}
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
      {!loop && (
        <circle
          data-testid="route-finish"
          cx={finish.x}
          cy={finish.y}
          r={6 / scale}
          fill="white"
          stroke={ROUTE_COLOUR}
          strokeWidth={LINE_PX / scale}
        />
      )}
      <circle
        data-testid="route-start"
        cx={start.x}
        cy={start.y}
        r={7 / scale}
        fill={ROUTE_COLOUR}
        stroke="white"
        strokeWidth={2 / scale}
      />
      {placed.map((l) => (
        <text
          key={l.text}
          y={l.middle / scale + map.height / 2}
          textAnchor={l.align}
          dominantBaseline="central"
          className="fill-foreground stroke-white font-bold"
          style={{ fontSize: 12 / scale, strokeWidth: 4 / scale, paintOrder: 'stroke', strokeLinejoin: 'round' }}
        >
          {l.text.split('\n').map((row, n, rows) => (
            <tspan
              key={row}
              x={l.textX / scale + map.width / 2}
              dy={(n === 0 ? (-(rows.length - 1) / 2) * LABEL_LINE_PX : LABEL_LINE_PX) / scale}
            >
              {row}
            </tspan>
          ))}
        </text>
      ))}
      {crossingKms.map((km) => {
        const [cx, cy] = at(km);
        return (
          <circle
            key={km}
            data-testid="route-crossing"
            cx={cx}
            cy={cy}
            r={5 / scale}
            className="fill-foreground stroke-white"
            strokeWidth={2 / scale}
          />
        );
      })}
      {marker && (
        // Black ring, the same as the cursor on the profile
        <circle
          data-testid="route-marker"
          cx={marker[0]}
          cy={marker[1]}
          r={6 / scale}
          className="fill-white stroke-foreground"
          strokeWidth={2.5 / scale}
        />
      )}
    </svg>
  );
}
