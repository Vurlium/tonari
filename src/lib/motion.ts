/**
 * Shared motion tokens for Tonari.
 *
 * Japanese minimal motion reads like ink settling on washi: slow ease-out,
 * small displacement, no bounce. Every preset here respects that — if an
 * animation feels "fun", it's probably too much.
 */

/** Ink-on-paper deceleration — primary easing for entrances */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Gentle in-out for rules and strokes that draw themselves */
export const EASE_IN_OUT = [0.45, 0, 0.55, 1] as const;

export const DURATION = {
  /** Micro: hover states, tab switches */
  fast: 0.28,
  /** Standard reveal */
  normal: 0.52,
  /** Hero, ensō stroke, large numerals */
  slow: 0.85,
} as const;

export const STAGGER = {
  /** Between sibling list items / grid cells */
  item: 0.07,
  /** Before the first child starts */
  lead: 0.06,
} as const;

/** Standard upward fade — y stays small so nothing "jumps" */
export const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
} as const;

export const fadeUpTight = {
  hidden: { opacity: 0, y: 6 },
  visible: { opacity: 1, y: 0 },
} as const;

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
} as const;

export function fadeUpTransition(delay = 0) {
  return {
    duration: DURATION.normal,
    ease: EASE_OUT,
    delay,
  };
}

export const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: STAGGER.item,
      delayChildren: STAGGER.lead,
    },
  },
} as const;

export const staggerItem = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.normal, ease: EASE_OUT },
  },
} as const;

/** Scroll-triggered sections: fire once, with a little margin so they begin
    slightly before entering the viewport — feels anticipatory, not reactive */
export const inViewOnce = {
  once: true,
  margin: "-8% 0px -4% 0px" as const,
};

export const inViewVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: STAGGER.item,
      delayChildren: STAGGER.lead,
    },
  },
} as const;
