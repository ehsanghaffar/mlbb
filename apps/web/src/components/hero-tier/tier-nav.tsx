"use client";

import { cn } from "@mlbb/shared/utils";
import { Crown, Star, Medal, Award, Circle, ChevronDown } from "lucide-react";

interface TierNavProps {
  tiers: string[];
  activeTier: string | null;
  onTierSelect: (tier: string) => void;
  heroCountByTier: Record<string, number>;
}

const tierConfig: Record<string, {
  icon: typeof Crown;
  color: string;
  bg: string;
  glow: string;
  label: string;
}> = {
  SS: { icon: Crown, color: "text-amber-400", bg: "bg-amber-500/20", glow: "shadow-amber-500/30", label: "متا" },
  S: { icon: Star, color: "text-purple-400", bg: "bg-purple-500/20", glow: "shadow-purple-500/30", label: "برتر" },
  A: { icon: Medal, color: "text-cyan-400", bg: "bg-cyan-500/20", glow: "shadow-cyan-500/30", label: "عالی" },
  B: { icon: Award, color: "text-green-400", bg: "bg-green-500/20", glow: "shadow-green-500/30", label: "خوب" },
  C: { icon: Circle, color: "text-slate-400", bg: "bg-slate-500/20", glow: "shadow-slate-500/30", label: "متوسط" },
  D: { icon: ChevronDown, color: "text-red-400", bg: "bg-red-500/20", glow: "shadow-red-500/30", label: "ضعیف" },
};

export function TierNav({ tiers, activeTier, onTierSelect, heroCountByTier }: TierNavProps) {
  return (
    <div className="sticky top-0 z-40 -mx-4 px-4 sm:mx-0 sm:px-0">
      {/* Glass background */}
      <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-xl border-b border-white/5 sm:rounded-2xl sm:border" />

      <div className="relative py-3 sm:py-4 sm:px-4">
        {/* Mobile: Horizontal scroll with snap */}
        <div className="flex gap-2 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-1 sm:pb-0 sm:flex-wrap sm:justify-center sm:gap-3">
          {/* All tiers button */}
          <button
            onClick={() => onTierSelect("")}
            className={cn(
              "shrink-0 snap-center flex items-center gap-2 rounded-xl px-4 py-2.5 sm:px-5 sm:py-3",
              "border transition-all duration-300 min-h-13 pointer-coarse:min-h-14",
              !activeTier
                ? "border-cyan-500/50 bg-cyan-500/20 text-cyan-400 shadow-lg shadow-cyan-500/20"
                : "border-white/10 bg-white/5 text-white/70 hover:border-white/20 hover:bg-white/10"
            )}
          >
            <span className="text-sm font-bold">همه</span>
            <span className={cn(
              "rounded-full px-2 py-0.5 text-xs font-medium",
              !activeTier ? "bg-cyan-500/30" : "bg-white/10"
            )}>
              {Object.values(heroCountByTier).reduce((a, b) => a + b, 0)}
            </span>
          </button>

          {tiers.map((tier) => {
            const config = tierConfig[tier] || tierConfig.C;
            const Icon = config?.icon as React.ComponentType<React.SVGProps<SVGSVGElement>>;
            const isActive = activeTier === tier;
            const count = heroCountByTier[tier] || 0;

            return (
              <button
                key={tier}
                onClick={() => onTierSelect(tier)}
                className={cn(
                  "shrink-0 snap-center flex items-center gap-2.5 rounded-xl px-4 py-2.5 sm:px-5 sm:py-3",
                  "border transition-all duration-300 min-h-13 pointer-coarse:min-h-14",
                  "active:scale-95",
                  isActive
                    ? cn("border-white/20 shadow-lg", config?.bg, config?.color, config?.glow)
                    : "border-white/10 bg-white/5 text-white/70 hover:border-white/20 hover:bg-white/10"
                )}
              >
                <div className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-lg transition-colors",
                  isActive ? config?.bg : "bg-white/10"
                )}>
                  <Icon className={cn("h-4 w-4", isActive ? config?.color : "text-white/50")} />
                </div>
                <div className="flex flex-col items-start">
                  <span className="text-sm font-black leading-tight">{tier}</span>
                  <span className={cn(
                    "text-[10px] font-medium leading-tight",
                    isActive ? "opacity-80" : "text-white/50"
                  )}>
                    {config?.label}
                  </span>
                </div>
                <span className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-semibold ms-1",
                  isActive ? "bg-white/20" : "bg-white/10"
                )}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
