import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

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
      <div className={cn("max-w-[1400px] mx-auto px-4 lg:px-8 py-12 space-y-8", className)}>
        <div className="space-y-2">
          <Skeleton className="h-10 w-80 bg-charcoal/50" />
          <Skeleton className="h-5 w-full max-w-2xl bg-charcoal/50" />
        </div>
        <div className="space-y-4">
          {Array.from({ length: count }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full bg-charcoal/50" />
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
          <Card key={i} className="bg-charcoal border-white/10 p-6 space-y-2">
            <Skeleton className="h-6 w-3/4 bg-rich-black/50" />
            <Skeleton className="h-4 w-full bg-rich-black/50" />
            <div className="flex gap-2 pt-4">
              {Array.from({ length: 5 }).map((_, j) => (
                <Skeleton key={j} className="h-12 w-12 rounded-full bg-rich-black/50" />
              ))}
            </div>
            <Skeleton className="h-10 w-full bg-rich-black/50 rounded-lg" />
          </Card>
        ))}
      </div>
    );
  }

  if (variant === "list") {
    return (
      <div className={cn("space-y-4", className)}>
        {Array.from({ length: count }).map((_, i) => (
          <Card key={i} className="bg-charcoal border-white/10 p-4">
            <div className="flex items-center gap-4">
              <Skeleton className="h-16 w-16 rounded-lg bg-rich-black/50" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4 bg-rich-black/50" />
                <Skeleton className="h-3 w-1/2 bg-rich-black/50" />
              </div>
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
          <div key={i} className="space-y-2">
            <Skeleton className="w-full aspect-square rounded-xl bg-charcoal/50" />
            <Skeleton className="h-4 w-3/4 mx-auto bg-charcoal/50" />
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
    <div className="flex flex-col items-center justify-center py-8 space-y-4">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-charcoal rounded-full animate-spin border-t-teal shadow-lg shadow-teal/20" />
        <div className="absolute inset-0 w-16 h-16 border-4 border-transparent rounded-full animate-ping border-t-teal/30" />
      </div>
      <div className="text-center space-y-2">
        <p className="text-sm font-medium text-teal animate-pulse">{message}</p>
        <p className="text-xs text-silver/60">{submessage}</p>
      </div>
    </div>
  );
}

function HeroTierLoading() {
  return (
    <main className="flex-1">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-12 space-y-8">
        {/* Title Section Skeleton */}
        <div className="space-y-2">
          <Skeleton className="h-10 w-80 bg-charcoal/50" />
          <Skeleton className="h-5 w-full max-w-2xl bg-charcoal/50" />
        </div>

        {/* Filter Section Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <Card key={i} className="bg-charcoal border-white/10 p-6">
              <Skeleton className="h-4 w-32 mb-4 bg-rich-black/50" />
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5, 6].map((j) => (
                  <Skeleton key={j} className="h-8 w-20 rounded-lg bg-rich-black/50" />
                ))}
              </div>
            </Card>
          ))}
        </div>

        {/* Tier Sections Skeleton */}
        <div className="space-y-8">
          {["SS", "S", "A", "B", "C"].map((tier, tierIndex) => (
            <Card
              key={tier}
              className="bg-charcoal border-white/10 overflow-hidden p-0"
              style={{
                animationDelay: `${tierIndex * 100}ms`,
              }}
            >
              <div className="flex gap-4">
                {/* Tier Badge Skeleton */}
                <div className="bg-linear-to-br from-charcoal to-gray-800 flex flex-col items-center justify-center px-8 py-8 min-w-[120px] text-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-linear-to-br from-teal/10 to-cyan-accent/5 animate-pulse" />
                  <div className="relative z-10 space-y-3">
                    <Skeleton className="h-16 w-16 bg-white/10 rounded" />
                    <Skeleton className="h-3 w-12 bg-white/10 rounded" />
                    <Skeleton className="h-2 w-16 bg-white/10 rounded" />
                  </div>
                </div>

                {/* Hero Grid Skeleton */}
                <div className="flex-1 p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <Skeleton className="w-1 h-6 bg-teal/30 rounded" />
                    <Skeleton className="h-6 w-64 bg-white/10 rounded" />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-12 lg:grid-cols-12 xl:grid-cols-10 justify-items-stretch gap-3.5 px-px py-0">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <div
                        key={i}
                        className="group"
                        style={{
                          animationDelay: `${i * 50}ms`,
                        }}
                      >
                        <div className="relative overflow-hidden rounded-xl bg-charcoal/50 border-2 border-white/5 p-2 animate-pulse">
                          <Skeleton className="w-full aspect-square bg-black/30 rounded-lg" />
                          <div className="absolute -top-1 -right-1">
                            <Skeleton className="w-6 h-6 rounded-full bg-gray-900/50" />
                          </div>
                          <div className="mt-3 space-y-2">
                            <Skeleton className="h-4 w-full bg-white/10 rounded" />
                          </div>
                        </div>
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
