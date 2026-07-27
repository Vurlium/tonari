"use client";

import { ErrorState } from "@/components/common/ErrorState";

export default function OnboardingError({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="flex min-h-dvh items-center justify-center p-8">
      <ErrorState onRetry={reset} />
    </div>
  );
}
