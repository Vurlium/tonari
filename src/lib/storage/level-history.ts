import type { Level } from "@/lib/levels";
import { normalizeLevel } from "@/lib/levels";

const STORAGE_KEY = "tonari-level-history";
const MAX_ENTRIES = 20;

export interface LevelHistoryEntry {
  cefrEstimate: Level;
  timestamp: string;
  sessionId?: string;
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function readHistory(): LevelHistoryEntry[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as LevelHistoryEntry[];
  } catch {
    return [];
  }
}

function writeHistory(entries: LevelHistoryEntry[]): void {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(-MAX_ENTRIES)));
}

export function recordCefrEstimate(
  cefrEstimate: Level | string | undefined,
  sessionId?: string,
): void {
  if (!cefrEstimate) return;
  const entries = readHistory();
  entries.push({
    cefrEstimate: normalizeLevel(String(cefrEstimate)),
    timestamp: new Date().toISOString(),
    sessionId,
  });
  writeHistory(entries);
}

export function getLevelHistory(limit = MAX_ENTRIES): LevelHistoryEntry[] {
  return readHistory().slice(-limit);
}

export function medianCefrEstimate(windowSize = 10): Level | null {
  const recent = readHistory().slice(-windowSize);
  if (recent.length < 3) return null;

  const ranks = recent.map((e) => {
    const order = ["A1", "A2L", "A2H", "B1L", "B1H", "B2", "C1"] as Level[];
    return order.indexOf(e.cefrEstimate);
  });
  ranks.sort((a, b) => a - b);
  const mid = Math.floor(ranks.length / 2);
  const medianRank =
    ranks.length % 2 === 0
      ? Math.round((ranks[mid - 1]! + ranks[mid]!) / 2)
      : ranks[mid]!;

  const order = ["A1", "A2L", "A2H", "B1L", "B1H", "B2", "C1"] as Level[];
  return order[medianRank] ?? null;
}

export function clearLevelHistory(): void {
  if (!isBrowser()) return;
  localStorage.removeItem(STORAGE_KEY);
}
