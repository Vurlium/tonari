import { cn, formatScore, scoreBandText } from "@/lib/utils";
import type { Score } from "@/lib/types";

interface ScoreDeltaProps {
  delta: number;
  label?: string;
}

export function ScoreDelta({ delta, label }: ScoreDeltaProps) {
  if (delta === 0) return null;
  const positive = delta > 0;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        positive ? "bg-moss-50 text-moss" : "bg-vermilion-50 text-vermilion",
      )}
    >
      {positive ? "+" : ""}
      {formatScore(delta)}
      {label ? ` ${label}` : ""}
    </span>
  );
}

interface WeakSoundListProps {
  items: { slug: string; ipa: string; nicknameJa: string; score: Score | null }[];
  onSelect?: (slug: string) => void;
}

export function WeakSoundList({ items, onSelect }: WeakSoundListProps) {
  return (
    <ul className="divide-y divide-border rounded-xl border border-border bg-surface">
      {items.map((item) => (
        <li key={item.slug}>
          <button
            type="button"
            onClick={() => onSelect?.(item.slug)}
            className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-surface-sunk"
          >
            <div>
              <span className="font-en text-sm font-medium text-ink">{item.ipa}</span>
              <span className="ml-2 text-xs text-ink-3">{item.nicknameJa}</span>
            </div>
            <span
              className={cn(
                "text-sm font-semibold",
                item.score !== null
                  ? scoreBandText(
                      item.score >= 85 ? "good" : item.score >= 65 ? "ok" : "poor",
                    )
                  : "text-ink-3",
              )}
            >
              {item.score !== null ? formatScore(item.score) : "未診断"}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
