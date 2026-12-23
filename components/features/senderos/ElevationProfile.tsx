import type { ProfilePoint } from '@/lib/senderos/gpx';
import { formatKm, formatNumber } from '@/lib/senderos/format';

interface ElevationProfileProps {
  points: ProfilePoint[];
  minEle: number;
  maxEle: number;
  /** Distance shown at the end of the axis (komoot's figure may differ slightly from the GPX) */
  totalKm?: number;
  /** Accessible summary, e.g. "Höhenprofil: 1.154 bis 1.242 m über 22,2 km" */
  label: string;
  locale: string;
  className?: string;
}

const W = 600;
const H = 200;
const PAD = { top: 10, right: 10, bottom: 34, left: 80 };

/** Round step for about `target` ticks over a range. */
function niceStep(range: number, target: number): number {
  const raw = range / target;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const n = raw / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
}

/**
 * Height axis with generous headroom, like komoot: a rolling ride reads as
 * rolling, not as a wall. At least 150 m and twice the ride's own range.
 */
export function heightDomain(minEle: number, maxEle: number) {
  const range = maxEle - minEle;
  const span = Math.max(range * 2, 150);
  const step = niceStep(span, 3);
  const pad = span - range;
  return {
    yMin: Math.floor((minEle - pad * 0.4) / step) * step,
    yMax: Math.ceil((maxEle + pad * 0.6) / step) * step,
    step,
  };
}

/** SVG area chart in the komoot manner: wide and flat, dashed grid, km on x, metres on y. */
export function ElevationProfile({
  points,
  minEle,
  maxEle,
  totalKm,
  label,
  locale,
  className = '',
}: ElevationProfileProps) {
  const gpxKm = points[points.length - 1]?.km ?? 0;
  const endKm = totalKm ?? gpxKm;
  const { yMin, yMax, step } = heightDomain(minEle, maxEle);

  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const base = PAD.top + innerH;
  /** Points keep their GPX spacing; the axis is labelled in the shown distance */
  const x = (km: number) => PAD.left + (gpxKm ? (km / gpxKm) * innerW : 0);
  const xShown = (km: number) => PAD.left + (endKm ? (km / endKm) * innerW : 0);
  const y = (ele: number) => base - ((ele - yMin) / (yMax - yMin)) * innerH;

  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.km).toFixed(1)} ${y(p.ele).toFixed(1)}`).join(' ');
  const area = `${line} L${PAD.left + innerW} ${base} L${PAD.left} ${base} Z`;

  const yTicks: number[] = [];
  for (let m = yMin; m <= yMax + 1e-9; m += step) yTicks.push(m);
  // Round km marks, dropping one that would crowd the total at the end
  const kmStep = niceStep(endKm || 1, 6);
  const kmTicks: number[] = [];
  for (let km = 0; km < endKm - kmStep * 0.95; km += kmStep) kmTicks.push(km);
  kmTicks.push(endKm);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className={`w-full h-auto ${className}`}>
      {yTicks.map((m) => (
        <g key={`m${m}`}>
          <line
            x1={PAD.left}
            x2={PAD.left + innerW}
            y1={y(m)}
            y2={y(m)}
            strokeDasharray={m === yMin ? undefined : '4 4'}
            className={m === yMin ? 'stroke-foreground/25' : 'stroke-foreground/15'}
          />
          <text x={PAD.left - 10} y={y(m)} textAnchor="end" dominantBaseline="middle" className="fill-gray-700 text-[19px] xl:text-[14px]">
            {formatNumber(m, locale)} m
          </text>
        </g>
      ))}
      {kmTicks.map((km, i) => {
        const last = i === kmTicks.length - 1;
        return (
          <g key={`k${km}`}>
            {i > 0 && !last && (
              <line x1={xShown(km)} x2={xShown(km)} y1={PAD.top} y2={base} strokeDasharray="4 4" className="stroke-foreground/15" />
            )}
            <text
              x={xShown(km)}
              y={H - 6}
              textAnchor={i === 0 ? 'start' : last ? 'end' : 'middle'}
              className="fill-gray-700 text-[19px] xl:text-[14px]"
            >
              {last ? formatKm(km, locale) : formatNumber(km, locale)} km
            </text>
          </g>
        );
      })}
      <path d={area} className="fill-primary-500/15" />
      <path d={line} className="fill-none stroke-primary-500" strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
}
