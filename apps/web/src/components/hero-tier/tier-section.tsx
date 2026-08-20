"use client";

import { cn } from "@mlbb/shared/utils";
import { HeroGridCard } from "./hero-grid-card";
import { HeroTier } from "@mlbb/shared/types/mlbb.io";
import { Separator } from "@mlbb/ui/separator";

interface TierSectionProps {
  tier: string;
  heroes: HeroTier[];
  roleIcons: Record<string, string>;
  variant?: "grid" | "compact";
}

const tierConfig: Record<string, {
  tier: string;
  gradient: string;
  glow: string;
  accent: string;
  label: string;
  description: string;
}> = {
  SS: {
    tier: "SS",
    gradient: "from-amber-600 via-amber-500 to-yellow-500",
    glow: "shadow-amber-500/30",
    accent: "text-amber-400",
    label: "متا",
    description: "هیروهای متا - قوی‌ترین انتخاب‌ها",
  },
  S: {
    tier: "S",
    gradient: "from-purple-600 via-purple-500 to-violet-500",
    glow: "shadow-purple-500/30",
    accent: "text-purple-400",
    label: "برتر",
    description: "هیروهای برتر - بسیار قوی",
  },
  A: {
    tier: "A",
    gradient: "from-cyan-600 via-cyan-500 to-blue-500",
    glow: "shadow-cyan-500/30",
    accent: "text-cyan-400",
    label: "عالی",
    description: "هیروهای عالی - انتخاب مطمئن",
  },
  B: {
    tier: "B",
    gradient: "from-green-600 via-green-500 to-emerald-500",
    glow: "shadow-green-500/30",
    accent: "text-green-400",
    label: "خوب",
    description: "هیروهای خوب - کارایی مناسب",
  },
  C: {
    tier: "C",
    gradient: "from-slate-600 via-slate-500 to-gray-500",
    glow: "shadow-slate-500/30",
    accent: "text-slate-400",
    label: "متوسط",
    description: "هیروهای متوسط - نیاز به مهارت",
  },
  D: {
    tier: "D",
    gradient: "from-red-600 via-red-500 to-rose-500",
    glow: "shadow-red-500/30",
    accent: "text-red-400",
    label: "ضعیف",
    description: "هیروهای ضعیف - غیر پیشنهادی",
  },
};

export function TierSection({ tier, heroes, roleIcons, variant = "compact" }: TierSectionProps) {
  const config = tierConfig[tier] || tierConfig.C;

  return (
    <section
      id={`tier-${tier}`}
      className={cn(
        "scroll-mt-20 rounded-2xl sm:rounded-3xl overflow-hidden",
        "bg-white/5 backdrop-blur-sm border border-white/10",
        "transition-all duration-300",
        config?.glow
      )}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row">
        {/* Tier Badge Column */}


        {/* Content Column */}
        <div className="flex-1">
          {/* Description Bar */}
          <div className="border-b border-white/10 bg-white/5 px-4 py-3">
            <div className="flex h-5 space-x-2 items-center gap-2">
              <span className={cn("text-xl font-bold", config?.accent)}>
                {config?.tier}
              </span>
              <Separator orientation="vertical" className="border-white" />
              <p className={cn("text-sm font-medium")}>
                {config?.description}
              </p>
            </div>
          </div>

          {/* Heroes Grid */}
          <div className="p-3 sm:p-4 md:p-5">
            {variant === "grid" ? (
              <div className="grid grid-cols-2 min-[400px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
                {heroes.map((hero) => (
                  <HeroGridCard
                    key={hero.hero_id}
                    hero={hero}
                    roleIcon={roleIcons[hero.role?.toString() as string]}
                    variant="detailed"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-4 min-[400px]:grid-cols-5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-2 sm:gap-2.5">
                {heroes.map((hero) => (
                  <HeroGridCard
                    key={hero.hero_id}
                    hero={hero}
                    roleIcon={roleIcons[hero.role?.toString() as string]}
                    variant="compact"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
