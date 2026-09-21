import { Card } from "@mlbb/ui/components/card";
import { Skeleton } from "@mlbb/ui/components/skeleton";
import { cn } from "@mlbb/shared/utils";

interface LoadingSkeletonProps {
  variant?: "page" | "card" | "list" | "grid" | "hero-tier";
  count?: number;
  className?: string;
  showSpinner?: boolean;
  message?: string;
  submessage?: string;
}

export function LoadingSkeleton({
  variant = "page",
  count = 3,
  className,
  showSpinner = true,
  message = "در حال بارگذاری...",
  submessage = "لطفاً صبر کنید",
}: LoadingSkeletonProps) {
  if (variant === "hero-tier") {
    return <HeroTierLoading />;
  }

  if (variant === "page") {
    return (
      <div className={cn("max-w-350 mx-auto px-4 lg:px-8 py-12 space-y-8", className)}>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-xl bg-white/5" />
            <Skeleton className="h-8 w-48 rounded-lg bg-white/5" />
          </div>
          <Skeleton className="h-5 w-full max-w-2xl rounded-lg bg-white/5" />
        </div>
        <div className="space-y-4">
          {Array.from({ length: count }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <Skeleton className="h-24 w-full rounded-xl bg-white/5" />
            </div>
          ))}
        </div>
        {showSpinner && <LoadingSpinner message={message} submessage={submessage} />}
      </div>
    );
  }

  if (variant === "card") {
    return (
      <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", className)}>
        {Array.from({ length: count }).map((_, i) => (
          <Card key={i} className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
            {/* Shimmer effect */}
            <div className="pointer-events-none absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-linear-to-r from-transparent via-white/5 to-transparent" />
            <Skeleton className="h-6 w-3/4 rounded-lg bg-white/5" />
            <Skeleton className="mt-2 h-4 w-full rounded-lg bg-white/5" />
            <div className="flex gap-2 pt-4">
              {Array.from({ length: 5 }).map((_, j) => (
                <Skeleton key={j} className="h-12 w-12 rounded-xl bg-white/5" />
              ))}
            </div>
            <Skeleton className="mt-4 h-10 w-full rounded-xl bg-white/5" />
          </Card>
        ))}
      </div>
    );
  }

  if (variant === "list") {
    return (
      <div className={cn("space-y-3", className)}>
        {Array.from({ length: count }).map((_, i) => (
          <Card key={i} className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-4">
              <Skeleton className="h-14 w-14 rounded-xl bg-white/5" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4 rounded-lg bg-white/5" />
                <Skeleton className="h-3 w-1/2 rounded-lg bg-white/5" />
              </div>
              <Skeleton className="h-8 w-20 rounded-lg bg-white/5" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (variant === "grid") {
    return (
      <div
        className={cn(
          "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4",
          className
        )}
      >
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/5 p-3">
            <Skeleton className="aspect-square w-full rounded-lg bg-white/5" />
            <Skeleton className="mt-2 h-4 w-3/4 mx-auto rounded-lg bg-white/5" />
          </div>
        ))}
      </div>
    );
  }

  return null;
}

function LoadingSpinner({
  message,
  submessage,
}: {
  message: string;
  submessage: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-8 space-y-6">
      <div className="relative">
        {/* Outer glow ring */}
        <div className="absolute inset-0 rounded-full bg-cyan-500/20 blur-xl animate-pulse" />

        {/* Spinning ring */}
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-white/10" />
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-cyan-400 animate-spin" />
        </div>

        {/* Center icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-8 w-8 rounded-lg bg-cyan-500/10 flex items-center justify-center">
            <span className="text-cyan-400 animate-pulse">✨</span>
          </div>
        </div>
      </div>

      <div className="text-center space-y-1.5">
        <p className="text-sm font-medium text-white">{message}</p>
        <p className="text-xs text-white/50">{submessage}</p>
      </div>
    </div>
  );
}

function HeroTierLoading() {
  return (
    <main className="flex-1 relative overflow-hidden">
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/4 top-0 h-96 w-96 rounded-full bg-cyan-500/5 blur-[150px] animate-pulse" />
        <div className="absolute right-1/4 bottom-0 h-96 w-96 rounded-full bg-purple-500/5 blur-[150px] animate-pulse" />
      </div>

      <div className="relative max-w-350 mx-auto px-4 lg:px-8 py-12 space-y-8">
        {/* Header Skeleton */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-4">
            <Skeleton className="h-12 w-12 rounded-xl bg-white/5" />
            <Skeleton className="h-8 w-64 rounded-lg bg-white/5" />
          </div>
          <Skeleton className="h-5 w-full max-w-xl rounded-lg bg-white/5" />
        </div>

        {/* Filter Section Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <Card key={i} className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <div className="flex items-center gap-3 mb-4">
                <Skeleton className="h-10 w-10 rounded-xl bg-white/5" />
                <Skeleton className="h-5 w-32 rounded-lg bg-white/5" />
              </div>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5, 6].map((j) => (
                  <Skeleton key={j} className="h-9 w-24 rounded-xl bg-white/5" />
                ))}
              </div>
            </Card>
          ))}
        </div>

        {/* Tier Sections Skeleton */}
        <div className="space-y-6">
          {["SS", "S", "A", "B", "C"].map((tier, tierIndex) => (
            <Card
              key={tier}
              className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-0 backdrop-blur-sm"
              style={{ animationDelay: `${tierIndex * 100}ms` }}
            >
              <div className="flex flex-col sm:flex-row">
                {/* Tier Badge Skeleton */}
                <div className="relative flex flex-row sm:flex-col items-center justify-center gap-2 px-6 py-4 sm:py-8 sm:min-w-28 bg-white/5">
                  <Skeleton className="h-12 w-12 sm:h-14 sm:w-14 rounded-lg bg-white/10" />
                  <Skeleton className="h-4 w-16 rounded-lg bg-white/10 sm:mt-2" />
                </div>

                {/* Hero Grid Skeleton */}
                <div className="flex-1 p-4 md:p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Skeleton className="h-5 w-1 rounded-full bg-white/10" />
                    <Skeleton className="h-5 w-48 rounded-lg bg-white/5" />
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-3">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <div key={i} className="overflow-hidden rounded-xl border border-white/10 bg-white/5 p-2">
                        <Skeleton className="aspect-square w-full rounded-lg bg-white/5" />
                        <Skeleton className="mt-2 h-4 w-full rounded-lg bg-white/5" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <LoadingSpinner
          message="در حال بارگذاری هیروها..."
          submessage="لطفاً صبر کنید"
        />
      </div>
    </main>
  );
}

export { LoadingSpinner };