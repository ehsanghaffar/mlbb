"use client";
import { ArrowLeft, Star, Swords, MapPin, Sparkles, ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Button } from "@mlbb/ui/button";
import { SingleHeroData } from "@mlbb/shared/types/mlbb-data";
import { translateBatch } from "@mlbb/shared/translate";

interface PatchHeaderChange {
  summary: string;
  change_type?: string | null;
  excerpt?: string | null;
  patch_release?: {
    label?: string | null;
  } | null;
}

interface HeroHeaderProps {
  hero: SingleHeroData;
  patchChanges?: PatchHeaderChange[] | null;
  releaseLabel?: string | null;
}

const tierConfig: Record<string, { bg: string; glow: string; border: string }> = {
  SS: {
    bg: "bg-draft-amber",
    glow: "shadow-draft-amber/20",
    border: "border-draft-amber/50",
  },
  S: { bg: "bg-draft-amber", glow: "shadow-draft-amber/20", border: "border-draft-amber/50" },
  A: { bg: "bg-cyan-primary", glow: "shadow-cyan-primary/20", border: "border-cyan-primary/50" },
  B: { bg: "bg-blue-glow", glow: "shadow-blue-glow/20", border: "border-blue-glow/50" },
  C: { bg: "bg-slate-500", glow: "shadow-slate-500/20", border: "border-slate-500/50" },
  D: { bg: "bg-threat-coral", glow: "shadow-threat-coral/20", border: "border-threat-coral/50" },
};

function toDisplayValues(values: string[] | string | undefined | null): string[] {
  if (!values) return [];
  if (Array.isArray(values)) return values.filter(Boolean);
  return [values].filter(Boolean);
}

export function HeroHeader({ hero, patchChanges, releaseLabel }: HeroHeaderProps) {
  const shouldReduceMotion = useReducedMotion();
  const tier = tierConfig[hero.tier] || tierConfig.D;
  const safePatchChanges = patchChanges ?? [];
  const primaryPatch = safePatchChanges[0];
  const [translatedMeta, setTranslatedMeta] = useState({ role: "", lane: "", speciality: "" });
  const [translatedPatchSummary, setTranslatedPatchSummary] = useState(primaryPatch?.summary || "داده‌ای برای تغییرات پچ ثبت نشده است");

  useEffect(() => {
    const texts = [
      ...toDisplayValues(hero.role),
      ...toDisplayValues(hero.lane),
      ...toDisplayValues(hero.speciality),
      ...(primaryPatch?.summary ? [primaryPatch.summary] : []),
    ];

    if (!texts.length) return;

    translateBatch(texts)
      .then((translationMap) => {
        const translatedRole = toDisplayValues(hero.role)
          .map((value) => translationMap[value] ?? value)
          .join(" / ");
        const translatedLane = toDisplayValues(hero.lane)
          .map((value) => translationMap[value] ?? value)
          .join(" / ");
        const translatedSpeciality = toDisplayValues(hero.speciality)
          .map((value) => translationMap[value] ?? value)
          .join(" / ");

        setTranslatedMeta({
          role: translatedRole || hero.role?.toString() || "نامشخص",
          lane: translatedLane || hero.lane?.toString() || "نامشخص",
          speciality: translatedSpeciality || hero.speciality?.toString() || "نامشخص",
        });

        if (primaryPatch?.summary) {
          setTranslatedPatchSummary(translationMap[primaryPatch.summary] ?? primaryPatch.summary);
        }
      })
      .catch(() => {
        setTranslatedMeta({
          role: hero.role?.toString() || "نامشخص",
          lane: hero.lane?.toString() || "نامشخص",
          speciality: hero.speciality?.toString() || "نامشخص",
        });
        setTranslatedPatchSummary(primaryPatch?.summary || "داده‌ای برای تغییرات پچ ثبت نشده است");
      });
  }, [hero.role, hero.lane, hero.speciality, primaryPatch?.summary]);

  const patchSummary = translatedPatchSummary;
  const patchType = primaryPatch?.change_type ? primaryPatch.change_type.toLowerCase() : "update";
  const patchLabel = releaseLabel || primaryPatch?.patch_release?.label || "Session 42";

  return (
    <div className="relative overflow-hidden border border-white/10 bg-deep-navy">
      {/* Background Effects - smaller on mobile for performance */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-s-0 top-0 h-px w-2/5 bg-cyan-bright/60" />
        <div className="absolute inset-e-0 bottom-0 h-px w-1/4 bg-draft-amber/60" />
      </div>

      {/* Mobile Back Button - Fixed at top for easy thumb access */}
      <div className="relative flex items-center justify-between border-b border-white/5 p-3 sm:hidden">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="h-11 min-w-11 gap-2 rounded-md border border-white/10 bg-white/5 px-3 text-white transition-colors duration-200 active:scale-95"
        >
          <Link href="/hero-tier">
            <ArrowLeft className="size-5 rtl:rotate-180" />
            <span className="text-sm font-medium">بازگشت</span>
          </Link>
        </Button>

        {/* Tier Badge on Mobile Header */}
        <div
          className={`rounded-md ${tier?.bg} px-3 py-1.5 font-black text-rich-black shadow-lg ${tier?.glow}`}
        >
          {hero.tier}
        </div>
      </div>

      <div className="relative p-4 sm:p-6 md:p-8">
        {/* Mobile Layout: Centered hero profile */}
        <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-start gap-4 sm:gap-6 md:gap-8">
          {/* Hero Image Section */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="relative shrink-0">
              {/* Glow Effect */}
              <div
                className={`absolute inset-0 rounded-md ${tier?.bg} opacity-20 blur-xl sm:blur-2xl`}
              />

              {/* Image Container - larger touch target */}
              <div
                className={`relative overflow-hidden rounded-md border-2 ${tier?.border} bg-black/30`}
              >
                <Image
                  src={hero.img_src || "/placeholder.svg"}
                  alt={`${hero.hero_name} - ${hero.role} hero character in Mobile Legends`}
                  width={176}
                  height={176}
                  className="h-28 w-28 sm:h-36 sm:w-36 md:h-44 md:w-44 object-cover"
                  priority
                  sizes="(max-width: 640px) 7rem, (max-width: 768px) 9rem, 11rem"
                />

                {/* Tier Badge - Hidden on mobile (shown in header instead) */}
                <div
                  className={`absolute top-2 inset-s-2 hidden rounded-md ${tier?.bg} px-3 py-1.5 font-black text-rich-black shadow-lg sm:block ${tier?.glow}`}
                >
                  {hero.tier}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Hero Info Section */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="flex-1 flex flex-col space-y-4 sm:space-y-5">
              {/* Header with name and back button */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-3 sm:gap-4">
                <div className="space-y-2 sm:space-y-3">
                  {/* Hero Name - Responsive sizing */}
                  <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white leading-tight">
                    {hero.hero_name}
                  </h1>

                  {/* Score Badge - Touch-friendly size */}
                  <div className="inline-flex items-center gap-2 border border-draft-amber/30 bg-draft-amber/10 px-3 py-2 sm:px-4 sm:py-2 pointer-coarse:px-4 pointer-coarse:py-2.5">
                    <Star className="h-4 w-4 fill-draft-amber text-draft-amber sm:h-5 sm:w-5" />
                    <span className="text-base font-bold text-draft-amber sm:text-lg">
                      {Math.floor(hero.score).toLocaleString('fa-IR')}
                    </span>
                    <span className="text-xs sm:text-sm text-amber-400/70">امتیاز</span>
                  </div>
                </div>

                {/* Desktop Back Button - Min 44px touch target */}
                <Button
                  asChild
                  className="hidden sm:flex text-white h-11 min-h-11 gap-2 rounded-xl border border-white/10 bg-white/5 px-4 transition-all duration-300 hover:border-white/20 hover:bg-white/10 active:scale-95"
                >
                  <Link href="/hero-tier">
                    <span className="text-sm font-medium">لیست هیروها</span>
                    <ArrowRight className="size-4 rtl:rotate-180" />
                  </Link>
                </Button>
              </div>

              {/* Patch health / metadata badge */}
              {safePatchChanges.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] text-cyan-300">
                    {patchLabel}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] text-amber-300">
                    {patchType === "buff" ? "باف" : patchType === "nerf" ? "نرف" : patchType === "rework" ? "بازطراحی" : "پچ"}
                  </span>
                </div>
              )}

              {safePatchChanges.length > 0 && (
                <p className="max-w-2xl text-sm leading-7 text-white/75">
                  {patchSummary}
                  {primaryPatch?.excerpt ? ` — ${primaryPatch.excerpt}` : ""}
                </p>
              )}

              {/* Stats Grid - Mobile-first: 1 column, then 2, then 3 */}
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 pointer-coarse:gap-3">
                {/* Role */}
                <div className="flex min-h-14 items-center gap-3 border border-white/10 bg-white/5 p-3 transition-colors active:bg-white/10 sm:p-3.5 pointer-coarse:min-h-15 pointer-coarse:p-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-cyan-500/10 sm:size-9">
                    <Swords className="size-5 sm:size-4 text-cyan-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground">نقش</p>
                    <p className="text-sm font-medium text-white truncate">
                      {translatedMeta.role}
                    </p>
                  </div>
                </div>

                {/* Lane */}
                <div className="flex min-h-14 items-center gap-3 border border-white/10 bg-white/5 p-3 transition-colors active:bg-white/10 sm:p-3.5 pointer-coarse:min-h-15 pointer-coarse:p-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-draft-amber/10 sm:size-9">
                    <MapPin className="size-5 sm:size-4 text-amber-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground">لاین</p>
                    <p className="text-sm font-medium text-white truncate">
                      {translatedMeta.lane}
                    </p>
                  </div>
                </div>

                {/* Specialty - Full width on smallest screens */}
                <div className="flex min-h-14 items-center gap-3 border border-white/10 bg-white/5 p-3 transition-colors active:bg-white/10 sm:p-3.5 pointer-coarse:min-h-15 pointer-coarse:p-4 min-[400px]:col-span-2 sm:col-span-1">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-purple-500/10 sm:size-9">
                    <Sparkles className="size-5 sm:size-4 text-purple-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground">ویژگی</p>
                    <p className="text-sm font-medium text-white truncate">
                      {translatedMeta.speciality}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
