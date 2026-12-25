/** The mark: a C in one brush stroke, on a 64-unit square. src/app/icon.svg draws the same paths. */
export const logoStroke =
  "M50.5 6.5C39 0 22 1.5 11.5 12.5C-1 25.5 .5 45 13 55.5C25.5 65.5 45 64 61 49.5C48 55.5 34 56 25.5 48.5C16.5 40.5 16 28 23.5 21C31 14 42 14.5 51 20.5C54.5 17 55 10 50.5 6.5Z";
/** Where the brush ran dry near its end: gaps, not paint. */
export const logoGaps = "M24 53.6C32 58.4 43 57.8 53 53M16.5 50.5C24 58.5 32 60.6 42 59.6";

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={className}>
      <mask id="logo-gaps">
        <path d={logoStroke} fill="white" />
        <path d={logoGaps} fill="none" stroke="black" strokeWidth="1.5" strokeLinecap="round" />
      </mask>
      <path d={logoStroke} fill="currentColor" mask="url(#logo-gaps)" />
    </svg>
  );
}
