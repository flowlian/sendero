import { ArrowDownToLine, ArrowUpToLine, Route, TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react';

export type SenderoStatKey = 'distance' | 'ascent' | 'descent' | 'highest' | 'lowest';

const STAT_ICON: Record<SenderoStatKey, LucideIcon> = {
  distance: Route,
  ascent: TrendingUp,
  descent: TrendingDown,
  highest: ArrowUpToLine,
  lowest: ArrowDownToLine,
};

export interface SenderoStat {
  key: SenderoStatKey;
  label: string;
  /** Pre-formatted, unit included ("160 m", "25,1 km") */
  value: string;
}

/**
 * The route figures: icon + value in the size of the headings, names for screen
 * readers and as tooltip. Two by two in a narrow column, else all in one row.
 * Needs an `@container` around it and `--sendero-color` for the icons.
 */
export function SenderoStats({ items }: { items: SenderoStat[] }) {
  if (items.length === 0) return null;
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 whitespace-nowrap @md:flex @md:justify-between">
      {items.map((item) => {
        const Icon = STAT_ICON[item.key];
        return (
          <div key={item.key} title={item.label} className="flex items-center gap-1.5">
            <dt>
              <Icon aria-hidden="true" className="size-5 text-(--sendero-color)" />
              <span className="sr-only">{item.label}</span>
            </dt>
            <dd className="text-lg font-bold tabular-nums">{item.value}</dd>
          </div>
        );
      })}
    </dl>
  );
}
