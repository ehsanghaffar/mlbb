"use client";

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  X,
  LayoutGrid,
  Grid3X3,
  Sparkles,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import { fetchMLBBHeroTierData } from "@/lib/actions/mlbb-io.actions";
import { HeroTier } from "@/types/mlbb.io";
import { TierNav, TierSection, FilterDrawer, DesktopFilterBar } from "@/components/hero-tier";
import { cn } from "@/lib/utils";

// Icons mapping
const roleIcons: Record<string, string> = {
  Tank: "/role-icons/Tank_Icon.webp",
  Fighter: "/role-icons/Fighter_Icon.webp",
  Assassin: "/role-icons/Assassin_Icon.webp",
  Mage: "/role-icons/Mage_Icon.webp",
  Marksman: "/role-icons/Marksman_Icon.webp",
  Support: "/role-icons/Support_Icon.webp",
  "Tank,Mage": "/role-icons/Tank_Icon.webp",
  "Tank,Support": "/role-icons/Tank_Icon.webp",
  "Fighter,Assassin": "/role-icons/Fighter_Icon.webp",
  "Fighter,Mage": "/role-icons/Fighter_Icon.webp",
  "Assassin,Marksman": "/role-icons/Marksman_Icon.webp",
  "Tank,Fighter": "/role-icons/Tank_Icon.webp",
  "Fighter,Tank": "/role-icons/Fighter_Icon.webp",
  "Marksman,Mage": "/role-icons/Marksman_Icon.webp",
  "Support,Fighter": "/role-icons/Support_Icon.webp",
  "Mage,Assassin": "/role-icons/Mage_Icon.webp",
  "Support,Tank": "/role-icons/Support_Icon.webp",
  "Marksman,Assassin": "/role-icons/Marksman_Icon.webp",
  "Assassin,Fighter": "/role-icons/Assassin_Icon.webp",
  "Assassin,Mage": "/role-icons/Assassin_Icon.webp",
  "Fighter,Marksman": "/role-icons/Fighter_Icon.webp",
  "Support,Assassin": "/role-icons/Support_Icon.webp",
  "Tank,Marksman": "/role-icons/Tank_Icon.webp",
  "Support,Mage": "/role-icons/Support_Icon.webp",
};

const laneIcons: Record<string, string> = {
  "Gold Lane": "/lane-icons/Gold_Lane.webp",
  "Exp Lane": "/lane-icons/Exp_Lane.webp",
  "Mid Lane": "/lane-icons/Mid_Lane.webp",
  Roam: "/lane-icons/Roam.webp",
  Jungle: "/lane-icons/Jungle.webp",
};

const roleLabels: Record<string, string> = {
  Tank: "تانک",
  Fighter: "فایتر",
  Assassin: "اسسین",
  Mage: "میج",
  Marksman: "مارکسمن",
  Support: "ساپورت",
};

const laneLabels: Record<string, string> = {
  "Gold Lane": "گلد",
  "Exp Lane": "اکسپرینس",
  "Mid Lane": "وسط",
  Roam: "رومر",
  Jungle: "جنگل",
};

const TIER_ORDER = ["SS", "S", "A", "B", "C", "D"];

export default function HeroTierPage() {
  const [heroes, setHeroes] = useState<HeroTier[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [selectedLane, setSelectedLane] = useState<string | null>(null);
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"compact" | "grid">("grid");

  useEffect(() => {
    const loadHeroes = async () => {
      try {
        setLoading(true);
        const data = await fetchMLBBHeroTierData();
        setHeroes(data.data);
      } catch (error) {
        toast.error("خطا در بارگذاری داده‌های هیروها.");
      } finally {
        setLoading(false);
      }
    };
    loadHeroes();
  }, []);

  // Filtered heroes
  const filteredHeroes = useMemo(() => {
    return heroes.filter((hero) => {
      if (selectedRole && !hero.role?.toString().includes(selectedRole)) return false;
      if (selectedLane && !hero.lane?.toString().includes(selectedLane)) return false;
      if (selectedTier && hero.tier !== selectedTier) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return hero.hero_name.toLowerCase().includes(query);
      }
      return true;
    });
  }, [heroes, selectedRole, selectedLane, selectedTier, searchQuery]);

  // Group heroes by tier
  const heroesByTier = useMemo(() => {
    return filteredHeroes.reduce((acc, hero) => {
      if (!acc[hero.tier]) {
        acc[hero.tier] = [];
      }
      acc[hero.tier].push(hero);
      return acc;
    }, {} as Record<string, HeroTier[]>);
  }, [filteredHeroes]);

  // Hero count by tier
  const heroCountByTier = useMemo(() => {
    const baseHeroes = heroes.filter((hero) => {
      if (selectedRole && !hero.role?.toString().includes(selectedRole)) return false;
      if (selectedLane && !hero.lane?.toString().includes(selectedLane)) return false;
      return true;
    });
    return baseHeroes.reduce((acc, hero) => {
      acc[hero.tier] = (acc[hero.tier] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }, [heroes, selectedRole, selectedLane]);

  const allRoles = useMemo(() => Array.from(new Set(heroes.flatMap((h) => h.role))), [heroes]);
  const allLanes = useMemo(() => Array.from(new Set(heroes.flatMap((h) => h.lane))), [heroes]);
  const availableTiers = useMemo(() => TIER_ORDER.filter((t) => heroCountByTier[t] > 0), [heroCountByTier]);

  const handleTierSelect = (tier: string) => {
    setSelectedTier(tier === selectedTier || tier === "" ? null : tier);
  };

  if (loading) {
    return <LoadingSkeleton variant="hero-tier" />;
  }

  return (
    <main className="flex-1 min-h-screen">
      {/* Hero Banner */}
      <div className="relative overflow-hidden border-b border-white/5 bg-linear-to-b from-slate-900 via-slate-900/95 to-background">
        {/* Background Effects */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -start-1/4 top-0 h-64 w-64 sm:h-96 sm:w-96 rounded-full bg-amber-500/10 blur-[80px] sm:blur-[100px]" />
          <div className="absolute -end-1/4 top-1/4 h-64 w-64 sm:h-96 sm:w-96 rounded-full bg-purple-500/10 blur-[80px] sm:blur-[100px]" />
          <div className="absolute bottom-0 start-1/2 -translate-x-1/2 h-32 w-full bg-linear-to-t from-background to-transparent" />
        </div>

        <div className="relative max-w-350 mx-auto px-4 lg:px-8 py-8 sm:py-12 md:py-16">
          {/* Mobile Back Button */}
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="sm:hidden mb-4 h-10 text-white gap-2 rounded-xl border border-white/10 bg-white/5 active:scale-95"
          >
            <Link href="/">
              <span>خانه</span>
              <ArrowRight className="size-4 rtl:rotate-180" />
            </Link>
          </Button>

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="flex-1 space-y-4">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
                </span>
                <span className="text-xs font-medium text-amber-400">پچ ۳۹ - متا جدید</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black">
                <span className="bg-linear-to-r from-white via-white to-white/70 bg-clip-text text-transparent">
                  رده‌بندی هیروها
                </span>
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
                فهرست کامل هیروها بر اساس قدرت و تاثیرگذاری در متای فعلی.
              </p>

              {/* Stats Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <div className="flex items-center gap-1.5 rounded-full bg-purple-500/10 px-3 py-1.5 text-xs font-medium text-purple-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  {heroes.length} هیرو
                </div>
                <div className="flex items-center gap-1.5 rounded-full bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-400">
                  <TrendingUp className="h-3.5 w-3.5" />
                  آخرین بروزرسانی: امروز
                </div>
              </div>
            </div>

            {/* Desktop Back Button */}
            <Button
              asChild
              className="hidden sm:flex h-11 text-white gap-2 rounded-xl border border-white/10 bg-white/5 px-5 transition-all duration-300 hover:border-white/20 hover:bg-white/10"
            >
              <Link href="/">
                <span>بازگشت به خانه</span>
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:-translate-x-1 rtl:rotate-180" />
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-350 mx-auto px-4 lg:px-8 py-6 sm:py-8 md:py-10">
        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute start-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
            <input
              type="text"
              placeholder="جستجوی هیرو..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn(
                "w-full h-12 rounded-xl border border-white/10 bg-white/5",
                "ps-11 pe-10 text-sm text-white placeholder:text-white/40",
                "focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50",
                "transition-all duration-200"
              )}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute end-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-white/10 transition-colors"
              >
                <X className="h-4 w-4 text-white/40" />
              </button>
            )}
          </div>

          {/* Mobile Filter Button */}
          <div className="flex gap-2 lg:hidden">
            <FilterDrawer
              roles={allRoles as string[]}
              lanes={allLanes as string[]}
              selectedRole={selectedRole}
              selectedLane={selectedLane}
              onRoleChange={setSelectedRole}
              onLaneChange={setSelectedLane}
              roleIcons={roleIcons}
              laneIcons={laneIcons}
              roleLabels={roleLabels}
              laneLabels={laneLabels}
            />

            {/* View Mode Toggle */}
            <div className="flex rounded-xl border border-white/10 bg-white/5 overflow-hidden">
              <button
                onClick={() => setViewMode("compact")}
                className={cn(
                  "flex items-center justify-center h-12 w-12 transition-all",
                  viewMode === "compact"
                    ? "bg-cyan-500/20 text-cyan-400"
                    : "text-white/50 hover:text-white/70 hover:bg-white/5"
                )}
              >
                <Grid3X3 className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={cn(
                  "flex items-center justify-center h-12 w-12 transition-all",
                  viewMode === "grid"
                    ? "bg-cyan-500/20 text-cyan-400"
                    : "text-white/50 hover:text-white/70 hover:bg-white/5"
                )}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Layout Container */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Filters - Desktop */}
          <aside className="hidden lg:block w-72 shrink-0 space-y-4">
            <DesktopFilterBar
              roles={allRoles as string[]}
              lanes={allLanes as string[]}
              selectedRole={selectedRole}
              selectedLane={selectedLane}
              onRoleChange={setSelectedRole}
              onLaneChange={setSelectedLane}
              roleIcons={roleIcons}
              laneIcons={laneIcons}
              roleLabels={roleLabels}
              laneLabels={laneLabels}
            />

            {/* Desktop View Toggle */}
            <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-4">
              <p className="text-xs font-medium text-white/50 mb-3">نمایش</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setViewMode("compact")}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 rounded-xl py-2.5 transition-all",
                    viewMode === "compact"
                      ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                      : "bg-white/5 text-white/50 border border-white/10 hover:bg-white/10"
                  )}
                >
                  <Grid3X3 className="h-4 w-4" />
                  <span className="text-xs font-medium">فشرده</span>
                </button>
                <button
                  onClick={() => setViewMode("grid")}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 rounded-xl py-2.5 transition-all",
                    viewMode === "grid"
                      ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                      : "bg-white/5 text-white/50 border border-white/10 hover:bg-white/10"
                  )}
                >
                  <LayoutGrid className="h-4 w-4" />
                  <span className="text-xs font-medium">گرید</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content Area */}
          <div className="flex-1 min-w-0 space-y-6">
            {/* Tier Navigation */}
            {/* <TierNav
              tiers={availableTiers}
              activeTier={selectedTier}
              onTierSelect={handleTierSelect}
              heroCountByTier={heroCountByTier}
            /> */}

            {/* Results Info */}
            {(selectedRole || selectedLane || searchQuery) && (
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-sm text-white/70">
                  <span className="font-bold text-white">{filteredHeroes.length}</span> هیرو یافت شد
                </p>
                <button
                  onClick={() => {
                    setSelectedRole(null);
                    setSelectedLane(null);
                    setSearchQuery("");
                  }}
                  className="text-xs font-medium text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  پاک کردن فیلترها
                </button>
              </div>
            )}

            {/* Tier Sections */}
            <div className="space-y-6">
              {TIER_ORDER
                .filter((tier) => heroesByTier[tier]?.length > 0)
                .map((tier) => (
                  <TierSection
                    key={tier}
                    tier={tier}
                    heroes={heroesByTier[tier]}
                    roleIcons={roleIcons}
                    variant={viewMode}
                  />
                ))}
            </div>

            {/* Empty State */}
            {filteredHeroes.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/5 mb-4">
                  <Search className="h-7 w-7 text-white/30" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">هیرویی یافت نشد</h3>
                <p className="text-sm text-white/50 max-w-sm">
                  با فیلترهای انتخاب شده هیرویی پیدا نشد. لطفاً فیلترها را تغییر دهید.
                </p>
                <Button
                  onClick={() => {
                    setSelectedRole(null);
                    setSelectedLane(null);
                    setSelectedTier(null);
                    setSearchQuery("");
                  }}
                  className="mt-6 h-10 rounded-xl bg-cyan-500 hover:bg-cyan-600"
                >
                  پاک کردن فیلترها
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
