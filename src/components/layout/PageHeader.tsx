"use client";

import { motion, useReducedMotion } from "framer-motion";
import { DrawRule } from "@/components/motion/Reveal";
import { DURATION, EASE_OUT, fadeUpTransition } from "@/lib/motion";

interface PageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  action?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  eyebrow,
  action,
}: PageHeaderProps) {
  const reduce = useReducedMotion();

  const content = (
    <>
      <div className="flex items-end justify-between gap-4">
        <div>
          {eyebrow ? (
            <p className="eyebrow mb-2" lang="en">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="text-2xl font-semibold leading-tight text-ink">{title}</h1>
          {description ? (
            <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
              {description}
            </p>
          ) : null}
        </div>
        {action}
      </div>
      <DrawRule className="mt-4" />
    </>
  );

  if (reduce) {
    return <header className="mb-8 pb-4">{content}</header>;
  }

  return (
    <motion.header
      className="mb-8 pb-4"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={fadeUpTransition(0)}
    >
      {content}
    </motion.header>
  );
}

export function BigStat({
  en,
  value,
  unit,
  note,
  className,
}: {
  en: string;
  value: React.ReactNode;
  unit?: string;
  note?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();

  const inner = (
    <>
      <p className="eyebrow" lang="en">
        {en}
      </p>
      <p className="mt-3 font-brand text-5xl font-light leading-none tabular-nums text-ink md:text-6xl">
        {value}
        {unit ? (
          <span className="ml-2 align-baseline text-base font-normal tracking-normal text-ink-3">
            {unit}
          </span>
        ) : null}
      </p>
      {note ? (
        <p className="mt-4 text-sm leading-relaxed text-ink-2">{note}</p>
      ) : null}
    </>
  );

  if (reduce) return <div className={className}>{inner}</div>;

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-5% 0px" }}
      transition={{ duration: DURATION.slow, ease: EASE_OUT }}
    >
      {inner}
    </motion.div>
  );
}

export function SectionLabel({
  children,
  en,
  action,
}: {
  children: React.ReactNode;
  en?: string;
  action?: React.ReactNode;
}) {
  const reduce = useReducedMotion();

  const inner = (
    <>
      <div className="flex items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-sm font-medium text-ink">{children}</h2>
          {en ? (
            <span className="eyebrow" lang="en">
              {en}
            </span>
          ) : null}
        </div>
        {action}
      </div>
      <DrawRule className="mt-2" />
    </>
  );

  if (reduce) {
    return <div className="mb-3 pb-2">{inner}</div>;
  }

  return (
    <motion.div
      className="mb-3 pb-2"
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-6% 0px" }}
      transition={fadeUpTransition(0)}
    >
      {inner}
    </motion.div>
  );
}
