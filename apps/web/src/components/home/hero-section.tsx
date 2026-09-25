"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ChevronLeft, ChevronRight, Crosshair, Radio, Zap } from "lucide-react";
import { Button } from "@mlbb/ui/components/button";
import type {
  HomeHeroRateDto,
  HomeTopTierHeroDto,
} from "@mlbb/api-client/contracts";

interface HeroSectionProps {
  recommendedHero?: HomeTopTierHeroDto;
  recommendedHeroRate?: HomeHeroRateDto;
  heroes?: HomeTopTierHeroDto[];
  patchReleaseLabel?: string | null;
}

export function HeroSection({
  recommendedHero,
  heroes = [],
  patchReleaseLabel,
}: HeroSectionProps) {
  const fallbackHero = useMemo<HomeTopTierHeroDto>(
    () => ({
      id: recommendedHero?.id ?? 0,
      hero_name: recommendedHero?.hero_name ?? "Obsidian",
      img_src: recommendedHero?.img_src ?? "/mlbb-hero-absidia.webp",
      tier: recommendedHero?.tier ?? "S+",
      score: recommendedHero?.score ?? 896,
    }),
    [recommendedHero],
  );
  const slides = useMemo(
    () => (heroes.length > 0 ? heroes.slice(0, 4) : [fallbackHero]),
    [fallbackHero, heroes],
  );
  const [emblaRef, emblaApi] = useEmblaCarousel({
    direction: "rtl",
    loop: slides.length > 1,
    align: "start",
    breakpoints: {
      "(prefers-reduced-motion: reduce)": { duration: 0 },
    },
  });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeHero = slides[selectedIndex] ?? fallbackHero;
  const releaseLabel = patchReleaseLabel ?? "فصل ۴۲";

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    onSelect();
    emblaApi.on("select", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const previous = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const next = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  return (
    <section className="relative grid w-full gap-6 overflow-hidden lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12">
      <div className="pointer-events-none absolute -inset-x-24 -top-32 h-80 bg-[radial-gradient(circle_at_50%_0%,rgba(101,230,216,0.12),transparent_68%)]" />

      <div className="relative z-10 max-w-2xl text-right">
        <div className="mb-4 flex items-center justify-between gap-3 text-xs font-semibold text-[#8af2e7] p-4 sm:justify-start">
          <span className="inline-flex items-center gap-2">
            <Radio className="h-3.5 w-3.5" />
            <span>متای زنده</span>
          </span>
          <span className="text-slate-400">{releaseLabel}</span>
        </div>

        <h1 className="max-w-xl text-[2.15rem] font-black leading-[1.2] tracking-tight text-white sm:text-5xl lg:text-6xl">
          قبل از شروع بازی
          <br />
          انتخابت رو قطعی کن
        </h1>
        <p className="mt-4 max-w-lg text-sm leading-7 text-slate-300 sm:mt-5 sm:text-base">
          رده‌بندی هیروها، نرخ برد و انتخاب‌های مطمئن را یک‌جا ببین؛ برای هر
          رنک، تصمیمی که روی نقشه جواب می‌دهد.
        </p>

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

      {/* top hero slider */}
      <div
        className="relative overflow-hidden border border-white/10 bg-[#0d1425] shadow-2xl shadow-black/30"
        role="region"
        aria-label="پیشنهادهای برتر فصل"
        aria-roledescription="carousel"
        tabIndex={0}
      >
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          اسلاید {selectedIndex + 1} از {slides.length}: {activeHero.hero_name}، رده {activeHero.tier}، امتیاز {activeHero.score}
        </p>

        <div ref={emblaRef} className="overflow-hidden" dir="rtl">
          <div className="flex touch-pan-y">
            {slides.map((hero, index) => (
              <article
                key={hero.id || hero.hero_name}
                className="relative min-w-0 flex-[0_0_100%]"
                aria-label={`${index + 1} از ${slides.length}`}
                aria-hidden={selectedIndex !== index}
              >
                <div className="relative min-h-96 sm:min-h-80">
                  <Image
                    src={hero.img_src}
                    alt={`${hero.hero_name} از قهرمانان Mobile Legends`}
                    fill
                    priority={index === 0}
                    className="origin-top scale-90 object-contain object-top opacity-80"
                    sizes="(max-width: 1024px) 100vw, 45vw"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-[#07101b] via-[#07101b]/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                    <div className="flex items-end justify-between gap-4 border-b border-white/15 pb-5">
                      <div>
                        <h2 className="text-4xl font-black tracking-tight text-white sm:text-5xl">
                          {hero.hero_name}
                        </h2>
                        <p className="mt-2 text-sm text-slate-300">سیگنال برتر این فصل</p>
                      </div>
                      <span className="grid h-14 w-14 shrink-0 place-items-center border border-[#ffc857]/50 text-xl font-black text-[#ffc857]">
                        {hero.tier}
                      </span>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-4 text-sm">
                      <span className="text-slate-400">امتیاز قدرت</span>
                      <span className="font-bold tabular-nums text-white">{hero.score.toLocaleString("fa-IR")}</span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-white/10 px-4 py-3 sm:px-6">
          <div className="flex gap-1.5" role="tablist" aria-label="انتخاب قهرمان">
            {slides.map((hero, index) => (
              <button
                key={hero.id || hero.hero_name}
                type="button"
                role="tab"
                aria-selected={selectedIndex === index}
                aria-label={`نمایش ${hero.hero_name}`}
                onClick={() => emblaApi?.scrollTo(index)}
                className="grid min-h-11 min-w-11 place-items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65e6d8]"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all ${
                    selectedIndex === index ? "w-7 bg-[#65e6d8]" : "w-1.5 bg-white/25"
                  }`}
                />
              </button>
            ))}
          </div>

          {slides.length > 1 && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={previous}
                aria-label="قهرمان قبلی"
                className="grid h-11 w-11 place-items-center border border-white/15 text-white transition-colors hover:border-[#65e6d8]/60 hover:text-[#65e6d8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65e6d8]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="قهرمان بعدی"
                className="grid h-11 w-11 place-items-center border border-white/15 text-white transition-colors hover:border-[#65e6d8]/60 hover:text-[#65e6d8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65e6d8]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
