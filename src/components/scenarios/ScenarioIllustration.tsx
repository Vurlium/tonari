import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ScenarioIllustrationProps {
  id: string;
  className?: string;
}

/** Minimal sumi-style line art keyed to each scenario slug. */
export function ScenarioIllustration({ id, className }: ScenarioIllustrationProps) {
  const slug = id.replace(/^scenarios\//, "");

  return (
    <svg
      viewBox="0 0 80 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-14 w-full text-ink-3", className)}
      aria-hidden
    >
      {ILLUSTRATIONS[slug] ?? ILLUSTRATIONS.default}
    </svg>
  );
}

const s = {
  stroke: "currentColor",
  strokeWidth: 1.25,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const ILLUSTRATIONS: Record<string, ReactNode> = {
  default: (
    <>
      <circle cx="40" cy="28" r="14" {...s} />
      <path d="M40 18v20M30 28h20" {...s} />
    </>
  ),

  /* カフェで注文する — takeaway cup at counter */
  cafe: (
    <>
      <path d="M30 14c0-2 2-4 5-4h10c3 0 5 2 5 4" {...s} />
      <path d="M28 14v22c0 3 3 5 7 5h10c4 0 7-2 7-5V14" {...s} />
      <path d="M26 36h28" {...s} />
      <path d="M52 22h5c2 0 4 2 4 4s-2 4-4 4h-5" {...s} />
      <path d="M34 10c0-1 1-2 2-2M40 8c0-1 1-2 2-2M46 10c0-1 1-2 2-2" {...s} />
    </>
  ),

  /* 近所の人と立ち話 — two houses, neighbors chatting by bins */
  neighbor: (
    <>
      <path d="M6 38h22l-3-12h-7l-3 12z" {...s} />
      <path d="M52 38h22l-3-12h-7l-3 12z" {...s} />
      <rect x="34" y="32" width="5" height="6" rx="0.5" {...s} />
      <rect x="41" y="32" width="5" height="6" rx="0.5" {...s} />
      <circle cx="32" cy="26" r="3" {...s} />
      <circle cx="48" cy="26" r="3" {...s} />
      <path d="M35 26c2 2 6 2 8 0" {...s} />
    </>
  ),

  /* スタンドアップ — team standing in a row, one speaking */
  standup: (
    <>
      <path d="M10 40h60" {...s} />
      <circle cx="18" cy="24" r="4" {...s} />
      <circle cx="34" cy="22" r="4" {...s} />
      <circle cx="50" cy="24" r="4" {...s} />
      <circle cx="66" cy="26" r="4" {...s} />
      <path d="M14 28v12M30 26v14M46 28v12M62 30v10" {...s} />
      <path d="M38 14c0 0 4-6 8-2s-2 8-2 8" {...s} />
      <path d="M46 12h0" {...s} />
      <ellipse cx="42" cy="10" rx="7" ry="4" {...s} />
    </>
  ),

  /* 取引先との短い雑談 — handshake, briefcase */
  "client-smalltalk": (
    <>
      <rect x="10" y="28" width="14" height="10" rx="1" {...s} />
      <path d="M14 28v-4h6v4" {...s} />
      <circle cx="22" cy="20" r="5" {...s} />
      <circle cx="58" cy="20" r="5" {...s} />
      <path d="M26 24c4 2 8 2 12 0" {...s} />
      <path d="M38 24c2 4 6 4 8 0" {...s} />
      <path d="M18 36v4M58 36v4" {...s} />
    </>
  ),

  /* オンライン会議で聞き返す — video screen + question bubble */
  "video-call": (
    <>
      <rect x="10" y="16" width="38" height="28" rx="2" {...s} />
      <circle cx="29" cy="28" r="7" {...s} />
      <path d="M48 24l14-6v20l-14-6V24z" {...s} />
      <ellipse cx="62" cy="12" rx="10" ry="7" {...s} />
      <path d="M58 12h8M62 8v8" {...s} />
    </>
  ),

  /* 発表後のQ&A — screen + raised hand */
  "presentation-qa": (
    <>
      <rect x="8" y="12" width="36" height="24" rx="2" {...s} />
      <path d="M14 20h24M14 26h16" {...s} />
      <circle cx="58" cy="34" r="4" {...s} />
      <path d="M58 30v-10l6-4" {...s} />
      <path d="M52 40h12" {...s} />
    </>
  ),

  /* オフィス近くのカフェ — skyline + coffee cup */
  "office-cafe": (
    <>
      <path d="M8 36h64" {...s} />
      <path d="M14 36V22h8v14M26 36V18h8v18M38 36V24h8v12M50 36V16h8v20M62 36V26h8v10" {...s} />
      <path d="M58 42c0-2 2-4 4-4h6c2 0 4 2 4 4v6H58v-6z" {...s} />
      <path d="M62 38c0-1 1-2 2-2" {...s} />
    </>
  ),

  /* 給湯室の雑談 — water cooler + two coworkers */
  kitchen: (
    <>
      <rect x="28" y="14" width="24" height="32" rx="2" {...s} />
      <path d="M32 14h16v8H32z" {...s} />
      <circle cx="40" cy="30" r="2" {...s} />
      <path d="M40 32v6" {...s} />
      <circle cx="16" cy="22" r="4" {...s} />
      <circle cx="64" cy="22" r="4" {...s} />
      <path d="M12 26v14M60 26v14" {...s} />
      <path d="M20 24c6 4 14 4 20 0" {...s} />
    </>
  ),

  /* 上司との1on1 — two chairs across a desk */
  "one-on-one": (
    <>
      <rect x="22" y="26" width="36" height="6" rx="1" {...s} />
      <path d="M12 38h10v-8c0-2 2-4 4-4h2" {...s} />
      <path d="M68 38h-10v-8c0-2-2-4-4-4h-2" {...s} />
      <circle cx="18" cy="18" r="4" {...s} />
      <circle cx="62" cy="18" r="4" {...s} />
      <path d="M18 22v4M62 22v4" {...s} />
    </>
  ),

  /* 友達との食事 — table for two, clinking glasses */
  dinner: (
    <>
      <ellipse cx="40" cy="38" rx="24" ry="5" {...s} />
      <path d="M22 38v-6h36v6" {...s} />
      <path d="M28 26v12M28 26c0-6 4-10 8-10" {...s} />
      <path d="M52 26v12M52 26c0-6-4-10-8-10" {...s} />
      <path d="M30 20l4 4M50 20l-4 4" {...s} />
    </>
  ),

  /* ホームパーティー — house, guests, wine glasses */
  party: (
    <>
      <path d="M24 38h32l-4-16h-8l-4 16z" {...s} />
      <rect x="36" y="30" width="8" height="8" {...s} />
      <circle cx="18" cy="28" r="3" {...s} />
      <circle cx="62" cy="28" r="3" {...s} />
      <path d="M15 31v7M65 31v7" {...s} />
      <path d="M34 16c0-2 2-4 4-4h4c2 0 4 2 4 4" {...s} />
      <path d="M36 12v4M44 12v4" {...s} />
    </>
  ),

  /* クリニック — stethoscope + patient chart */
  doctor: (
    <>
      <circle cx="40" cy="18" r="8" {...s} />
      <path d="M40 26v8" {...s} />
      <path d="M34 34c0 4 3 6 6 6s6-2 6-6" {...s} />
      <path d="M28 34h-8c-2 0-4 2-4 4v2h8" {...s} />
      <path d="M52 34h8c2 0 4 2 4 4v2h-8" {...s} />
      <rect x="54" y="12" width="14" height="18" rx="1" {...s} />
      <path d="M57 17h8M57 22h6" {...s} />
    </>
  ),

  /* 内見 — open door, floor plan rooms */
  apartment: (
    <>
      <path d="M18 38V20l22-10 22 10v18" {...s} />
      <path d="M40 10v28" {...s} />
      <path d="M18 28h22M40 28h22" {...s} />
      <circle cx="48" cy="32" r="2" {...s} />
      <path d="M58 34l6-4v8l-6-4v-4z" {...s} />
    </>
  ),

  /* 電話で予約 — handset + calendar */
  phone: (
    <>
      <path d="M22 16c-2 0-4 2-4 5v14c0 3 2 5 4 5h8l4-8-4-8h-8z" {...s} />
      <path d="M38 20c4 2 8 6 10 10" {...s} />
      <rect x="48" y="14" width="22" height="20" rx="2" {...s} />
      <path d="M52 20h14M52 25h10M52 30h6" {...s} />
      <path d="M58 14v-2h4v2" {...s} />
    </>
  ),

  /* サポートに苦情 — headset agent + alert chat */
  support: (
    <>
      <circle cx="24" cy="22" r="6" {...s} />
      <path d="M18 22h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4" {...s} />
      <path d="M30 22h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4" {...s} />
      <rect x="42" y="14" width="28" height="22" rx="2" {...s} />
      <path d="M48 22h16M48 28h12" {...s} />
      <path d="M62 18l4-4M62 18l4 4M62 18h-6" {...s} />
    </>
  ),

  /* 客先ビデオ会議 — laptop with dual video faces */
  "client-call": (
    <>
      <path d="M14 38h52l-4-22H18l-4 22z" {...s} />
      <rect x="20" y="18" width="40" height="16" rx="1" {...s} />
      <circle cx="30" cy="26" r="4" {...s} />
      <circle cx="50" cy="26" r="4" {...s} />
      <path d="M32 38h16" {...s} />
    </>
  ),

  /* 面接 — desk, interviewer & candidate, resume */
  interview: (
    <>
      <rect x="14" y="30" width="52" height="5" rx="1" {...s} />
      <circle cx="26" cy="20" r="5" {...s} />
      <circle cx="54" cy="20" r="5" {...s} />
      <path d="M22 25v5M48 25v5" {...s} />
      <rect x="36" y="24" width="8" height="6" rx="0.5" {...s} />
      <path d="M38 26h4M38 28h3" {...s} />
    </>
  ),

  /* 勉強会で名刺交換 — two people exchanging cards */
  meetup: (
    <>
      <circle cx="26" cy="18" r="5" {...s} />
      <circle cx="54" cy="18" r="5" {...s} />
      <path d="M22 23v15M50 23v15" {...s} />
      <rect x="30" y="28" width="10" height="7" rx="0.5" {...s} />
      <rect x="40" y="28" width="10" height="7" rx="0.5" {...s} />
      <path d="M35 32h10" {...s} />
      <path d="M32 30l8 2M48 30l-8 2" {...s} />
    </>
  ),
};
