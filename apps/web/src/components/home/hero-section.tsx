"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Crosshair, Radio, Zap } from "lucide-react";
import { Button } from "@mlbb/ui/button";
import type { TopHeroesByRate, TopTierHero } from "@mlbb/shared/types/mlbb-data";

interface HeroSectionProps {
  recommendedHero?: TopTierHero;
  recommendedHeroRate?: TopHeroesByRate;
  patchReleaseLabel?: string | null;
}

export function HeroSection({ recommendedHero, recommendedHeroRate, patchReleaseLabel }: HeroSectionProps) {
  const heroName = recommendedHero?.hero_name ?? "Obsidia";
  const heroImage = recommendedHero?.img_src ?? "/mlbb-hero-absidia.webp";
  const heroTier = recommendedHero?.tier ?? "S+";
  const heroRate = recommendedHeroRate?.win_rate;
  const releaseLabel = patchReleaseLabel ?? "فصل ۴۱";

  return (
    <section className="relative grid w-full gap-6 overflow-hidden lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12">
      <div className="pointer-events-none absolute -inset-x-24 -top-32 h-80 bg-[radial-gradient(circle_at_50%_0%,rgba(101,230,216,0.12),transparent_68%)]" />

      <div className="relative z-10 max-w-2xl text-right">
        <div className="mb-4 flex items-center justify-between gap-3 text-xs font-semibold text-[#8af2e7] sm:justify-start">
          <span className="inline-flex items-center gap-2">
            <Radio className="h-3.5 w-3.5" />
            <span>متای زنده</span>
          </span>
          <span className="text-slate-400">{releaseLabel}</span>
        </div>

        <h1 className="max-w-xl text-[2.15rem] font-black leading-[1.2] tracking-tight text-white sm:text-5xl lg:text-6xl">
          قبل از پیک،
          <br />
          انتخابت را بخوان.
        </h1>
        <p className="mt-4 max-w-lg text-sm leading-7 text-slate-300 sm:mt-5 sm:text-base">
          متای همین فصل را کوتاه و روشن ببین؛ بعد با اطمینان وارد صف شو.
        </p>

        <div className="relative mt-6 overflow-hidden border border-[#65e6d8]/30 bg-[#0d1b2a] p-4 shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:mt-8 sm:p-5">
          <div className="absolute inset-y-0 start-0 w-1 bg-[#65e6d8]" />
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-[#8af2e7]">انتخاب مطمئن این فصل</p>
              <p className="mt-2 text-xl font-black text-white sm:text-2xl">{heroName}</p>
              <p className="mt-1 text-xs text-slate-400">
                کنترل تیم‌فایت
                {heroRate ? ` · ${heroRate.toFixed(1)}٪ نرخ برد` : ""}
              </p>
            </div>
            <span className="border border-[#ffc857]/40 bg-[#ffc857]/10 px-2.5 py-1.5 text-sm font-bold text-[#ffc857]">
              {heroTier}
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:justify-start">
          <Button
            size="lg"
            className="h-12 w-full rounded-none bg-[#65e6d8] px-6 font-bold text-[#07131b] shadow-[0_10px_30px_rgba(101,230,216,0.18)] hover:bg-[#8af2e7] sm:w-auto"
            asChild
          >
            <Link href="/hero-tier" className="flex items-center justify-center gap-2">
              <Zap className="h-4 w-4" />
              <span>دیدن رده‌بندی فصل</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-12 w-full rounded-none border-white/15 bg-white/5 px-6 font-semibold text-white hover:bg-white/10 sm:w-auto"
            asChild
          >
            <Link href="/blog" className="flex items-center justify-center gap-2">
              <Crosshair className="h-4 w-4 text-[#ffc857]" />
              <span>خواندن راهنماها</span>
            </Link>
          </Button>
        </div>
      </div>

      <div className="relative min-h-52 overflow-hidden border border-white/10 bg-[#0d1425] shadow-2xl shadow-black/30 sm:min-h-96">
        <Image
          src={heroImage}
          alt={`${heroName} از قهرمانان Mobile Legends`}
          fill
          priority
          className="object-cover object-center opacity-75"
          sizes="(max-width: 1024px) 100vw, 45vw"
        />
        <div className="absolute inset-0 bg-linear-to-t from-[#07101b] via-[#07101b]/25 to-transparent" />
        <div className="absolute inset-0 bg-linear-to-l from-[#07101b]/80 via-transparent to-transparent" />
        <div className="absolute bottom-4 inset-s-4 inset-e-4 flex items-end justify-between border-t border-white/15 pt-3 text-xs">
          <div>
            <p className="text-[#8af2e7]">آخرین سیگنال</p>
            <p className="mt-1 text-white">{heroName} · کنترل تیم‌فایت</p>
          </div>
          <span className="border border-[#ffc857]/40 bg-[#ffc857]/10 px-2 py-1 text-[#ffc857]">{heroTier}</span>
        </div>
      </div>
    </section>
  );
}
