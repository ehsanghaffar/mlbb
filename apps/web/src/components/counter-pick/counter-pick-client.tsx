"use client";

import Image from "next/image";
import Link from "next/link";
import { Search, Swords, ArrowLeft, ShieldAlert } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import type {
  CounterPickHero,
  SingleHeroCounter,
} from "@mlbb/shared/types/mlbb-data";
import { cn } from "@mlbb/shared/utils";
import { useIsMobile } from "@mlbb/shared/hooks/use-mobile";

const tierStyles: Record<string, string> = {
  SS: "border-draft-amber/50 bg-draft-amber text-rich-black",
  S: "border-draft-amber/40 bg-draft-amber/15 text-draft-amber",
  A: "border-cyan-bright/40 bg-cyan-bright/15 text-cyan-bright",
  B: "border-blue-glow/40 bg-blue-glow/15 text-blue-200",
  C: "border-white/20 bg-white/10 text-white/70",
  D: "border-threat-coral/40 bg-threat-coral/15 text-threat-coral",
};

type CounterPickClientProps = {
  heroes: CounterPickHero[];
  errorMessage?: string | null;
};

function HeroImage({
  hero,
  size = "size-12",
}: {
  hero:
    | Pick<CounterPickHero, "hero_name" | "img_src">
    | Pick<SingleHeroCounter, "hero_name" | "img_src">;
  size?: string;
}) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-md border border-white/15 bg-rich-black",
        size,
      )}
    >
      <Image
        src={hero.img_src || "/placeholder.svg"}
        alt={hero.hero_name}
        fill
        className="object-cover"
        sizes="64px"
      />
    </div>
  );
}

function CounterCard({ hero }: { hero: SingleHeroCounter }) {
  return (
    <Link
      href={`/heroes/${hero.hero_name}`}
      className="group flex items-center gap-3 border border-white/10 bg-white/3 p-3 transition-colors hover:border-cyan-bright/45 hover:bg-cyan-bright/6"
    >
      <HeroImage hero={hero} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-white group-hover:text-cyan-bright">
          {hero.hero_name}
        </span>
        <span className="mt-1 block truncate text-xs text-slate-400">
          {hero.role.join("، ") || "نقش نامشخص"}
        </span>
      </span>
      <span
        className={cn(
          "border px-1.5 py-0.5 text-[10px] font-black",
          tierStyles[hero.tier] ?? tierStyles.C,
        )}
      >
        {hero.tier}
      </span>
      <ArrowLeft className="size-4 shrink-0 text-slate-500 transition-transform group-hover:-translate-x-1 group-hover:text-cyan-bright" />
    </Link>
  );
}

export function CounterPickClient({
  heroes,
  errorMessage,
}: CounterPickClientProps) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const isMobile = useIsMobile()
  const counterRef = useRef<HTMLDivElement | null>(null);

  const filteredHeroes = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return heroes.filter((hero) =>
      hero.hero_name.toLowerCase().includes(normalizedQuery),
    );
  }, [heroes, query]);

  const selectedHero = heroes.find((hero) => hero.id === selectedId) ?? null;
  const counters = selectedHero?.counters ?? [];

  return (
    <main className="min-h-screen bg-background">
      <section className="border-b border-white/10 bg-deep-navy">
        <div className="mx-auto max-w-350 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 border-s-2 border-threat-coral ps-3 text-sm font-semibold text-threat-coral">
              <Swords className="size-4" />
              <span>ابزار انتخاب کانتر</span>
            </div>
            <h1 className="text-3xl font-black leading-tight text-white sm:text-5xl">
              مقابل هر هیرو،
              <br />
              <span className="text-cyan-bright">انتخاب بهتری داری.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              هیروی حریف را انتخاب کن تا کانترهای ثبت‌شده برای همان matchup را
              ببینی.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-350 gap-6 px-4 py-6 pb-28 sm:px-6 sm:py-8 lg:grid-cols-[minmax(17rem,22rem)_1fr] lg:px-8">
        {errorMessage && (
          <div className="lg:col-span-2 border border-draft-amber/30 bg-draft-amber/10 px-4 py-3 text-sm text-draft-amber">
            {errorMessage}
          </div>
        )}

        <section
          aria-labelledby="choose-hero"
          className="self-start border border-white/10 bg-deep-navy p-4 lg:sticky lg:top-20"
        >
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 id="choose-hero" className="text-lg font-bold text-white">
                هیروی حریف
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {heroes.length.toLocaleString("fa-IR")} هیرو برای انتخاب
              </p>
            </div>
            <Search className="size-4 text-cyan-bright" />
          </div>
          <label htmlFor="counter-hero-search" className="sr-only">
            جستجوی هیرو
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute inset-s-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <input
              id="counter-hero-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="نام هیرو را جستجو کن..."
              className="h-11 w-full border border-white/15 bg-rich-black pe-3 ps-10 text-sm text-white placeholder:text-slate-500 focus:border-cyan-bright focus:outline-none"
            />
          </div>
          <div className="mt-4 grid max-h-112 grid-cols-3 gap-2 overflow-y-auto pe-1 sm:grid-cols-3 lg:grid-cols-3">
            {filteredHeroes.map((hero) => (
              <button
                key={hero.id}
                type="button"
                onClick={() => {
                  setSelectedId(hero.id);
                  counterRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }}
                aria-pressed={selectedId === hero.id}
                className={cn(
                  "flex min-w-0 items-center gap-2 border p-2 text-start transition-colors",
                  selectedId === hero.id
                    ? "border-cyan-bright/60 bg-cyan-bright/10"
                    : "border-white/10 bg-white/3 hover:border-white/25 hover:bg-white/[0.07]",
                )}
              >
                <HeroImage hero={hero} size="size-9" />
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block truncate text-xs font-bold",
                      selectedId === hero.id
                        ? "text-cyan-bright"
                        : "text-white",
                    )}
                  >
                    {hero.hero_name}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-slate-500">
                    Tier {hero.tier}
                  </span>
                </span>
              </button>
            ))}
          </div>
          {filteredHeroes.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-400">
              هیرویی پیدا نشد.
            </p>
          )}
        </section>

        <section
          ref={isMobile ? counterRef : null}
          aria-live="polite"
          aria-labelledby="counter-results"
        >
          {selectedHero ? (
            <>
              <div className="border border-cyan-bright/20 bg-cyan-bright/4 p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <HeroImage hero={selectedHero} size="size-16" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-400">
                      کانترهای مناسب برای
                    </p>
                    <h2
                      id="counter-results"
                      className="mt-1 truncate text-xl font-black text-white sm:text-2xl"
                    >
                      {selectedHero.hero_name}
                    </h2>
                  </div>
                  <span
                    className={cn(
                      "hidden border px-2 py-1 text-xs font-black sm:inline-flex",
                      tierStyles[selectedHero.tier] ?? tierStyles.C,
                    )}
                  >
                    Tier {selectedHero.tier}
                  </span>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-white">
                    هیروهای کانتر
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    بر اساس امتیاز matchup مرتب شده‌اند.
                  </p>
                </div>
                <span className="border border-threat-coral/30 bg-threat-coral/10 px-2 py-1 text-xs font-bold text-threat-coral">
                  {counters.length.toLocaleString("fa-IR")} انتخاب
                </span>
              </div>
              {counters.length > 0 ? (
                <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {counters.map((hero) => (
                    <CounterCard key={hero.id} hero={hero} />
                  ))}
                </div>
              ) : (
                <div className="mt-4 border border-white/10 bg-deep-navy px-5 py-12 text-center">
                  <ShieldAlert className="mx-auto size-8 text-slate-500" />
                  <p className="mt-3 text-sm font-semibold text-white">
                    برای این هیرو کانتری ثبت نشده است.
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    هیروی دیگری را برای بررسی انتخاب کن.
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="flex min-h-80 flex-col items-center justify-center border border-dashed border-white/15 bg-deep-navy px-6 text-center">
              <div className="flex size-14 items-center justify-center border border-cyan-bright/20 bg-cyan-bright/10">
                <Swords className="size-7 text-cyan-bright" />
              </div>
              <h2
                id="counter-results"
                className="mt-5 text-lg font-bold text-white"
              >
                یک هیرو انتخاب کن
              </h2>
              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                از فهرست بالا هیروی حریف را انتخاب کن تا بهترین پاسخ‌ها را
                ببینی.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
