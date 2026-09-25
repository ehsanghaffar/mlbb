"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import type { HeroSummaryDto } from "@mlbb/api-client/contracts";
import { cn } from "@mlbb/shared/utils";

const roleLabels: Record<string, string> = {
  All: "همه نقش‌ها",
  Tank: "تانک",
  Fighter: "فایتر",
  Assassin: "اسسین",
  Mage: "میج",
  Marksman: "مارکسمن",
  Support: "ساپورت",
};

const laneLabels: Record<string, string> = {
  All: "همه لاین‌ها",
  "Gold Lane": "گلد",
  "Exp Lane": "اکسپرینس",
  Jungle: "جنگل",
  "Mid Lane": "وسط",
  Roam: "روم",
};

const tierStyles: Record<string, string> = {
  SS: "border-draft-amber/50 bg-draft-amber text-[#07111b]",
  S: "border-draft-amber/40 bg-draft-amber/15 text-draft-amber",
  A: "border-cyan-bright/40 bg-cyan-bright/15 text-cyan-bright",
  B: "border-blue-glow/40 bg-blue-glow/15 text-blue-200",
  C: "border-white/20 bg-white/10 text-white/70",
  D: "border-threat-coral/40 bg-threat-coral/15 text-threat-coral",
};

interface HeroesDirectoryProps {
  heroes: HeroSummaryDto[];
  lastUpdated: string | Date;
  errorMessage?: string | null;
}

export function HeroesDirectory({ heroes, lastUpdated, errorMessage }: HeroesDirectoryProps) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("All");
  const [lane, setLane] = useState("All");

  const roles = useMemo(
    () => ["All", ...Array.from(new Set(heroes.flatMap((hero) => hero.role)))],
    [heroes],
  );
  const lanes = useMemo(
    () => ["All", ...Array.from(new Set(heroes.flatMap((hero) => hero.lane)))],
    [heroes],
  );

  const filteredHeroes = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return heroes.filter((hero) => {
      const matchesQuery =
        !normalizedQuery || hero.hero_name.toLowerCase().includes(normalizedQuery);
      const matchesRole = role === "All" || hero.role.some((item) => item === role);
      const matchesLane = lane === "All" || hero.lane.some((item) => item === lane);
      return matchesQuery && matchesRole && matchesLane;
    });
  }, [heroes, lane, query, role]);

  const featuredHeroes = useMemo(
    () =>
      [...heroes]
        .filter((hero) => hero.tier === "SS" || hero.tier === "S")
        .sort((a, b) => b.score - a.score)
        .slice(0, 5),
    [heroes],
  );

  const resetFilters = () => {
    setQuery("");
    setRole("All");
    setLane("All");
  };

  return (
    <main className="min-h-screen bg-background">
      <section className="border-b border-white/10 bg-deep-navy">
        <div className="mx-auto max-w-350 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl text-right">
              <div className="mb-4 inline-flex items-center gap-2 border-s-2 border-cyan-bright ps-3 text-sm font-semibold text-cyan-300">
                <Sparkles className="size-4" />
                <span>کتابخانه هیروها</span>
              </div>
              <h1 className="text-4xl font-black leading-tight text-white sm:text-5xl">
                هیروت را بشناس.
                <br />
                <span className="text-cyan-bright">بهتر انتخاب کن.</span>
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                راهنمای سریع همه هیروهای موبایل لجندز؛ نقش، لاین و وضعیت متا را ببین و مستقیم وارد
                صفحه راهنمای هر هیرو شو.
              </p>
            </div>

            <div className="grid grid-cols-2 border border-white/10 bg-[#07111b] sm:min-w-72">
              <div className="border-e border-white/10 p-4">
                <p className="text-xs text-slate-400">تعداد هیروها</p>
                <p className="mt-1 text-2xl font-black text-white">{heroes.length.toLocaleString("fa-IR")}</p>
              </div>
              <div className="p-4">
                <p className="text-xs text-slate-400">به‌روزرسانی</p>
                <p className="mt-1 text-sm font-bold text-draft-amber">
                  {new Date(lastUpdated).toLocaleDateString("fa-IR", { month: "short", day: "numeric" })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-350 space-y-8 px-4 py-8 pb-28 sm:px-6 lg:px-8">
        {errorMessage && (
          <div className="border border-draft-amber/30 bg-draft-amber/10 px-4 py-3 text-sm text-draft-amber">
            {errorMessage}
          </div>
        )}
        {featuredHeroes.length > 0 && (
          <section aria-labelledby="featured-heroes">
            <div className="mb-4 flex items-end justify-between">
              <div>
                <p className="text-xs font-semibold text-draft-amber">برای شروع سریع</p>
                <h2 id="featured-heroes" className="mt-1 text-xl font-bold text-white">
                  انتخاب‌های مطمئن متا
                </h2>
              </div>
              <span className="text-xs text-slate-400">S و SS</span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {featuredHeroes.map((hero) => (
                <Link
                  key={hero.hero_id}
                  href={`/heroes/${hero.hero_name}`}
                  className="group flex min-w-36 shrink-0 items-center gap-3 border border-white/10 bg-deep-navy p-3 transition-colors hover:border-cyan-bright/40"
                >
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-md border border-white/15">
                    <Image src={hero.img_src} alt={hero.hero_name} fill className="object-cover" sizes="56px" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white group-hover:text-cyan-bright">
                      {hero.hero_name}
                    </p>
                    <span className={cn("mt-1 inline-flex border px-1.5 py-0.5 text-[10px] font-bold", tierStyles[hero.tier])}>
                      Tier {hero.tier}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section aria-labelledby="all-heroes">
          <div className="sticky top-14 z-20 -mx-4 border-y border-white/10 bg-background/95 px-4 py-3 backdrop-blur-xl sm:top-16 sm:mx-0 sm:border sm:px-4">
            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute inset-s-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <label htmlFor="heroes-search" className="sr-only">جستجوی هیرو</label>
                <input
                  id="heroes-search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="نام هیرو را جستجو کن..."
                  className="h-11 w-full rounded-md border border-white/15 bg-deep-navy pe-4 ps-10 text-sm text-white placeholder:text-slate-500 focus:border-cyan-bright focus:outline-none"
                />
                {query && (
                  <button type="button" onClick={() => setQuery("")} className="absolute inset-e-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white" aria-label="پاک کردن جستجو">
                    <X className="size-4" />
                  </button>
                )}
              </div>
              <div className="flex gap-2 overflow-x-auto">
                <div className="flex shrink-0 items-center gap-2">
                  <SlidersHorizontal className="size-4 text-cyan-bright" />
                  <span className="hidden text-xs text-slate-400 sm:inline">نقش:</span>
                </div>
                {roles.map((item) => (
                  <button key={item} type="button" onClick={() => setRole(item)} className={cn("min-h-10 shrink-0 border px-3 text-xs font-medium transition-colors", role === item ? "border-cyan-bright/50 bg-cyan-bright/10 text-cyan-bright" : "border-white/10 bg-white/5 text-slate-400 hover:text-white")}>
                    {roleLabels[item] ?? item}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-3 flex gap-2 overflow-x-auto border-t border-white/10 pt-3">
              <span className="flex shrink-0 items-center text-xs text-slate-400">لاین:</span>
              {lanes.map((item) => (
                <button key={item} type="button" onClick={() => setLane(item)} className={cn("min-h-9 shrink-0 border px-3 text-xs font-medium transition-colors", lane === item ? "border-draft-amber/50 bg-draft-amber/10 text-draft-amber" : "border-white/10 bg-white/5 text-slate-400 hover:text-white")}>
                  {laneLabels[item] ?? item}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4 mt-8 flex items-center justify-between">
            <div>
              <h2 id="all-heroes" className="text-xl font-bold text-white">همه هیروها</h2>
              <p className="mt-1 text-xs text-slate-400">{filteredHeroes.length.toLocaleString("fa-IR")} نتیجه</p>
            </div>
            {(query || role !== "All" || lane !== "All") && (
              <button type="button" onClick={resetFilters} className="text-xs font-medium text-cyan-bright hover:text-white">
                پاک کردن فیلترها
              </button>
            )}
          </div>

          {filteredHeroes.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 min-[480px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8">
              {filteredHeroes.map((hero) => (
                <Link key={hero.hero_id} href={`/heroes/${hero.hero_name}`} className="group overflow-hidden border border-white/10 bg-deep-navy transition-colors hover:border-cyan-bright/50">
                  <div className="relative aspect-square overflow-hidden bg-[#07111b]">
                    <Image src={hero.img_src} alt={`${hero.hero_name} - هیروی موبایل لجندز`} fill className="object-cover transition-transform duration-300 group-hover:scale-105" sizes="(max-width: 480px) 45vw, (max-width: 768px) 25vw, 150px" />
                    <span className={cn("absolute start-2 top-2 border px-1.5 py-0.5 text-[10px] font-black", tierStyles[hero.tier])}>{hero.tier}</span>
                  </div>
                  <div className="p-3">
                    <p className="truncate text-sm font-bold text-white group-hover:text-cyan-bright">{hero.hero_name}</p>
                    <p className="mt-1 truncate text-[10px] text-slate-400">{hero.role.map((item) => roleLabels[item] ?? item).join("، ")}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="border border-white/10 bg-deep-navy px-6 py-16 text-center">
              <Search className="mx-auto size-8 text-slate-500" />
              <h3 className="mt-4 font-bold text-white">هیرویی با این مشخصات پیدا نشد</h3>
              <p className="mt-2 text-sm text-slate-400">نام یا فیلترها را تغییر بده و دوباره امتحان کن.</p>
              <button type="button" onClick={resetFilters} className="mt-6 min-h-11 border border-cyan-bright/40 bg-cyan-bright/10 px-5 text-sm font-semibold text-cyan-bright">
                نمایش همه هیروها
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
