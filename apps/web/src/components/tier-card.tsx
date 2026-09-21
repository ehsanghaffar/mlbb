"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@mlbb/shared/utils";
import { TrendingUp, TrendingDown, Minus, Sparkles, Shield, Sword, Users } from "lucide-react";

export interface Hero {
  hero_name: string;
  hero_id: number
  img_src: string;
  roleIcon?: string;
  role: string[];
  lane: string[];
  tier: string;
  previous_tier?: string;
  movement?: string; // e.g. "Moved up from Tier S"
  borderColor?: string; // e.g. "border-green-500"
}

interface TierCardProps {
  tier: string;
  tierLabel: string;
  tierColor: string; // e.g. "from-purple-600 to-purple-700"
  description: string;
  heroes: Hero[];
}

// Tier-based styling configuration
type TierConfigValue = { glow: string; accent: string; border: string; badge: string };

const tierConfig: Record<string, TierConfigValue> = {
  SS: { glow: "shadow-amber-500/30", accent: "text-amber-400", border: "border-amber-500/30", badge: "bg-amber-500/20 text-amber-300" },
  S: { glow: "shadow-purple-500/30", accent: "text-purple-400", border: "border-purple-500/30", badge: "bg-purple-500/20 text-purple-300" },
  A: { glow: "shadow-cyan-500/30", accent: "text-cyan-400", border: "border-cyan-500/30", badge: "bg-cyan-500/20 text-cyan-300" },
  B: { glow: "shadow-green-500/30", accent: "text-green-400", border: "border-green-500/30", badge: "bg-green-500/20 text-green-300" },
  C: { glow: "shadow-slate-500/30", accent: "text-slate-400", border: "border-slate-500/30", badge: "bg-slate-500/20 text-slate-300" },
  D: { glow: "shadow-red-500/30", accent: "text-red-400", border: "border-red-500/30", badge: "bg-red-500/20 text-red-300" },
};

export function TierCard({
  tier,
  tierLabel,
  tierColor,
  description,
  heroes,
}: TierCardProps) {
  const config = tierConfig[tier] || tierConfig.C;

  return (
    <div className={cn(
      "flex flex-col sm:flex-row mb-6 rounded-2xl overflow-hidden",
      "bg-white/5 backdrop-blur-xl border border-white/10",
      "shadow-lg transition-all duration-300 hover:shadow-xl",
      config?.glow
    )}>
      {/* Tier header */}
      <div
        className={cn(
          "h-16 sm:h-auto sm:w-24 shrink-0 flex items-center justify-center",
          "border-b sm:border-b-0 sm:border-e border-white/10",
          "bg-linear-to-br",
          tierColor
        )}
      >
        <div className="flex flex-col items-center gap-1 py-4">
          <div className="relative">
            <span className="text-4xl sm:text-5xl font-black text-white drop-shadow-lg">
              {tier}
            </span>
            {tier === "SS" && (
              <Sparkles className="absolute -top-2 -inset-e-2 h-4 w-4 text-amber-300 animate-pulse" />
            )}
          </div>
          <span className={cn(
            "text-[10px] sm:text-xs font-semibold tracking-widest uppercase hidden sm:block",
            "px-2 py-0.5 rounded-full",
            config?.badge
          )}>
            {tierLabel}
          </span>
        </div>
      </div>

      {/* Heroes container */}
      <div className="grow">
        {/* Description bar */}
        <div className={cn("px-4 py-2.5 border-b", config?.border, "bg-white/5")}>
          <p className={cn("text-xs font-medium", config?.accent)}>{description}</p>
          <div className="flex items-center gap-4 mt-1">
            <span className="text-[10px] text-white/40 flex items-center gap-1">
              <Users className="h-3 w-3" />
              {heroes.length} Heroes
            </span>
          </div>
        </div>

        {/* Heroes grid */}
        <div className="p-4">
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-2.5">
            {heroes.map((hero) => (
              <HeroCard key={hero.hero_name} hero={hero} tierConfig={config!} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function HeroCard({ hero, tierConfig }: { hero: Hero; tierConfig: TierConfigValue }) {
  // Determine movement icon and color
  const getMovementInfo = () => {
    if (!hero.movement) return null;
    const isUp = hero.movement.toLowerCase().includes("up");
    const isDown = hero.movement.toLowerCase().includes("down");
    if (isUp) return { icon: TrendingUp, color: "text-green-400 bg-green-500/20" };
    if (isDown) return { icon: TrendingDown, color: "text-red-400 bg-red-500/20" };
    return { icon: Minus, color: "text-slate-400 bg-slate-500/20" };
  };

  const movementInfo = getMovementInfo();

  return (
    <Link
      href={`/heroes/${hero.hero_id}`}
      className={cn(
        "group relative flex flex-col items-center p-2 rounded-xl",
        "bg-white/5 backdrop-blur-sm border border-white/10",
        "transition-all duration-300 ease-out",
        "hover:-translate-y-1 hover:bg-white/10 hover:border-white/20",
        "hover:shadow-lg hover:shadow-cyan-500/20"
      )}
    >
      <div className="relative mb-1.5">
        {/* Hero image with glow ring on hover */}
        <div className="relative">
          <Image
            src={hero.img_src}
            alt={hero.hero_name}
            width={44}
            height={44}
            className={cn(
              "rounded-full border-2 transition-all duration-300",
              hero.borderColor || "border-white/20",
              "group-hover:border-cyan-400/50 group-hover:shadow-lg group-hover:shadow-cyan-500/30"
            )}
          />
          {/* Glow effect on hover */}
          <div className="absolute inset-0 rounded-full bg-cyan-500/0 group-hover:bg-cyan-500/10 transition-colors duration-300" />
        </div>

        {/* Role icon */}
        <div className="absolute -top-1.5 -inset-e-1.5">
          <div className="bg-slate-900/90 backdrop-blur-sm p-0.5 rounded-full border border-white/10 shadow-lg">
            <Image
              src={hero.roleIcon as string}
              alt={hero.role[0] ?? ""}
              width={14}
              height={14}
              className="rounded-full"
            />
          </div>
        </div>

        {/* Movement badge */}
        {movementInfo && (
          <div
            className={cn(
              "absolute -top-1.5 -inset-s-1.5 w-5 h-5 rounded-full",
              "flex items-center justify-center",
              "shadow-lg transition-transform duration-200",
              "group-hover:scale-110",
              movementInfo.color
            )}
            title={hero.movement}
          >
            <movementInfo.icon className="h-3 w-3" />
          </div>
        )}
      </div>

      <h3 className="font-medium text-[10px] text-center leading-tight text-white/80 group-hover:text-white transition-colors">
        {hero.hero_name}
      </h3>

      {/* Modern Tooltip */}
      <div className={cn(
        "absolute invisible group-hover:visible opacity-0 group-hover:opacity-100",
        "transition-all duration-200 ease-out",
        "bg-slate-900/95 backdrop-blur-xl border border-white/10",
        "rounded-xl p-3 w-52 -top-28 inset-s-1/2 transform -translate-x-1/2",
        "z-50 shadow-2xl shadow-black/50"
      )}>
        {/* Tooltip header */}
        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/10">
          <Image
            src={hero.img_src}
            alt={hero.hero_name}
            width={32}
            height={32}
            className="rounded-full border border-white/20"
          />
          <div>
            <p className="font-semibold text-sm text-white">{hero.hero_name}</p>
            <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full", tierConfig?.badge)}>
              Tier {hero.tier}
            </span>
          </div>
        </div>

        {/* Tooltip content */}
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded-md bg-cyan-500/10">
              <Shield className="h-3 w-3 text-cyan-400" />
            </div>
            <span className="text-white/60">Roles:</span>
            <span className="text-white/90">{hero.role.join(", ")}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded-md bg-purple-500/10">
              <Sword className="h-3 w-3 text-purple-400" />
            </div>
            <span className="text-white/60">Lanes:</span>
            <span className="text-white/90">{hero.lane.join(", ")}</span>
          </div>
          {hero.movement && movementInfo && (
            <div className="flex items-center gap-2">
              <div className={cn("flex h-5 w-5 items-center justify-center rounded-md", movementInfo.color)}>
                <movementInfo.icon className="h-3 w-3" />
              </div>
              <span className="text-white/60">Movement:</span>
              <span className={cn(
                "font-medium",
                hero.movement.toLowerCase().includes("up") ? "text-green-400" :
                hero.movement.toLowerCase().includes("down") ? "text-red-400" : "text-white/90"
              )}>
                {hero.movement}
              </span>
            </div>
          )}
        </div>

        {/* Tooltip arrow */}
        <div className="absolute -bottom-2 inset-s-1/2 transform -translate-x-1/2 w-4 h-4 bg-slate-900/95 border-e border-b border-white/10 rotate-45" />
      </div>
    </Link>
  );
}
