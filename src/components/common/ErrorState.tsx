"use client";

import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { cn } from "@/lib/utils";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export function ErrorState({
  title,
  message,
  onRetry,
  retryLabel,
  className,
}: ErrorStateProps) {
  const { t } = useT();

  return (
    <div
      className={cn(
        "rounded-2xl border border-vermilion/30 bg-vermilion-50 p-6 text-center",
        className,
      )}
      role="alert"
    >
      <h3 className="font-display text-lg font-semibold text-vermilion">
        {title ?? t("errors.generic")}
      </h3>
      <p className="mt-2 text-sm leading-loose text-ink-2">
        {message ?? t("common.retry")}
      </p>
      {onRetry ? (
        <Button
          className="mt-4"
          variant="outline"
          onClick={onRetry}
        >
          {retryLabel ?? t("common.retry")}
        </Button>
      ) : null}
    </div>
  );
}
