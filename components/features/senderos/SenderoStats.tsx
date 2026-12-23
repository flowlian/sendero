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

export interface SenderoStat {
  key: string;
  label: string;
  /** Pre-formatted, unit included ("160 m", "25,1 km") */
  value: string;
}

/** Small figures row under the profile (komoot's four) or in its place without a GPX. */
export function SenderoStats({ items, className = '' }: { items: SenderoStat[]; className?: string }) {
  return (
    <dl className={`flex flex-wrap gap-x-8 gap-y-3 ${className}`}>
      {items.map((item) => (
        // Value above its label; dt stays first in the DOM
        <div key={item.key} className="grid content-start gap-0.5">
          <dt className="row-start-2 text-xs text-gray-700">{item.label}</dt>
          <dd className="row-start-1 text-sm font-bold">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
