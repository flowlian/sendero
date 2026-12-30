'use client';

import { useEffect, useState } from 'react';

const cache = new Map<string, Promise<string>>();

/** Fetch once per src, shared by every card and block that draws the same route. */
function loadSvg(src: string): Promise<string> {
  let request = cache.get(src);
  if (!request) {
    request = fetch(src)
      .then((r) => (r.ok ? r.text() : ''))
      .then((text) =>
        text
          // Drop fixed dimensions so the SVG scales to its container via viewBox
          .replace(/(<svg[^>]*)\s+width="[^"]*"\s+height="[^"]*"/, '$1 width="100%" height="100%"')
          // pathLength="1" lets the CSS draw-on animation run stroke-dashoffset 1 → 0
          .replace(/<path /g, '<path pathLength="1" ')
          // The exports carry a white backdrop; drop it so the route sits on any background
          .replace(/<rect\b[^>]*fill="white"[^>]*\/>/, '')
      )
      .catch(() => '');
    cache.set(src, request);
  }
  return request;
}

interface TrailPathProps {
  /** `/svg/trails/elements/path-<key>.svg` (see trailPathSrc) */
  src: string;
  /** Draw the line on (the `trail-animate` CSS in globals.css) */
  animate: boolean;
  /** Change it to replay the animation */
  animKey?: number;
  /** Size classes; default `w-full` (square via aspect-ratio) */
  className?: string;
}

/** Route drawing of a sendero: the card hover overlay and the detail block share it. */
export function TrailPath({ src, animate, animKey = 0, className = 'w-full' }: TrailPathProps) {
  const [svg, setSvg] = useState('');

  useEffect(() => {
    let active = true;
    loadSvg(src).then((text) => {
      if (active) setSvg(text);
    });
    return () => {
      active = false;
    };
  }, [src]);

  if (!svg) return null;

  return (
    <div
      key={animKey}
      className={`trail-svg-wrapper aspect-square${animate ? ' trail-animate' : ''} ${className}`}
      dangerouslySetInnerHTML={{ __html: svg }}
      aria-hidden="true"
    />
  );
}
