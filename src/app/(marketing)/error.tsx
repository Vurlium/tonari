"use client";

import { ErrorState } from "@/components/common/ErrorState";

export default function MarketingError({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <ErrorState onRetry={reset} />
    </div>
  );
}
