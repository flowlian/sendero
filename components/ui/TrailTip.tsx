import type { LucideIcon } from 'lucide-react';

interface TrailTipProps {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}

/**
 * A small sign beside the path, like an event card in a board game: one useful
 * fact where people don't expect it. The round token is the game piece.
 */
export function TrailTip({ icon: Icon, title, children }: TrailTipProps) {
  return (
    <div className="flex items-start gap-4 rounded-lg bg-accent-400 p-4 text-foreground">
      <span className="flex size-11 flex-none items-center justify-center rounded-full bg-lava text-white">
        <Icon className="size-6" strokeWidth={1.5} aria-hidden="true" />
      </span>
      <div>
        <p className="text-base font-bold">{title}</p>
        <p className="mt-1 text-base leading-[26px]">{children}</p>
      </div>
    </div>
  );
}
