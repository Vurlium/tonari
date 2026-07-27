"use client";

import { MicOff, Settings } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useT } from "@/lib/i18n/useT";
import type { AppError } from "@/lib/types";

interface MicPermissionGateProps {
  error?: AppError | null;
  children: ReactNode;
  onRetry?: () => void;
  onFallback?: () => void;
  fallbackMode?: "text";
}

export function MicPermissionGate({
  error,
  children,
  onRetry,
  onFallback,
  fallbackMode = "text",
}: MicPermissionGateProps) {
  const { t } = useT();

  if (!error || error.code !== "permission-denied") {
    return <>{children}</>;
  }

  return (
    <Card className="border-vermilion/30 bg-vermilion-50/50">
      <CardContent className="flex flex-col items-center gap-4 py-8 text-center">
        <div className="rounded-full bg-vermilion-50 p-3 text-vermilion">
          <MicOff className="h-6 w-6" />
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold text-ink">
            {t("errors.micPermissionDenied")}
          </h3>
          <p className="mt-2 text-sm leading-loose text-ink-2">
            {error.messageJa || t("errors.micWhyNeeded")}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {onRetry ? (
            <Button onClick={onRetry}>{t("common.retry")}</Button>
          ) : null}
          {onFallback ? (
            <Button variant="secondary" onClick={onFallback}>
              {t("errors.practiceWithText")}
            </Button>
          ) : null}
          <Button variant="outline" asChild>
            <a href="https://support.google.com/chrome/answer/2693767">
              <Settings className="h-4 w-4" />
              {t("errors.micPermissionDeniedChrome")}
            </a>
          </Button>
        </div>
        {fallbackMode === "text" ? (
          <p className="text-xs text-ink-3">{t("errors.practiceWithText")}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
