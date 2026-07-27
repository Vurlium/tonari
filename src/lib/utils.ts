import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Score, ScoreBand } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function scoreToBand(score: number | null): ScoreBand {
  if (score === null) return "none";
  if (score >= 85) return "good";
  if (score >= 65) return "ok";
  return "poor";
}

export function scoreBandColor(band: ScoreBand): string {
  switch (band) {
    case "good":
      return "bg-moss text-white";
    case "ok":
      return "bg-gold text-ink";
    case "poor":
      return "bg-vermilion text-white";
    default:
      return "bg-surface-sunk text-ink-3";
  }
}

export function scoreBandBorder(band: ScoreBand): string {
  switch (band) {
    case "good":
      return "border-moss";
    case "ok":
      return "border-gold";
    case "poor":
      return "border-vermilion";
    default:
      return "border-border";
  }
}

export function scoreBandText(band: ScoreBand): string {
  switch (band) {
    case "good":
      return "text-moss";
    case "ok":
      return "text-gold";
    case "poor":
      return "text-vermilion";
    default:
      return "text-ink-3";
  }
}

export function formatScore(score: Score): string {
  return Math.round(score).toString();
}

export function greetingJa(name: string): string {
  const hour = new Date().getHours();
  if (hour < 11) return `おはようございます、${name}さん`;
  if (hour < 17) return `こんにちは、${name}さん`;
  return `こんばんは、${name}さん`;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function accentLabel(accent: string): string {
  const map: Record<string, string> = {
    "us-west": "US West",
    "us-east": "US East",
    uk: "UK",
    au: "Australia",
    ca: "Canada",
  };
  return map[accent] ?? accent;
}

export function levelLabelJa(level: string): string {
  const map: Record<string, string> = {
    A2: "やさしい",
    B1: "ふつう",
    B2: "むずかしい",
    C1: "上級",
  };
  return map[level] ?? level;
}

export function registerLabelJa(register: string): string {
  const map: Record<string, string> = {
    casual: "カジュアル",
    polite: "丁寧",
    business: "ビジネス",
    slang: "スラング",
  };
  return map[register] ?? register;
}

export function categoryLabelJa(category: string): string {
  const map: Record<string, string> = {
    work: "仕事",
    daily: "日常",
    dining: "外食",
    medical: "医療",
    admin: "手続き",
    social: "社交",
    travel: "旅行",
  };
  return map[category] ?? category;
}
