"use client";

import { Bug, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { useApp } from "@/components/providers/app-provider";
import { SkinToggleCompact } from "@/components/common/SkinToggle";
import { Switch } from "@/components/ui/switch";
import { DEV_FLAGS } from "@/lib/config";
import { cn } from "@/lib/utils";

export function DevPanel() {
  const { isDev, devFlags, setDevFlag } = useApp();
  const [open, setOpen] = useState(false);

  if (!isDev) return null;

  const flagKeys = Object.keys(DEV_FLAGS) as (keyof typeof DEV_FLAGS)[];

  return (
    <div className="fixed bottom-20 right-3 z-50 md:bottom-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-2 text-xs font-medium text-ink-2 shadow-lg"
      >
        <Bug className="h-3.5 w-3.5" />
        Dev
        {open ? (
          <ChevronDown className="h-3.5 w-3.5" />
        ) : (
          <ChevronUp className="h-3.5 w-3.5" />
        )}
      </button>
      {open ? (
        <div
          className={cn(
            "mt-2 w-64 rounded-2xl border border-border bg-surface p-3 shadow-xl",
          )}
        >
          <div className="mb-3 border-b border-border pb-2">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-3">
              Skin
            </p>
            <SkinToggleCompact />
          </div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-3">
            Dev flags
          </p>
          <ul className="space-y-2">
            {flagKeys.map((key) => (
              <li key={key} className="flex items-center justify-between gap-2">
                <span className="text-xs text-ink-2">{key}</span>
                <Switch
                  checked={Boolean(devFlags[key])}
                  onCheckedChange={(v) => setDevFlag(key, v)}
                />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
