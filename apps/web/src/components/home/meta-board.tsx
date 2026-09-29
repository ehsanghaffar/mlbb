"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { HomeHeroRateDto } from "@mlbb/api-client/contracts";
import { cn } from "@mlbb/shared/utils";

type Metric = "win" | "pick";

const METRICS = [
  { id: "win", label: "نرخ برد", heading: "هیروهایی با بیشترین برد" },
  {
    id: "pick",
    label: "نرخ انتخاب",
    heading: "هیروهایی با بیشترین انتخاب",
  },
] satisfies { id: Metric; label: string; heading: string }[];

/* Tier is ordinal, so it is encoded as fill density in a single hue rather
   than a six-colour rainbow. S/SS are solid, A an outline, the rest recede. */
const TIER_MARK: Record<string, string> = {
  SS: "border-dc-amber bg-dc-amber text-dc-ink",
  S: "border-dc-amber bg-dc-amber text-dc-ink",
  A: "border-dc-amber/70 text-dc-amber",
  B: "border-dc-line text-dc-sand/80",
  C: "border-dc-line text-dc-muted",
  D: "border-dc-line text-dc-muted/60",
};

const percent = (value: number) =>
  `${value.toLocaleString("fa-IR", { maximumFractionDigits: 1 })}٪`;

const rank = (index: number) => (index + 1).toLocaleString("fa-IR");

export interface HeroMeta {
  tier: string;
  role: string;
}

interface MetaBoardProps {
  byWinRate: HomeHeroRateDto[];
  byPickRate: HomeHeroRateDto[];
  heroMeta: Map<number, HeroMeta>;
  patchLabel: string | null;
  updatedAt: string | null;
}

export function MetaBoard({
  byWinRate,
  byPickRate,
  heroMeta,
  patchLabel,
  updatedAt,
}: MetaBoardProps) {
  const [metric, setMetric] = useState<Metric>("win");
  const active = (METRICS.find((option) => option.id === metric) ??
    METRICS[0]) as (typeof METRICS)[number];

  const readMetric = (hero: HomeHeroRateDto) =>
    metric === "win" ? hero.win_rate : hero.pick_rate;

  const source = metric === "win" ? byWinRate : byPickRate;
  const rows = [...source]
    .sort((a, b) => readMetric(b) - readMetric(a))
    .slice(0, 6);

  const updated = updatedAt
    ? new Date(updatedAt).toLocaleDateString("fa-IR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <section aria-labelledby="meta-board-heading" className="dc-shell">
      <div className="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
        <div className="dc-split">
          <div className="dc-lede">
            <h1
              id="meta-board-heading"
              className="text-[clamp(2.25rem,6.2vw,4.25rem)] font-bold leading-normal tracking-[-0.01em] text-dc-sand"
            >
       قبل از شروع بازی


              <br />
              انتخابت رو قطعی کن
            </h1>
            <p className="dc-prose mt-6">
              نرخ برد و نرخ انتخاب هیروهای همین پچ، به‌روز از داده‌های بازی. قبل
              از اینکه تایمر Draft تمام شود، بدان کدام هیرو را برداری.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/hero-tier" className="dc-btn dc-btn-primary">
                دیدن رده‌بندی کامل
              </Link>
              <Link href="/counter-pick" className="dc-btn">
                کانتر پیک
              </Link>
            </div>

            <p className="mt-8 text-xs text-dc-muted">
              {patchLabel ? `پچ ${patchLabel}` : "پچ جاری"}
              {updated ? ` · به‌روزرسانی ${updated}` : null}
            </p>
          </div>

          <div className="dc-ladder">
            <div className="dc-ladder-head">
              <h2 className="text-sm font-semibold text-dc-sand">
                {active.heading}
              </h2>
              <div
                role="group"
                aria-label="معیار رتبه‌بندی"
                className="flex border border-dc-line"
              >
                {METRICS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setMetric(option.id)}
                    aria-pressed={metric === option.id}
                    className={cn(
                      "min-h-9 px-3 text-xs font-semibold transition-colors",
                      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dc-amber",
                      metric === option.id
                        ? "bg-dc-amber text-dc-ink"
                        : "bg-transparent text-dc-muted hover:text-dc-sand",
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {rows.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-dc-muted">
                آمار این پچ هنوز ثبت نشده است.
              </p>
            ) : (
              <>
                <div className="dc-ladder-columns" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span
                    className={metric === "win" ? "text-dc-sand" : undefined}
                  >
                    نرخ برد
                  </span>
                  <span
                    className={metric === "pick" ? "text-dc-sand" : undefined}
                  >
                    نرخ انتخاب
                  </span>
                  <span>رده</span>
                </div>

                <ol key={metric} aria-live="polite" className="dc-ladder-rows">
                  {rows.map((hero, index) => {
                    const meta = heroMeta.get(hero.id);
                    const tier = meta?.tier;
                    return (
                      <li
                        key={hero.id}
                        className="dc-ladder-row"
                        style={{ "--i": index } as React.CSSProperties}
                      >
                        <Link
                          href={`/heroes/${hero.hero_name}`}
                          className="dc-ladder-link"
                        >
                          <span className="dc-rank tabular-nums">
                            {rank(index)}
                          </span>

                          <span className="relative size-11 overflow-hidden border border-dc-line bg-dc-raised">
                            <Image
                              src={hero.img_src}
                              alt=""
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          </span>

                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-dc-sand">
                              {hero.hero_name}
                            </span>
                            {meta?.role ? (
                              <span className="mt-0.5 block truncate text-xs text-dc-muted">
                                {meta.role}
                              </span>
                            ) : null}
                          </span>

                          <span
                            className={cn(
                              "text-end text-sm tabular-nums",
                              metric === "win"
                                ? "font-semibold text-dc-sand"
                                : "text-dc-muted",
                            )}
                          >
                            <span className="sr-only">نرخ برد: </span>
                            {percent(hero.win_rate)}
                          </span>

                          <span
                            className={cn(
                              "text-end text-sm tabular-nums",
                              metric === "pick"
                                ? "font-semibold text-dc-sand"
                                : "text-dc-muted",
                            )}
                          >
                            <span className="sr-only">نرخ انتخاب: </span>
                            {percent(hero.pick_rate)}
                          </span>

                          <span
                            className={cn(
                              "grid size-8 place-items-center border text-[11px] font-bold",
                              tier
                                ? (TIER_MARK[tier] ?? TIER_MARK.C)
                                : "border-dc-line text-dc-muted/50",
                            )}
                          >
                            <span className="sr-only">رده: </span>
                            {tier ?? "نامشخص"}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
