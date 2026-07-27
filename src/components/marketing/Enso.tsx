import { cn } from "@/lib/utils";

interface EnsoProps {
  className?: string;
}

/**
 * 円相 — the Zen brush circle. A real ensō is drawn in one stroke and left
 * open, the gap standing for incompleteness rather than failure, so this is
 * deliberately not a closed ring: the stroke tapers and breaks near the
 * eight o'clock position where the brush lifts.
 *
 * Purely decorative; sits in negative space behind content.
 */
export function Enso({ className }: EnsoProps) {
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden
      focusable="false"
      className={cn("pointer-events-none select-none", className)}
    >
      <defs>
        {/* Brush pressure: heavy where the stroke begins, dry as it lifts */}
        <linearGradient id="enso-ink" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.55" />
          <stop offset="55%" stopColor="currentColor" stopOpacity="0.95" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <circle
        cx="100"
        cy="100"
        r="86"
        fill="none"
        stroke="url(#enso-ink)"
        strokeWidth="7"
        strokeLinecap="round"
        /* Leaves the brush gap; circumference ≈ 540 */
        strokeDasharray="486 54"
        transform="rotate(128 100 100)"
      />
    </svg>
  );
}
