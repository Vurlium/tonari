import { cn } from "@/lib/utils";

export function LoadingState({ className }: { className?: string }) {
  return (
    <div className={cn("animate-pulse space-y-4", className)}>
      <div className="h-8 w-2/3 rounded-lg bg-surface-sunk" />
      <div className="h-32 rounded-xl bg-surface-sunk" />
      <div className="h-24 rounded-xl bg-surface-sunk" />
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn("animate-pulse rounded-lg bg-surface-sunk", className)} />
  );
}
