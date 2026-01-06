"use client";
import { ArrowLeft, Star, Swords, MapPin, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { Button } from "../ui/button";
import { SingleHeroData } from "@/types/mlbb.io";

interface HeroHeaderProps {
  hero: SingleHeroData;
}

const tierConfig: Record<string, { bg: string; glow: string; border: string }> = {
  SS: { bg: "from-purple-500 to-purple-600", glow: "shadow-purple-500/40", border: "border-purple-500/50" },
  S: { bg: "from-red-500 to-red-600", glow: "shadow-red-500/40", border: "border-red-500/50" },
  A: { bg: "from-orange-500 to-orange-600", glow: "shadow-orange-500/40", border: "border-orange-500/50" },
  B: { bg: "from-blue-500 to-blue-600", glow: "shadow-blue-500/40", border: "border-blue-500/50" },
  C: { bg: "from-emerald-500 to-emerald-600", glow: "shadow-emerald-500/40", border: "border-emerald-500/50" },
  D: { bg: "from-slate-500 to-slate-600", glow: "shadow-slate-500/40", border: "border-slate-500/50" },
};

export function HeroHeader({ hero }: HeroHeaderProps) {
  const shouldReduceMotion = useReducedMotion();
  const tier = tierConfig[hero.tier] || tierConfig.D;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-linear-to-br from-slate-900/90 to-slate-900/50 backdrop-blur-xl">
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -start-1/4 -top-1/4 h-64 w-64 rounded-full bg-cyan-500/10 blur-[100px]" />
        <div className="absolute -end-1/4 -bottom-1/4 h-64 w-64 rounded-full bg-purple-500/10 blur-[100px]" />
      </div>

      <div className="relative p-6 md:p-8">
        <div className="flex flex-col md:flex-row items-start gap-6 md:gap-8">
          {/* Hero Image Section */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative"
          >
            {/* Glow Effect */}
            <div className={`absolute inset-0 rounded-2xl bg-linear-to-br ${tier.bg} opacity-30 blur-2xl`} />

            {/* Image Container */}
            <div className={`relative overflow-hidden rounded-2xl border-2 ${tier.border} bg-black/30`}>
              <img
                src={hero.img_src || "/placeholder.svg"}
                alt={hero.hero_name || "Hero Image"}
                className="h-36 w-36 md:h-44 md:w-44 object-cover"
              />

              {/* Tier Badge */}
              <div className={`absolute top-2 start-2 rounded-lg bg-linear-to-r ${tier.bg} px-3 py-1.5 font-black text-white shadow-lg ${tier.glow}`}>
                {hero.tier}
              </div>
            </div>
          </motion.div>

          {/* Hero Info Section */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex-1 space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3">
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-white">
                  {hero.hero_name}
                </h1>

                {/* Score Badge */}
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-2">
                  <Star className="h-5 w-5 text-amber-400 fill-amber-400" />
                  <span className="text-lg font-bold text-amber-400">
                    {hero.score?.toLocaleString("fa-IR")}
                  </span>
                  <span className="text-sm text-amber-400/70">امتیاز متا</span>
                </div>
              </div>

              {/* Back Button */}
              <Button
                asChild
                className="hidden sm:flex h-10 gap-2 rounded-xl border border-white/10 bg-white/5 px-4 transition-all duration-300 hover:border-white/20 hover:bg-white/10"
              >
                <Link href="/hero-tier">
                  <span className="text-sm font-medium">لیست هیروها</span>
                  <ArrowLeft className="size-4 rtl:rotate-180" />
                </Link>
              </Button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Role */}
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/10">
                  <Swords className="h-4 w-4 text-cyan-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">نقش</p>
                  <p className="text-sm font-medium text-white">{hero.role?.toString()}</p>
                </div>
              </div>

              {/* Lane */}
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10">
                  <MapPin className="h-4 w-4 text-amber-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">لاین</p>
                  <p className="text-sm font-medium text-white">{hero.lane?.toString()}</p>
                </div>
              </div>

              {/* Specialty */}
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500/10">
                  <Sparkles className="h-4 w-4 text-purple-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">ویژگی</p>
                  <p className="text-sm font-medium text-white">{hero.speciality?.toString()}</p>
                </div>
              </div>
            </div>

            {/* Mobile Back Button */}
            <Button
              asChild
              className="sm:hidden w-full h-10 gap-2 rounded-xl border border-white/10 bg-white/5 transition-all duration-300 hover:border-white/20 hover:bg-white/10"
            >
              <Link href="/hero-tier">
                <span className="text-sm font-medium">بازگشت به لیست هیروها</span>
                <ArrowLeft className="size-4 rtl:rotate-180" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
