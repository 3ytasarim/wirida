import { LINES, SLOGAN, SWOOSH, WORD } from "./logo-paths";

/**
 * WIRIDA-Logo als Inline-SVG (aus dem Original-PDF vektorisiert).
 * Schrift folgt currentColor, der Bogen behält den Chrom-Verlauf.
 */
export function Logo({ className, slogan = false, title = "WIRIDA" }: { className?: string; slogan?: boolean; title?: string }) {
  return (
    <svg viewBox={slogan ? "0 0 1425 315" : "18 15 1390 210"} className={className} role="img" aria-label={title} fill="currentColor">
      <defs>
        <linearGradient id="wirida-chrome" x1="1115" y1="0" x2="1372" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: "var(--logo-1)" }} />
          <stop offset=".55" style={{ stopColor: "var(--logo-2)" }} />
          <stop offset=".8" style={{ stopColor: "var(--logo-3)" }} />
          <stop offset="1" style={{ stopColor: "var(--logo-4)" }} />
        </linearGradient>
      </defs>
      <path fillRule="evenodd" d={WORD} />
      <path fill="url(#wirida-chrome)" d={SWOOSH} />
      {slogan && (
        <>
          <path d={SLOGAN} />
          <path fill="var(--color-mute)" d={LINES} />
        </>
      )}
    </svg>
  );
}
