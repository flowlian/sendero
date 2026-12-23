/**
 * The sendero glyphs from the design system (public/svg/glyphs/<key>-light.svg),
 * inline so they take the text colour and can be drawn in. Same 48×48 grid and
 * 0.5 stroke as the logo mark (LogoMark), so at 48 px they match it line for line.
 *
 * Strokes carry pathLength=1 (class "glyph-stroke") for the draw-in; the dots
 * (class "glyph-dot") pop in after. The café wave is a centre line here: the
 * design file has it as an outlined shape of the same width.
 */

type Stroke = { d: string; width?: number } | { circle: [number, number, number]; width?: number };

interface Glyph {
  strokes: Stroke[];
  dots?: [number, number][];
}

const GLYPHS: Record<string, Glyph> = {
  tigre: {
    strokes: [
      {
        d: 'M23.2982 7.69134C23.6875 7.30786 24.3125 7.30786 24.7018 7.69134L40.2875 23.0451C40.681 23.4327 40.6857 24.0659 40.2981 24.4594L24.7123 40.2771C24.3206 40.6746 23.6794 40.6746 23.2877 40.2771L7.70194 24.4594C7.31428 24.0659 7.319 23.4327 7.71247 23.0451L23.2982 7.69134Z',
      },
    ],
    dots: [[24, 24]],
  },
  cacao: {
    strokes: [
      {
        d: 'M23.4701 7.33116L9.47006 16.0797C9.17765 16.2625 9 16.583 9 16.9278L9 30.827C9 31.1676 9.1733 31.4847 9.45989 31.6686L23.4599 40.6534C23.789 40.8646 24.211 40.8646 24.5401 40.6534L38.5401 31.6686C38.8267 31.4847 39 31.1676 39 30.827V16.9278C39 16.583 38.8224 16.2625 38.5299 16.0797L24.5299 7.33116C24.2057 7.12854 23.7943 7.12854 23.4701 7.33116Z',
      },
    ],
  },
  agua: {
    strokes: [
      { d: 'M7 19L8.8436 18.3493C13.151 16.8291 17.849 16.8291 22.1564 18.3493L25.8436 19.6507C30.151 21.1709 34.849 21.1709 39.1564 19.6507L41 19' },
      { d: 'M7 24L8.8436 23.3493C13.151 21.8291 17.849 21.8291 22.1564 23.3493L25.8436 24.6507C30.151 26.1709 34.849 26.1709 39.1564 24.6507L41 24', width: 1 },
      { d: 'M7 29L8.8436 28.3493C13.151 26.8291 17.849 26.8291 22.1564 28.3493L25.8436 29.6507C30.151 31.1709 34.849 31.1709 39.1564 29.6507L41 29' },
    ],
  },
  cafe: {
    strokes: [
      { circle: [24, 23, 15.75] },
      { d: 'M9.3 28.4L9.85 27.98C13.89 25.05 18.78 23.75 23.69 24.27L25.07 24.41C29.98 24.93 34.87 23.63 38.91 20.69L39.47 20.29', width: 1 },
    ],
  },
  volcan: {
    strokes: [
      {
        d: 'M23.1362 16.4808C23.5221 15.8193 24.4779 15.8193 24.8638 16.4808L37.1227 37.4961C37.5116 38.1628 37.0308 39 36.259 39H11.741C10.9692 39 10.4884 38.1628 10.8773 37.4961L23.1362 16.4808Z',
      },
    ],
    dots: [[24, 11]],
  },
  oro: {
    strokes: [{ circle: [23, 23, 15.75] }],
    dots: [[23, 23]],
  },
  guadua: {
    strokes: [
      {
        d: 'M26.4681 7.06161L30.2785 12.4067C31.0242 13.4528 30.6044 14.9207 29.4182 15.4142L22.5337 18.2784C21.3063 18.7891 20.9095 20.333 21.7386 21.3723L26.1427 26.8928C26.9825 27.9454 26.5632 29.5102 25.3097 30.0019L18.6508 32.6139C17.4391 33.0892 16.997 34.5769 17.7525 35.6367L21.5319 40.9384',
        width: 1,
      },
    ],
  },
  luminoso: {
    strokes: [{ circle: [24, 24, 15.75] }],
  },
  paramo: {
    strokes: [
      {
        d: 'M24.0002 33H37.1295C37.5154 33 37.7558 32.5814 37.5614 32.2481L24.4524 9.77527C24.2504 9.42893 23.75 9.42893 23.5479 9.77527L10.4593 32.2126C10.2557 32.5617 10.5075 33 10.9115 33H24.0002ZM24.0002 33V40',
        width: 1,
      },
      { d: 'M20 37H28', width: 1 },
    ],
  },
};

export function hasGlyph(key: string): boolean {
  return key in GLYPHS;
}

export function SenderoGlyph({ glyph, className = '' }: { glyph: string; className?: string }) {
  const g = GLYPHS[glyph];
  if (!g) return null;
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" data-glyph={glyph} className={className}>
      {g.strokes.map((s, i) =>
        'circle' in s ? (
          <circle
            key={i}
            className="glyph-stroke"
            cx={s.circle[0]}
            cy={s.circle[1]}
            r={s.circle[2]}
            pathLength={1}
            stroke="currentColor"
            strokeWidth={s.width ?? 0.5}
            transform={`rotate(-90 ${s.circle[0]} ${s.circle[1]})`}
          />
        ) : (
          <path
            key={i}
            className="glyph-stroke"
            d={s.d}
            pathLength={1}
            stroke="currentColor"
            strokeWidth={s.width ?? 0.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ),
      )}
      {g.dots?.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} className="glyph-dot" cx={cx} cy={cy} r={2} fill="currentColor" />
      ))}
    </svg>
  );
}
