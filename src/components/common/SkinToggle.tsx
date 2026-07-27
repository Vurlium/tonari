"use client";

import { Palette } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { cn } from "@/lib/utils";

const SKINS = [
  { id: "yasashi", label: "やさしい", sub: "生成り・墨・角丸" },
  { id: "washi", label: "和紙", sub: "元のテーマ・丸み" },
] as const;

/** Segmented skin picker for /settings. */
export function SkinToggle() {
  const { skin, setSkin } = useTheme();

  return (
    <div className="flex gap-2">
      {SKINS.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() => setSkin(s.id)}
          aria-pressed={skin === s.id}
          className={cn(
            "flex-1 rounded-lg border px-3 py-2 text-left transition",
            skin === s.id
              ? "border-indigo bg-indigo-50 text-indigo"
              : "border-border bg-surface text-ink-2 hover:border-indigo/40",
          )}
        >
          <span className="block text-sm font-medium">{s.label}</span>
          <span className="mt-0.5 block text-[10px] text-ink-3">{s.sub}</span>
        </button>
      ))}
    </div>
  );
}

/** Compact icon toggle, for the dev panel and top bars. */
export function SkinToggleCompact() {
  const { skin, toggleSkin } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleSkin}
      aria-label={`スキンを切り替える（現在: ${skin}）`}
      title={`Skin: ${skin} — click to switch`}
      className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-ink-2 hover:bg-surface-sunk"
    >
      <Palette className="h-4 w-4" />
      <span className="font-en uppercase tracking-wider">{skin}</span>
    </button>
  );
}
