"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { DURATION, EASE_OUT } from "@/lib/motion";

interface EnsoProps {
  className?: string;
}

/**
 * 円相 — the Zen brush circle. On mount the stroke draws itself in one slow
 * pass, like ink on washi, then rests. The gap at eight o'clock stays open.
 */
export function Enso({ className }: EnsoProps) {
  const reduce = useReducedMotion();

  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden
      focusable="false"
      className={cn("pointer-events-none select-none", className)}
    >
      <defs>
        <linearGradient id="enso-ink" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.55" />
          <stop offset="55%" stopColor="currentColor" stopOpacity="0.95" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <motion.circle
        cx="100"
        cy="100"
        r="86"
        fill="none"
        stroke="url(#enso-ink)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray="486 54"
        transform="rotate(128 100 100)"
        initial={
          reduce
            ? false
            : { pathLength: 0, opacity: 0.2 }
        }
        animate={{ pathLength: 1, opacity: 1 }}
        transition={
          reduce
            ? undefined
            : { duration: DURATION.slow * 1.4, ease: EASE_OUT, delay: 0.2 }
        }
      />
    </svg>
  );
}
