import { Skeleton } from "@/components/common/LoadingState";

export default function OnboardingLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center p-8">
      <Skeleton className="h-64 w-full max-w-lg" />
    </div>
  );
}
