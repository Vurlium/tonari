"use client";

import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { SilentModeBanner, SilentModeToggle } from "@/components/common/SilentModeToggle";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface SessionShellProps {
  children: React.ReactNode;
  phaseLabel?: string;
  phaseIndex?: number;
  phaseTotal?: number;
  /** When set, overrides phaseIndex/phaseTotal for the header progress bar (0–100). */
  progressValue?: number;
  onExit?: () => void;
  title?: string;
  /** Override top-right control; defaults to silent mode toggle. */
  headerRight?: React.ReactNode;
}

export function SessionShell({
  children,
  phaseLabel,
  phaseIndex = 0,
  phaseTotal = 5,
  progressValue,
  onExit,
  title,
  headerRight,
}: SessionShellProps) {
  const router = useRouter();
  const progress =
    progressValue ??
    ((phaseIndex + 1) / phaseTotal) * 100;

  const handleExit = () => {
    if (onExit) {
      onExit();
      return;
    }
    if (
      confirm("保存して終了しますか？途中のセッションはホームから再開できます。")
    ) {
      router.push("/home");
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-washi">
      <header className="sticky top-0 z-30 overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex h-12 items-center justify-between px-4">
          <Button variant="ghost" size="icon" onClick={handleExit} aria-label="終了">
            <X className="h-5 w-5" />
          </Button>
          <div className="flex-1 px-4 text-center">
            {title ? (
              <p className="truncate text-sm font-medium text-ink">{title}</p>
            ) : null}
            {phaseLabel ? (
              <p className="text-xs text-ink-3">{phaseLabel}</p>
            ) : null}
          </div>
          {headerRight ?? <SilentModeToggle compact />}
        </div>
        <Progress value={progress} className="h-1 rounded-none" />
      </header>
      <SilentModeBanner />
      <main className="mx-auto w-full max-w-lg flex-1 px-4 py-6">{children}</main>
    </div>
  );
}
