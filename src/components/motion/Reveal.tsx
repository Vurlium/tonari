"use client";

import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  DURATION,
  EASE_OUT,
  fadeIn,
  fadeUp,
  fadeUpTight,
  fadeUpTransition,
  inViewOnce,
  inViewVariants,
  staggerContainer,
  staggerItem,
} from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Route-level entrance: a breath of opacity, barely any y */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();

  if (reduce) return <>{children}</>;

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.fast, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

/** Single block reveal — headers, cards, stats */
export function FadeUp({
  tight,
  delay = 0,
  className,
  children,
}: {
  tight?: boolean;
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={tight ? fadeUpTight : fadeUp}
      transition={fadeUpTransition(delay)}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Scroll-triggered section: children stagger in when the section enters view. */
export function InViewSection({
  as = "section",
  className,
  children,
}: {
  as?: "section" | "div";
  className?: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    if (as === "div") {
      return <div className={className}>{children}</div>;
    }
    return <section className={className}>{children}</section>;
  }

  if (as === "div") {
    return (
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={inViewOnce}
        variants={inViewVariants}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={inViewOnce}
      variants={inViewVariants}
      className={className}
    >
      {children}
    </motion.section>
  );
}

/** Child of InViewSection or StaggerList */
export function RevealItem({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div variants={staggerItem} className={className}>
      {children}
    </motion.div>
  );
}

/** Stagger on mount — lists and grids that appear with the page */
export function StaggerList({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Semantic list variant with stagger */
export function StaggerUl({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <ul className={className}>{children}</ul>;
  }

  return (
    <motion.ul
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className={className}
    >
      {children}
    </motion.ul>
  );
}

export function RevealLi({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <li className={className}>{children}</li>;
  }

  return (
    <motion.li variants={staggerItem} className={className}>
      {children}
    </motion.li>
  );
}

/** Hairline rule that draws from left */
export function DrawRule({ className }: { className?: string }) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={cn("h-px w-full bg-border", className)} aria-hidden />;
  }

  return (
    <motion.div
      aria-hidden
      className={cn("h-px w-full origin-left bg-border", className)}
      initial={{ scaleX: 0, opacity: 0.5 }}
      animate={{ scaleX: 1, opacity: 1 }}
      transition={{ duration: DURATION.slow, ease: EASE_OUT }}
    />
  );
}

/** Pop-in for small badges — opacity only, no bounce */
export function FadeIn({
  className,
  children,
  delay = 0,
}: {
  className?: string;
  children: React.ReactNode;
  delay?: number;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <span className={className}>{children}</span>;
  }

  return (
    <motion.span
      initial="hidden"
      animate="visible"
      variants={fadeIn}
      transition={{ duration: DURATION.fast, ease: EASE_OUT, delay }}
      className={className}
    >
      {children}
    </motion.span>
  );
}
