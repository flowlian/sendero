/** Hand with an arrow above it: the photos can be swiped. Decorative, never catches a tap. */
export function SwipeHint({ hidden }: { hidden: boolean }) {
  return (
    <svg
      data-testid="swipe-hint"
      viewBox="60 38 140 198"
      fill="none"
      stroke="currentColor"
      strokeWidth="9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`pointer-events-none absolute bottom-4 right-4 h-10 w-auto text-white [filter:drop-shadow(0_0_1px_rgb(0_0_0/0.5))_drop-shadow(0_1px_4px_rgb(0_0_0/0.6))] transition-opacity duration-300 md:bottom-7 md:right-7 md:h-12 ${
        hidden ? 'opacity-0' : 'opacity-90'
      }`}
    >
      <g className="swipe-hint-nudge">
        <path d="M88 62c32-8 67-8 101 0M179 49l11 14-15 8" />
        <path d="M91 166l34-77c3-7 10-8 15-5s5 8 3 13l-25 51" />
        <path d="M131 123c8-4 15 3 12 11l-10 22M146 136c8-4 16 3 13 11l-11 21M159 158c7-5 14 2 12 11-3 20-23 47-41 57" />
        <path d="M91 166c4-12 8-38-8-38-7 0-11 5-11 12-1 20 0 42 7 64" />
      </g>
    </svg>
  );
}
