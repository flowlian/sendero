/**
 * Places the map labels around their points: every label tries the spots around
 * its point and takes the one that covers the least of the route, the other
 * labels and the points. Works in screen px, so it holds at any map size.
 */

export interface LabelAnchor {
  /** "\n" breaks the line */
  text: string;
  x: number;
  y: number;
}

export interface PlacedLabel extends LabelAnchor {
  /** SVG text-anchor: the side of the text that faces its point */
  align: 'start' | 'middle' | 'end';
  /** x of that side, and the vertical middle of the text */
  textX: number;
  middle: number;
  /** false = crowded: it covers something or could be read as another point's name */
  clear: boolean;
}

interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

const FONT_PX = 12;
/** Average width of a bold letter; a little generous on purpose */
const LETTER_PX = FONT_PX * 0.6;
export const LINE_PX = 16;
/** Distance between the point and its label */
const GAP_PX = 11;

/** Distance from a point to the nearest edge of a box */
const distance = (p: { x: number; y: number }, b: Box) =>
  Math.hypot(Math.max(b.x0 - p.x, 0, p.x - b.x1), Math.max(b.y0 - p.y, 0, p.y - b.y1));

const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) *
  Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));

/** `line` is the route and `bounds` the free area, both in the same px as the anchors */
export function placeLabels(anchors: LabelAnchor[], line: { x: number; y: number }[], bounds: Box): PlacedLabel[] {
  const taken: Box[] = anchors.map((a) => ({ x0: a.x - 7, y0: a.y - 7, x1: a.x + 7, y1: a.y + 7 }));

  return anchors.map((a) => {
    const lines = a.text.split('\n');
    const w = Math.max(...lines.map((l) => l.length)) * LETTER_PX;
    const h = lines.length * LINE_PX;
    let best: { box: Box; dx: number; cost: number; clear: boolean } | null = null;
    // Near spots first; the farther ring only wins when the near one is crowded
    for (const reach of [1, 2]) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [0, 1], [1, -1], [1, 1], [-1, -1], [-1, 1]]) {
        const gap = GAP_PX * reach;
        const cx = a.x + dx * (gap + w / 2) * (dy === 0 ? 1 : 0.9);
        const cy = a.y + dy * (gap + h / 2);
        // Slide back inside instead of running over the edge
        const x0 = Math.max(bounds.x0, Math.min(bounds.x1 - w, cx - w / 2));
        const y0 = Math.max(bounds.y0, Math.min(bounds.y1 - h, cy - h / 2));
        const box = { x0, y0, x1: x0 + w, y1: y0 + h };
        const onLine = line.filter((p) => p.x > x0 - 3 && p.x < box.x1 + 3 && p.y > y0 - 2 && p.y < box.y1 + 2).length;
        const onOthers = taken.reduce((sum, t) => sum + overlap(box, t), 0);
        const own = distance(a, box);
        const misread = anchors.some((o) => o !== a && distance(o, box) < own + 4);
        const cost = onLine * 4 + onOthers * 10 + (misread ? 60 : 0) + (reach - 1) * 12;
        if (!best || cost < best.cost) best = { box, dx, cost, clear: onOthers === 0 && !misread };
      }
    }
    const { box, dx, clear } = best!;
    taken.push(box);
    const align = dx > 0 ? 'start' : dx < 0 ? 'end' : 'middle';
    const textX = dx > 0 ? box.x0 : dx < 0 ? box.x1 : (box.x0 + box.x1) / 2;
    return { ...a, align, textX, middle: (box.y0 + box.y1) / 2, clear };
  });
}
