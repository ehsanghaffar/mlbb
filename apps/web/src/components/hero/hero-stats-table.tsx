"use client";

import type React from "react";

import { useEffect, useState } from "react";
import {
  SingleHeroCounter,
  SingleHeroData,
} from "@mlbb/shared/types/mlbb-data";
import { translateBatch } from "@mlbb/shared/translate";
import SkillCard from "./hero-skill-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@mlbb/ui/components/tabs";
import { cn } from "@mlbb/shared/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@mlbb/ui/components/avatar";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@mlbb/ui/components/card";
import { Item, ItemActions, ItemContent, ItemDescription, ItemFooter, ItemMedia, ItemTitle } from "@mlbb/ui/components/item";
import { Progress } from "@mlbb/ui/components/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@mlbb/ui/components/select";
import { Swords, Users } from "lucide-react";
import { Button } from "@mlbb/ui/components/button";

interface HeroMatchupsProps {
  hero: SingleHeroData;
}

function getLatestStatistic(hero: SingleHeroData) {
  return (
    [...hero.statistics].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )[0] ?? null
  );
}

function toStatEntries(
  value: unknown,
): Array<{ label: string; value: string }> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return [];
  }

  const entries = Object.entries(value as Record<string, unknown>)
    .slice(0, 8)
    .map(([key, entryValue]) => ({
      label: key
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (char) => char.toUpperCase())
        .trim(),
      value:
        typeof entryValue === "number"
          ? entryValue.toLocaleString("fa-IR")
          : typeof entryValue === "string"
            ? entryValue
            : String(entryValue ?? "—"),
    }));

  return entries;
}

const MAIN_EMBLEM_NAMES: Record<number, string> = {
  1: "Common",
  2: "Tank",
  3: "Assassin",
  4: "Mage",
  5: "Fighter",
  6: "Support",
  7: "Marksman",
};

const ABILITY_EMBLEM_NAMES: Record<number, string> = {
  1: "Thrill",
  2: "Swift",
  3: "Vitality",
  4: "Rupture",
  5: "Inspire",
  6: "Firmness",
  7: "Agility",
  8: "Fatal",
  9: "Wilderness Blessing",
  10: "Ranger",
  11: "Sage",
  12: "Berserker",
  13: "Courage",
  14: "Timing",
  15: "Aegis",
  16: "Precision",
  17: "Tenacity",
  18: "Reckless",
  19: "Nimble",
  20: "Fury",
};

function resolveBuildCatalog(build: {
  battleSpell?: string | null;
  emblem?: unknown;
}) {
  const spell = build.battleSpell || "نامشخص";

  if (typeof build.emblem === "string") {
    return { spell, emblem: build.emblem || "نامشخص" };
  }

  if (build.emblem && typeof build.emblem === "object") {
    const emblemData = build.emblem as Record<string, unknown>;
    const mainId = Number(
      emblemData.main_emblem_id ?? emblemData.mainEmblemId ?? 0,
    );
    const abilityIds = Array.isArray(emblemData.ability_emblem_ids)
      ? emblemData.ability_emblem_ids
      : Array.isArray(emblemData.abilityEmblemIds)
        ? emblemData.abilityEmblemIds
        : [];

    const mainName = mainId
      ? (MAIN_EMBLEM_NAMES[mainId] ?? `Emblem ${mainId}`)
      : "نامشخص";
    const abilityNames = abilityIds
      .slice(0, 3)
      .map((id) => Number(id))
      .filter((id) => Number.isFinite(id))
      .map((id) => ABILITY_EMBLEM_NAMES[id] ?? `Ability ${id}`)
      .join(" / ");

    return {
      spell,
      emblem: abilityNames ? `${mainName} • ${abilityNames}` : mainName,
    };
  }

  return { spell, emblem: "نامشخص" };
}

function TranslatedBadge({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const [translatedValue, setTranslatedValue] = useState(value);

  useEffect(() => {
    if (!value) return;
    translateBatch([value])
      .then((map) => setTranslatedValue(map[value] ?? value))
      .catch(() => setTranslatedValue(value));
  }, [value]);

  return <span className={className}>{translatedValue}</span>;
}

export function HeroMatchups({ hero }: HeroMatchupsProps) {
  const [counterSort, setCounterSort] = useState("score");
  const [weakSort, setWeakSort] = useState("score");
  const [synergySort, setSynergySort] = useState("score");
  const [showAllCounters, setShowAllCounters] = useState(false);
  const [showAllWeak, setShowAllWeak] = useState(false);
  const [showAllSynergies, setShowAllSynergies] = useState(false);

  return (
    <Tabs defaultValue="مقابله" dir="rtl">
      <TabsList className="sticky top-18 z-20 h-12 w-full gap-1 border border-white/10 bg-deep-navy p-1 sm:static sm:gap-2">
        <TabsTrigger
          value="مقابله"
          className="rounded-md px-2 py-2.5 text-xs font-medium text-white/70 transition-colors data-[state=active]:border data-[state=active]:border-cyan-500/30 data-[state=active]:bg-cyan-500/10 data-[state=active]:text-cyan-300 hover:bg-white/5 sm:px-4 sm:text-sm"
        >
          <Swords className="me-2 size-4" />
          مقابله
        </TabsTrigger>
        <TabsTrigger
          value="جزئیات"
          className="rounded-md px-2 py-2.5 text-xs font-medium text-white/70 transition-colors data-[state=active]:border data-[state=active]:border-purple-500/30 data-[state=active]:bg-purple-500/10 data-[state=active]:text-purple-300 hover:bg-white/5 sm:px-4 sm:text-sm"
        >
          جزئیات
        </TabsTrigger>
        <TabsTrigger
          value="ساختار"
          className="rounded-md px-2 py-2.5 text-xs font-medium text-white/70 transition-colors data-[state=active]:border data-[state=active]:border-draft-amber/30 data-[state=active]:bg-draft-amber/10 data-[state=active]:text-draft-amber hover:bg-white/5 sm:px-4 sm:text-sm"
        >
          ساختار
        </TabsTrigger>
      </TabsList>
      <TabsContent value="مقابله" className="mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Counters Column */}
          <MatchupColumn
            title="کانترها"
            icon={<Swords className="size-4" />}
            heroes={hero.counters}
            type="counter"
            sortValue={counterSort}
            onSortChange={setCounterSort}
            showAll={showAllCounters}
            onToggleShowAll={() => setShowAllCounters(!showAllCounters)}
            hasMore={hero.counters.length > 3}
          />

          {/* Weak Against Column */}
          <MatchupColumn
            title="ضعیف در برابر"
            icon={<Swords className="size-4 rotate-180" />}
            heroes={hero.weakAgainst}
            type="weak"
            sortValue={weakSort}
            onSortChange={setWeakSort}
            showAll={showAllWeak}
            onToggleShowAll={() => setShowAllWeak(!showAllWeak)}
            hasMore={hero.weakAgainst.length > 3}
          />

          {/* Synergies Column */}
          <MatchupColumn
            title="بهترین هم‌افزایی‌ها"
            icon={<Users className="size-4" />}
            heroes={hero.synergies}
            type="synergy"
            sortValue={synergySort}
            onSortChange={setSynergySort}
            showAll={showAllSynergies}
            onToggleShowAll={() => setShowAllSynergies(!showAllSynergies)}
            hasMore={hero.synergies.length > 3}
          />
        </div>
      </TabsContent>
      <TabsContent value="جزئیات" className="mt-6">
        <div className="space-y-8" dir="rtl">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-1 w-8 bg-linear-to-r from-cyan-400 to-purple-400 rounded-full" />
              <h3 className="text-xl font-bold text-white tracking-wide">
                وضعیت فعلی
              </h3>
              <div className="flex-1 h-px bg-linear-to-r from-white/20 to-transparent" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-3">
              {[
                { label: "رده", value: hero.tier, tone: "amber" },
                {
                  label: "امتیاز",
                  value: hero.score.toLocaleString("fa-IR"),
                  tone: "cyan",
                },
                {
                  label: "پیشرفت",
                  value:
                    hero.previous_tier && hero.previous_tier !== hero.tier
                      ? `${hero.previous_tier} → ${hero.tier}`
                      : "بدون تغییر",
                  tone: "purple",
                },
                {
                  label: "برد",
                  value: `${getLatestStatistic(hero)?.win_rate ?? "—"}%`,
                  tone: "green",
                },
                {
                  label: "انتخاب",
                  value: `${getLatestStatistic(hero)?.pick_rate ?? "—"}%`,
                  tone: "blue",
                },
                {
                  label: "بن",
                  value: `${getLatestStatistic(hero)?.ban_rate ?? "—"}%`,
                  tone: "red",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4"
                >
                  <p className="text-[11px] text-white/50">{item.label}</p>
                  <p className="mt-2 text-lg font-black text-white">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/*<div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-1 w-8 bg-linear-to-r from-amber-400 to-red-400 rounded-full" />
              <h3 className="text-xl font-bold text-white tracking-wide">
                بیلد پیشنهادی
              </h3>
              <div className="flex-1 h-px bg-linear-to-r from-white/20 to-transparent" />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {hero.guides.length > 0 ? (
                hero.guides.slice(0, 4).map((guide) => (
                  <div
                    key={guide.id}
                    className="rounded-2xl border border-white/10 bg-deep-navy p-4"
                  >
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-white">
                          {guide.title}
                        </p>
                        {guide.description && (
                          <p className="mt-1 text-xs text-white/60">
                            {guide.description}
                          </p>
                        )}
                      </div>
                      <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2 py-1 text-[10px] font-bold text-cyan-300">
                        {guide.builds.length} بیلد
                      </span>
                    </div>

                    <div className="space-y-2">
                      {guide.builds.map((build) => {
                        const catalog = resolveBuildCatalog(build);

                        return (
                          <div
                            key={build.id}
                            className="rounded-xl border border-white/10 bg-white/5 p-3"
                          >
                            <p className="text-sm font-medium text-white">
                              {build.title}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-white/70">
                              <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1">
                                {" "}
                                اسپِل: <TranslatedBadge value={catalog.spell} />
                              </span>
                              <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1">
                                امبلم:{" "}
                                <TranslatedBadge value={catalog.emblem} />
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-5 text-sm text-white/60">
                  برای این هیرو هنوز بیلد رسمی منظم نشده است. داده‌های آیتم و
                  مسیر build در نسخه فعلی هنوز کامل نیستند.
                </div>
              )}
            </div>
          </div>*/}

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-1 w-8 bg-linear-to-r from-purple-400 to-cyan-400 rounded-full" />
              <h3 className="text-xl font-bold text-white tracking-wide">
                مهارت‌های هیرو
              </h3>
              <div className="flex-1 h-px bg-linear-to-r from-white/20 to-transparent" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 auto-rows-max">
              {hero.skills.map((skill, index) => (
                <div
                  key={skill.skill_key}
                  className="animate-fade-in"
                  style={{
                    animationDelay: `${index * 50}ms`,
                    animation: `fadeInUp 0.5s ease-out ${index * 50}ms both`,
                  }}
                >
                  <SkillCard skill={skill} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <style jsx>{`
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}</style>
      </TabsContent>
      <TabsContent value="ساختار" className="mt-6">
        <div
          className="grid grid-cols-1 xl:grid-cols-[1.3fr_0.7fr] gap-6"
          dir="rtl"
        >
          <div className="space-y-6">
            <Card className="border border-white/10 bg-deep-navy p-5">
              <h3 className="mb-4 text-xl font-bold text-white">
                چک‌لیست وضعیت متا
              </h3>
              <div className="space-y-3 text-sm text-white/75">
                <p>
                  <span className="font-bold text-cyan-300">نقش:</span>{" "}
                  <TranslatedBadge value={hero.role?.toString() || "نامشخص"} />
                </p>
                <p>
                  <span className="font-bold text-amber-300">لاین:</span>{" "}
                  <TranslatedBadge value={hero.lane?.toString() || "نامشخص"} />
                </p>
                <p>
                  <span className="font-bold text-purple-300">ویژگی:</span>{" "}
                  <TranslatedBadge value={hero.speciality?.toString() || "نامشخص"} />
                </p>
                {hero.insight ? (
                  <p>
                    <span className="font-bold text-white">یادداشت:</span>{" "}
                    {String(hero.insight)}
                  </p>
                ) : null}
              </div>
            </Card>

            <Card className="border border-white/10 bg-deep-navy p-5">
              <h3 className="mb-4 text-xl font-bold text-white">آمار پایه</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {toStatEntries(hero.baseStats).length > 0 ? (
                  toStatEntries(hero.baseStats).map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-white/10 bg-white/5 p-3"
                    >
                      <p className="text-[11px] text-white/50">{stat.label}</p>
                      <p className="mt-1 text-base font-bold text-white">
                        {stat.value}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full rounded-xl border border-dashed border-white/10 bg-white/5 p-4 text-sm text-white/60">
                    آمار پایه برای این هیرو هنوز در دیتابیس کامل نشده است.
                  </div>
                )}
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border border-white/10 bg-deep-navy p-5">
              <h3 className="mb-4 text-xl font-bold text-white">روند اخیر</h3>
              <div className="space-y-3 text-sm text-white/70">
                <p>
                  رده فعلی:{" "}
                  <span className="font-bold text-white">{hero.tier}</span>
                </p>
                <p>
                  آخرین بروزرسانی:{" "}
                  <span className="font-bold text-white">
                    {hero.statisticsUpdatedAt
                      ? new Date(hero.statisticsUpdatedAt).toLocaleDateString(
                          "fa-IR",
                        )
                      : "نامشخص"}
                  </span>
                </p>
                {hero.lore ? (
                  <TranslatedBadge value={hero.lore} />
                ) : null}
              </div>
            </Card>

            <Card className="border border-white/10 bg-deep-navy p-5">
              <h3 className="mb-4 text-xl font-bold text-white">نکات پچ</h3>
              <div className="space-y-2 text-sm text-white/70">
                <p>
                  استاندارد داده‌ها از snapshot فعلی گرفته می‌شود و تغییرات پچ
                  فقط در صورت ثبت رسمی و تاییدشده در دیتابیس نمایش داده می‌شوند.
                </p>
                <p className="rounded-xl border border-white/10 bg-white/5 p-3 text-white/60">
                  مسیر آیتم‌ها و ساختار کامل بیلدها هنوز به‌صورت رسمی ثبت
                  نشده‌اند؛ از حدس‌زدن در این بخش خودداری شده است.
                </p>
              </div>
            </Card>
          </div>
        </div>
      </TabsContent>
    </Tabs>
  );
}

interface MatchupColumnProps {
  title: string;
  icon: React.ReactNode;
  heroes: SingleHeroCounter[];
  type: "counter" | "weak" | "synergy";
  sortValue: string;
  onSortChange: (value: string) => void;
  showAll: boolean;
  onToggleShowAll: () => void;
  hasMore: boolean;
}

function MatchupColumn({
  title,
  icon,
  heroes,
  type,
  sortValue,
  onSortChange,
  showAll,
  onToggleShowAll,
  hasMore,
}: MatchupColumnProps) {
  const getTypeColors = () => {
    switch (type) {
      case "counter":
        return {
          iconBg: "bg-green-500/20",
          iconColor: "text-green-400",
          progressBg: "bg-green-500/20",
          progressBar: "bg-green-500",
          tierBg: (tier: string) =>
            tier === "SS"
              ? "bg-purple-500"
              : tier === "S"
                ? "bg-red-500"
                : tier === "B"
                  ? "bg-blue-500"
                  : tier === "A"
                    ? "bg-orange-500"
                    : tier === "C"
                      ? "bg-green-500"
                      : "bg-slate-500",
        };
      case "weak":
        return {
          iconBg: "bg-red-500/20",
          iconColor: "text-red-400",
          progressBg: "bg-red-500/20",
          progressBar: "bg-red-500",
          tierBg: (tier: string) =>
            tier === "SS"
              ? "bg-purple-500"
              : tier === "S"
                ? "bg-red-500"
                : tier === "B"
                  ? "bg-blue-500"
                  : tier === "A"
                    ? "bg-orange-500"
                    : tier === "C"
                      ? "bg-green-500"
                      : "bg-slate-500",
        };
      case "synergy":
        return {
          iconBg: "bg-purple-500/20",
          iconColor: "text-purple-400",
          progressBg: "bg-purple-500/20",
          progressBar: "bg-purple-500",
          tierBg: (tier: string) =>
            tier === "SS"
              ? "bg-purple-500"
              : tier === "S"
                ? "bg-red-500"
                : tier === "B"
                  ? "bg-blue-500"
                  : tier === "A"
                    ? "bg-orange-500"
                    : tier === "C"
                      ? "bg-green-500"
                      : "bg-slate-500",
        };
    }
  };

  const colors = getTypeColors();

  // Tier order for sorting (SS is highest)
  const tierOrder: Record<string, number> = {
    SS: 6,
    S: 5,
    A: 4,
    B: 3,
    C: 2,
    D: 1,
  };

  // Sort heroes based on selected sort value
  const sortedHeroes = [...heroes].sort((a, b) => {
    switch (sortValue) {
      case "score":
        return (b.weighted_score ?? 0) - (a.weighted_score ?? 0);
      case "name":
        return a.hero_name.localeCompare(b.hero_name);
      case "tier":
        return (
          (tierOrder[b.tier as string] ?? 0) -
          (tierOrder[a.tier as string] ?? 0)
        );
      default:
        return 0;
    }
  });

  // Show only first 3 heroes unless showAll is true
  const displayedHeroes = showAll ? sortedHeroes : sortedHeroes.slice(0, 3);

  return (
    <Card className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-0 backdrop-blur-sm transition-all duration-300 hover:border-white/20">
      {/* Background glow */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100",
          type === "counter"
            ? "bg-emerald-500/5"
            : type === "weak"
              ? "bg-red-500/5"
              : "bg-purple-500/5",
        )}
      />

      {/* Header */}
      <CardHeader className="relative border-b border-white/10 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl",
                colors.iconBg,
              )}
            >
              <div className={colors.iconColor}>{icon}</div>
            </div>
            <CardTitle className="text-base font-bold text-white">
              {title}
            </CardTitle>
          </div>
          <Select dir="rtl" value={sortValue} onValueChange={onSortChange}>
            <SelectTrigger className="h-9 w-36 rounded-lg border-white/10 bg-white/5 text-xs backdrop-blur-sm hover:bg-white/10">
              <SelectValue placeholder="بر اساس امتیاز" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-white/10 bg-slate-900/95 backdrop-blur-xl">
              <SelectItem
                value="score"
                className="rounded-lg text-white/80 hover:bg-white/10 focus:bg-white/10"
              >
                بر اساس امتیاز
              </SelectItem>
              <SelectItem
                value="name"
                className="rounded-lg text-white/80 hover:bg-white/10 focus:bg-white/10"
              >
                بر اساس نام
              </SelectItem>
              <SelectItem
                value="tier"
                className="rounded-lg text-white/80 hover:bg-white/10 focus:bg-white/10"
              >
                بر اساس سطح
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      {/* Hero List */}
      <CardContent className="relative space-y-2 p-3">
        {displayedHeroes.map((hero) => (
          <Item
            size="sm"
            key={hero.id}
            variant="outline"
            className="rounded-xl border border-white/10 bg-white/5 transition-all duration-300 hover:border-white/20 hover:bg-white/10"
          >
            <ItemMedia>
              <Avatar className="size-12">
                <AvatarImage
                  src={hero.img_src || "/placeholder.svg"}
                  alt={`${hero.hero_name} avatar`}
                  className="rounded-lg object-cover border border-white/10"
                />
                <AvatarFallback className="rounded-lg bg-white/10 text-white">
                  {hero.hero_name.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </ItemMedia>
            <ItemContent>
              <ItemTitle className="text-white">{hero.hero_name}</ItemTitle>
              <ItemDescription className="text-white/60">
                امتیاز: {hero.weighted_score}
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <div
                className={cn(
                  "rounded-md px-2 py-1 text-xs font-bold text-white shadow-sm",
                  colors.tierBg(hero.tier as string),
                )}
              >
                {hero.tier}
              </div>
            </ItemActions>
            <ItemFooter>
              <Progress
                value={(hero.weighted_score! / 10) * 100}
                className="h-1.5"
              />
            </ItemFooter>
          </Item>
        ))}
      </CardContent>

      {/* Show All Button */}
      {hasMore && (
        <CardFooter className="border-t border-white/10 p-3">
          <Button
            variant="outline"
            className="w-full rounded-xl border-white/10 bg-white/5 text-white/80 transition-all hover:border-cyan-500/30 hover:bg-cyan-500/10 hover:text-cyan-400"
            onClick={onToggleShowAll}
          >
            {showAll ? "نمایش کمتر" : "نمایش همه"}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
