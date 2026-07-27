"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  href?: string;
  /** full: mark + wordmark, compact: mark only */
  variant?: "full" | "compact";
  className?: string;
  onDark?: boolean;
}

function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-8 w-8 shrink-0", className)}
      aria-hidden
    >
      {/* Two frames — gap centered at (16, 16) */}
      <rect
        x="5"
        y="8"
        width="9"
        height="16"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <rect
        x="18"
        y="8"
        width="9"
        height="16"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.75"
        opacity="0.45"
      />
      <circle cx="16" cy="16" r="1.5" fill="currentColor" opacity="0.9" />
    </svg>
  );
}

function LogoWordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        // -mr compensates for the trailing letter-space, which would otherwise
        // push the lockup off-centre against the mark
        "font-brand text-[15px] font-normal uppercase leading-none tracking-[0.3em] -mr-[0.3em]",
        className,
      )}
    >
      Tonari
    </span>
  );
}

export function Logo({
  href = "/home",
  variant = "full",
  className,
  onDark,
}: LogoProps) {
  const content = (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 text-indigo transition-opacity hover:opacity-80",
        onDark && "text-indigo",
      )}
    >
      <LogoMark />
      {variant === "full" ? <LogoWordmark /> : null}
    </span>
  );

  if (href) {
    return (
      <Link href={href} className={cn("inline-flex", className)} aria-label="Tonari ホーム">
        {content}
      </Link>
    );
  }

  return <span className={cn("inline-flex", className)}>{content}</span>;
}

export { LogoMark, LogoWordmark };
