"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@mlbb/shared/utils";
import { Star, TrendingUp, TrendingDown, Sparkles } from "lucide-react";
import { HeroTier } from "@mlbb/shared/types/mlbb.io";

interface HeroGridCardProps {
  hero: HeroTier;
  roleIcon?: string;
  variant?: "compact" | "detailed";
}

const tierColors: Record<string, {
  bg: string;
  border: string;
  glow: string;
  text: string;
}> = {
  SS: { bg: "bg-amber-500", border: "border-amber-500/50", glow: "shadow-amber-500/30", text: "text-amber-400" },
  S: { bg: "bg-purple-500", border: "border-purple-500/50", glow: "shadow-purple-500/30", text: "text-purple-400" },
  A: { bg: "bg-cyan-500", border: "border-cyan-500/50", glow: "shadow-cyan-500/30", text: "text-cyan-400" },
  B: { bg: "bg-green-500", border: "border-green-500/50", glow: "shadow-green-500/30", text: "text-green-400" },
  C: { bg: "bg-slate-500", border: "border-slate-500/50", glow: "shadow-slate-500/30", text: "text-slate-400" },
  D: { bg: "bg-red-500", border: "border-red-500/50", glow: "shadow-red-500/30", text: "text-red-400" },
};

export function HeroGridCard({ hero, roleIcon, variant = "compact" }: HeroGridCardProps) {
  const tierColor = tierColors[hero.tier] || tierColors.C;

  // Determine if hero moved up or down (this would come from your data)
  const hasMoved = false; // Placeholder - implement based on your data
  const movedUp = false;

  if (variant === "detailed") {
    return (
      <Link
        href={`/heroes/${hero.hero_name}`}
        className={cn(
          "group relative flex flex-col overflow-hidden rounded-2xl",
          "bg-white/5 backdrop-blur-sm border border-white/10",
          "transition-all duration-300 ease-out",
          "hover:-translate-y-1 hover:bg-white/10 hover:border-white/20",
          "hover:shadow-xl",
          tierColor?.glow,
          "min-h-45 sm:min-h-50"
        )}
      >
        {/* Background gradient overlay */}
        <div className={cn(
          "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300",
          "bg-linear-to-t from-black/60 via-transparent to-transparent"
        )} />

        {/* Hero Image - Full card background */}
        <div className="relative flex-1 overflow-hidden">
          <Image
            src={hero.img_src || "/placeholder.svg"}
            alt={`${hero.hero_name} hero character - ${hero.role} role - Mobile Legends tier ${hero.tier}`}
            fill
            className="object-cover object-top transition-transform duration-500 group-hover:scale-110"
          />

          {/* Role Icon */}
          {roleIcon && (
            <div className="absolute top-2 inset-e-2 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/90 backdrop-blur-sm border border-white/10 shadow-lg">
              <Image
                src={roleIcon}
                alt={`${hero.role} role icon`}
                width={18}
                height={18}
              />
            </div>
          )}

          {/* Movement Badge */}
          {hasMoved && (
            <div className={cn(
              "absolute top-2 inset-s-14 flex items-center gap-1 rounded-full px-2 py-1",
              movedUp ? "bg-green-500/90" : "bg-red-500/90",
              "text-white text-[10px] font-semibold"
            )}>
              {movedUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            </div>
          )}

          {/* Score Badge */}
          {hero.score && (
            <div className="absolute bottom-2 inset-e-2 flex items-center gap-1 rounded-full bg-black/60 backdrop-blur-sm px-2 py-1">
              <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
              <span className="text-[10px] font-semibold text-amber-400">
                {hero.score}
              </span>
            </div>
          )}
        </div>

        {/* Hero Info */}
        <div className="relative p-3 bg-linear-to-t from-slate-900 to-slate-900/80">
          <h3 className="font-bold text-white text-sm truncate group-hover:text-cyan-400 transition-colors">
            {hero.hero_name}
          </h3>
          <p className="text-[11px] text-white/50 truncate mt-0.5">
            {hero.role?.toString()} • {hero.lane?.toString()}
          </p>
        </div>
      </Link>
    );
  }

  // Compact variant
  return (
    <Link
      href={`/heroes/${hero.hero_name}`}
      className={cn(
        "group relative flex flex-col items-center p-2 sm:p-2.5 rounded-xl",
        "bg-white/5 backdrop-blur-sm border border-white/10",
        "transition-all duration-300 ease-out",
        "hover:-translate-y-1 hover:bg-white/10 hover:border-white/20",
        "hover:shadow-lg active:scale-95",
        tierColor?.glow
      )}
    >
      {/* Hero Image */}
      <div className="relative mb-1.5 sm:mb-2">
        <div className={cn(
          "relative overflow-hidden rounded-xl size-12 border-2 transition-all duration-300",
          tierColor?.border,
          "group-hover:border-white/40"
        )}>
          <Image
            src={hero.img_src || "/placeholder.svg"}
            alt={`${hero.hero_name} hero - Mobile Legends`}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-110"
          />

          {/* Glow effect on hover */}
          <div className={cn(
            "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300",
            "bg-linear-to-t from-cyan-500/30 to-transparent"
          )} />
        </div>

        {/* Role Icon */}
        {roleIcon && (
          <div className="absolute -top-1 -inset-e-1 flex size-4 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-slate-900/90 backdrop-blur-sm border border-white/10 shadow-lg">
            <Image
              src={roleIcon}
              alt={`${hero.role} role badge`}
              width={12}
              height={12}
              className="sm:w-3.5 sm:h-3.5"
            />
          </div>
        )}

      </div>

      {/* Hero Name */}
      <h3 className="font-semibold text-[10px] sm:text-xs text-center leading-tight text-white/80 group-hover:text-white transition-colors truncate w-full px-1">
        {hero.hero_name}
      </h3>
    </Link>
  );
}
