import type { ReactNode } from 'react';
import { ArrowDownToLine, ArrowUpToLine, Route, TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react';
import type { SenderoDifficulty } from '@/lib/data/senderos';

/** Semantic badge colours: verde musgo, dark oro, volcanic lava (white text on all three) */
const DIFFICULTY_STYLE: Record<SenderoDifficulty, string> = {
  easy: 'bg-landscape-verde-musgo text-white',
  moderate: 'bg-secondary-oro-600 text-white',
  hard: 'bg-lava text-white',
};

export function DifficultyBadge({ level, label, className = '' }: { level: SenderoDifficulty; label: string; className?: string }) {
  return (
    <span className={`rounded-component-button px-3 py-1 text-caption font-bold ${DIFFICULTY_STYLE[level]} ${className}`}>
      {label}
    </span>
  );
}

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
 * The route figures as one long pill: icon + value, names for screen readers and
 * as tooltip. With `badge` the difficulty opens the pill; the figures spread over
 * whatever width the pill is given.
 */
export function SenderoStats({ items, badge }: { items: SenderoStat[]; badge?: ReactNode }) {
  if (items.length === 0) return badge ?? null;
  return (
    <div className="flex items-center gap-x-3 whitespace-nowrap rounded-component-button bg-white p-1 shadow-sm ring-1 ring-foreground/10">
      {badge}
      <dl className="flex flex-1 items-center justify-between gap-x-1.5 px-2 @md:gap-x-3">
        {items.map((item) => {
          const Icon = STAT_ICON[item.key];
          return (
            <div key={item.key} title={item.label} className="flex items-center gap-0.5 @md:gap-1">
              <dt>
                <Icon aria-hidden="true" className="size-3 text-primary-500 @md:size-3.5" />
                <span className="sr-only">{item.label}</span>
              </dt>
              <dd className="text-[11px] font-bold leading-5 tabular-nums @md:text-xs">{item.value}</dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
