"use client";

import { motion, useReducedMotion } from "framer-motion";
import { fadeUp, fadeUpTransition } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Marketing section heading.
 * Left-aligned by default: the Japanese-minimal reading of composition avoids
 * centring everything, because a shared centre axis makes every section land
 * in the same place and flattens the page's rhythm.
 */
export function SectionTitle({
  en,
  children,
  className,
}: {
  en: string;
  children: React.ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    return (
      <div className={className}>
        <p className="eyebrow" lang="en">
          {en}
        </p>
        <h2 className="mt-3 font-display text-2xl leading-snug text-ink">
          {children}
        </h2>
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-8% 0px" }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
      }}
    >
      <motion.p className="eyebrow" lang="en" variants={fadeUp}>
        {en}
      </motion.p>
      <motion.h2
        className="mt-3 font-display text-2xl leading-snug text-ink"
        variants={fadeUp}
        transition={fadeUpTransition(0.06)}
      >
        {children}
      </motion.h2>
    </motion.div>
  );
}
