"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      /* Ruled circle on open ground, not a dashed dropzone: an empty screen
         should read as space waiting to be used rather than a missing box */
      className={cn(
        "flex flex-col items-center justify-center px-6 py-20 text-center",
        className,
      )}
    >
      {Icon ? (
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-border text-ink-3">
          <Icon className="h-6 w-6" strokeWidth={1.25} />
        </div>
      ) : null}
      <h3 className="font-display text-lg text-ink">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-sm text-sm leading-loose text-ink-2">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
      {!action && actionLabel && onAction ? (
        <div className="mt-5">
          <Button onClick={onAction}>{actionLabel}</Button>
        </div>
      ) : null}
    </div>
  );
}
