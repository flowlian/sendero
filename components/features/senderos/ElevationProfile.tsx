"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { kmsAtElevation, pointAtKm, type ProfilePoint } from "@/lib/senderos/gpx";
import { formatKm, formatNumber } from "@/lib/senderos/format";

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
  /** GPX km under the cursor (shared with the route map); null = no cursor */
  cursorKm?: number | null;
  /** Called with the GPX km under the pointer, or null when it leaves */
  onCursorChange?: (km: number | null) => void;
  /** Label of the cursor, e.g. "12,4 km · 1.180 m" (km in the shown distance) */
  cursorLabel?: (shownKm: number, ele: number) => string;
  /** Height picked on the axis: its line and the spots where the route crosses it stand out */
  activeEle?: number | null;
  /** Called with the height under the mouse (or tapped), or null when it leaves */
  onEleChange?: (ele: number | null) => void;
}

/** Arrow keys move the cursor by this much (shown km) */
const KEY_STEP_KM = 0.5;

const W = 600;
const H = 200;
const PAD = { top: 10, right: 10, bottom: 34, left: 80 };

/** Margins that line an element up with the x axis, in a column as wide as the chart */
export const AXIS_MARGINS = {
  marginLeft: `${(PAD.left / W) * 100}%`,
  marginRight: `${(PAD.right / W) * 100}%`,
};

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
  className = "",
  cursorKm = null,
  onCursorChange,
  cursorLabel,
  activeEle = null,
  onEleChange,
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

  const line = points
    .map(
      (p, i) => `${i ? "L" : "M"}${x(p.km).toFixed(1)} ${y(p.ele).toFixed(1)}`,
    )
    .join(" ");
  const area = `${line} L${PAD.left + innerW} ${base} L${PAD.left} ${base} Z`;

  const yTicks: number[] = [];
  for (let m = yMin; m <= yMax + 1e-9; m += step) yTicks.push(m);
  const rowH = (step / (yMax - yMin)) * innerH;
  // Round km marks, dropping one that would crowd the total at the end
  const kmStep = niceStep(endKm || 1, 6);
  const kmTicks: number[] = [];
  for (let km = 0; km < endKm - kmStep * 0.95; km += kmStep) kmTicks.push(km);
  kmTicks.push(endKm);

  const interactive = Boolean(onCursorChange);
  const toShown = (km: number) => (gpxKm ? (km / gpxKm) * endKm : 0);
  const fromShown = (km: number) => (endKm ? (km / endKm) * gpxKm : 0);

  /** Pointer x → GPX km, clamped to the route */
  const kmAt = (e: PointerEvent): number | null => {
    const box = e.currentTarget.closest('svg')?.getBoundingClientRect();
    if (!box || box.width === 0 || !Number.isFinite(e.clientX)) return null;
    const vx = ((e.clientX - box.left) / box.width) * W;
    return Math.min(gpxKm, Math.max(0, ((vx - PAD.left) / innerW) * gpxKm));
  };
  /** A finger that lifts leaves the cursor where it was, a mouse takes it along */
  const onLeave = (e: PointerEvent) => {
    if (e.pointerType !== "touch") onCursorChange?.(null);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!onCursorChange) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") {
      if (e.key === "Escape") onCursorChange(null);
      return;
    }
    e.preventDefault();
    const shown =
      cursorKm === null
        ? 0
        : toShown(cursorKm) +
          (e.key === "ArrowRight" ? KEY_STEP_KM : -KEY_STEP_KM);
    onCursorChange(fromShown(Math.min(endKm, Math.max(0, shown))));
  };

  const cursor =
    cursorKm === null
      ? null
      : {
          x: x(cursorKm),
          ele: pointAtKm(points, cursorKm, (p) => [p.ele])[0] ?? minEle,
        };
  const cursorText =
    cursor && cursorLabel
      ? cursorLabel(toShown(cursorKm as number), cursor.ele)
      : "";
  // Keep the label inside the chart near both ends
  const labelAlign = cursor
    ? cursor.x < W * 0.2
      ? "start"
      : cursor.x > W * 0.8
        ? "end"
        : "center"
    : "center";

  return (
    <div className={`relative ${className}`}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={label}
        tabIndex={interactive ? 0 : undefined}
        onKeyDown={interactive ? onKeyDown : undefined}
        onBlur={interactive ? () => onCursorChange?.(null) : undefined}
        className="block h-auto w-full rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-4"
      >
        {yTicks.map((m) => (
          <g key={`m${m}`}>
            <line
              x1={PAD.left}
              x2={PAD.left + innerW}
              y1={y(m)}
              y2={y(m)}
              strokeDasharray={
                m === yMin || m === activeEle ? undefined : "4 4"
              }
              className={
                m === activeEle
                  ? "stroke-foreground"
                  : m === yMin
                    ? "stroke-foreground/25"
                    : "stroke-foreground/15"
              }
            />
            <text
              x={0}
              y={y(m)}
              dominantBaseline="middle"
              className={`text-[19px] lg:text-[14px] xl:text-[13px] ${m === activeEle ? "fill-foreground font-bold" : "fill-gray-700"}`}
            >
              {formatNumber(m, locale)} m
            </text>
            {onEleChange && (
              // Hit area over the number: hover with a mouse, tap to toggle on touch
              <rect
                data-testid={`height-${m}`}
                x={0}
                y={y(m) - rowH / 2}
                width={PAD.left}
                height={rowH}
                fill="transparent"
                className="cursor-pointer"
                onPointerEnter={(e) => {
                  if (e.pointerType !== "touch") onEleChange(m);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType !== "touch") onEleChange(null);
                }}
                onPointerUp={(e) => {
                  if (e.pointerType === "touch")
                    onEleChange(m === activeEle ? null : m);
                }}
              />
            )}
          </g>
        ))}
        {kmTicks.map((km, i) => {
          const last = i === kmTicks.length - 1;
          return (
            <g key={`k${km}`}>
              {i > 0 && !last && (
                <line
                  x1={xShown(km)}
                  x2={xShown(km)}
                  y1={PAD.top}
                  y2={base}
                  strokeDasharray="4 4"
                  className="stroke-foreground/15"
                />
              )}
              <text
                x={xShown(km)}
                y={H - 6}
                textAnchor={i === 0 ? "start" : last ? "end" : "middle"}
                className="fill-gray-700 text-[19px] lg:text-[14px] xl:text-[13px]"
              >
                {last ? formatKm(km, locale) : formatNumber(km, locale)} km
              </text>
            </g>
          );
        })}
        <path d={area} className="fill-primary-500/15" />
        <path
          d={line}
          className="fill-none stroke-primary-500"
          strokeWidth={3}
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
        />
        {activeEle !== null &&
          kmsAtElevation(points, activeEle).map((km) => (
            <circle
              key={km}
              data-testid="profile-crossing"
              cx={x(km)}
              cy={y(activeEle)}
              r={5}
              className="pointer-events-none fill-foreground stroke-white"
              strokeWidth={2}
            />
          ))}
        {cursor && (
          <g data-testid="profile-cursor" className="pointer-events-none">
            <line
              x1={cursor.x}
              x2={cursor.x}
              y1={PAD.top}
              y2={base}
              className="stroke-foreground"
              strokeWidth={1}
            />
            <circle
              cx={cursor.x}
              cy={y(cursor.ele)}
              r={6}
              className="fill-white stroke-foreground"
              strokeWidth={2}
            />
          </g>
        )}
        {interactive && (
          // Hit area over the plot; pan-y keeps vertical scrolling on touch
          <rect
            data-testid="profile-plot"
            x={PAD.left}
            y={0}
            width={innerW}
            height={base}
            fill="transparent"
            style={{ touchAction: "pan-y", cursor: "crosshair" }}
            onPointerMove={(e) => onCursorChange?.(kmAt(e))}
            onPointerDown={(e) => onCursorChange?.(kmAt(e))}
            onPointerLeave={onLeave}
            onPointerCancel={onLeave}
          />
        )}
      </svg>
      {cursor && cursorText && (
        <p
          aria-hidden="true"
          className="pointer-events-none absolute -top-7 whitespace-nowrap rounded-sm bg-white px-2 py-1 text-xs font-bold tabular-nums shadow-md"
          style={{
            left: `${(cursor.x / W) * 100}%`,
            transform:
              labelAlign === "start"
                ? "translateX(-8px)"
                : labelAlign === "end"
                  ? "translateX(calc(-100% + 8px))"
                  : "translateX(-50%)",
          }}
        >
          {cursorText}
        </p>
      )}
    </div>
  );
}
