"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Image from "next/image";
import { toast } from "sonner";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import Link from "next/link";
import { ArrowLeft} from "lucide-react";
import { fetchMLBBHeroTierData } from "@/lib/actions/mlbb-io.actions";
import { HeroTier } from "@/types/mlbb.io";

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

const tierColors: Record<string, { bg: string; text: string; border: string }> = {
  SS: {
    bg: "bg-purple-600",
    text: "text-purple-100",
    border: "border-purple-400",
  },
  S: {
    bg: "bg-red-600",
    text: "text-red-100",
    border: "border-red-400",
  },
  A: {
    bg: "bg-orange-500",
    text: "text-orange-100",
    border: "border-orange-300",
  },
  B: {
    bg: "bg-yellow-600",
    text: "text-yellow-100",
    border: "border-yellow-400",
  },
  C: {
    bg: "bg-blue-600",
    text: "text-blue-100",
    border: "border-blue-400",
  },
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
  "Gold Lane": " گلد",
  "Exp Lane": "اکسپرینس",
  "Mid Lane": "وسط",
  Roam: "رومر",
  Jungle: "جنگل",
};

export default function HeroTierPage() {
  const [heroes, setHeroes] = useState<HeroTier[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [selectedLane, setSelectedLane] = useState<string | null>(null);

  useEffect(() => {
    const loadHeroes = async () => {
      try {
        setLoading(true);
        const data = await fetchMLBBHeroTierData()
        setHeroes(data.data);
      } catch (error) {
        toast.error("خطا در بارگذاری داده‌های هیروها.");
      } finally {
        setLoading(false);
      }
    };
    loadHeroes();
  }, []);

  const filteredHeroes = heroes.filter((hero) => {
    if (selectedRole && !hero.role?.toString().includes(selectedRole)) return false;
    if (selectedLane && !hero.lane?.toString().includes(selectedLane)) return false;
    return true;
  });

  const heroesByTier = filteredHeroes.reduce((acc, hero) => {
    if (!acc[hero.tier]) {
      acc[hero.tier] = [];
    }
    acc[hero.tier].push(hero);
    return acc;
  }, {} as Record<string, HeroTier[]>);

  const allRoles = Array.from(new Set(heroes.flatMap((h) => h.role)));
  const allLanes = Array.from(new Set(heroes.flatMap((h) => h.lane)));

  if (loading) {
    return <LoadingSkeleton variant="hero-tier" />;
  }

  return (
    <main className="flex-1">
      {/* Hero Banner */}
      <div className="relative overflow-hidden border-b border-white/5 bg-linear-to-b from-slate-900 via-slate-900/95 to-background">
        {/* Background Effects */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -start-1/4 top-0 h-96 w-96 rounded-full bg-amber-500/10 blur-[100px]" />
          <div className="absolute -end-1/4 top-1/4 h-96 w-96 rounded-full bg-purple-500/10 blur-[100px]" />
        </div>

        <div className="relative max-w-350 mx-auto px-4 lg:px-8 py-12 md:py-16">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex-1 space-y-4">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
                </span>
                <span className="text-xs font-medium text-amber-400">پچ ۳۹ - متا جدید</span>
              </div>

              <h1 className="text-3xl md:text-4xl lg:text-5xl font-black">
                <span className="bg-linear-to-r from-white via-white to-white/70 bg-clip-text text-transparent">
                  رده‌بندی هیروها
                </span>
              </h1>
              <p className="text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
                فهرست کامل هیروها بر اساس قدرت و تاثیرگذاری در متای فعلی. هیروها را بر اساس نقش و لاین فیلتر کنید.
              </p>
            </div>

            <Button
              asChild
              className="group h-11 gap-2 rounded-xl border border-white/10 bg-white/5 px-5 transition-all duration-300 hover:border-white/20 hover:bg-white/10"
            >
              <Link href="/">
                <span>بازگشت به خانه</span>
                <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-350 mx-auto px-4 lg:px-8 py-8 md:py-10 space-y-8 md:space-y-10">
        {/* Filters Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Role Filter */}
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm">
            <div className="border-b border-white/10 bg-white/5 px-4 py-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-cyan-400">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-cyan-500/10">
                  <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L10 6.477V16h2a1 1 0 110 2H8a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
                  </svg>
                </span>
                فیلتر بر اساس نقش
              </h3>
            </div>
            <div className="p-3 overflow-x-auto">
              <div className="flex gap-2 md:flex-wrap">
                {allRoles.map((role) => {
                  const isSelected = selectedRole === role;
                  return (
                    <button
                      key={role?.toString()}
                      onClick={() => {
                        selectedRole === role
                          ? setSelectedRole(null)
                          : setSelectedRole(role?.toString()!);
                      }}
                      className={`group flex flex-col items-center gap-2 rounded-xl border px-4 py-3 transition-all duration-300 ${
                        isSelected
                          ? "border-cyan-500/50 bg-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.2)]"
                          : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
                      }`}
                    >
                      <div className={`relative rounded-lg p-1.5 transition-all duration-300 ${isSelected ? "bg-cyan-500/20" : "bg-white/5 group-hover:bg-white/10"}`}>
                        <Image src={roleIcons[role?.toString()!]} alt="" width={24} height={24} className="transition-transform duration-300 group-hover:scale-110" />
                      </div>
                      <span className={`text-[11px] font-medium transition-colors ${isSelected ? "text-cyan-400" : "text-white/70"}`}>
                        {roleLabels[role?.toString()!]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Lane Filter */}
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm">
            <div className="border-b border-white/10 bg-white/5 px-4 py-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-400">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-500/10">
                  <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M12 1.586l-4 4v12.828l4-4V1.586zM3.707 3.293A1 1 0 002 4v10a1 1 0 00.293.707L6 18.414V5.586L3.707 3.293zM17.707 5.293L14 1.586v12.828l2.293 2.293A1 1 0 0018 16V6a1 1 0 00-.293-.707z" clipRule="evenodd" />
                  </svg>
                </span>
                فیلتر بر اساس لاین
              </h3>
            </div>
            <div className="p-3 overflow-x-auto">
              <div className="flex gap-2 md:flex-wrap">
                {allLanes.map((lane) => {
                  const isSelected = selectedLane === lane;
                  return (
                    <button
                      key={lane?.toString()}
                      onClick={() => {
                        selectedLane === lane
                          ? setSelectedLane(null)
                          : setSelectedLane(lane?.toString()!);
                      }}
                      className={`group flex flex-col items-center gap-2 rounded-xl border px-4 py-3 transition-all duration-300 ${
                        isSelected
                          ? "border-amber-500/50 bg-amber-500/20 shadow-[0_0_20px_rgba(245,158,11,0.2)]"
                          : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
                      }`}
                    >
                      <div className={`relative rounded-lg p-1.5 transition-all duration-300 ${isSelected ? "bg-amber-500/20" : "bg-white/5 group-hover:bg-white/10"}`}>
                        <Image src={laneIcons[lane?.toString()!]} alt="" width={24} height={24} className="transition-transform duration-300 group-hover:scale-110" />
                      </div>
                      <span className={`text-[11px] font-medium transition-colors ${isSelected ? "text-amber-400" : "text-white/70"}`}>
                        {laneLabels[lane?.toString()!]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        {/* Tier Sections */}
        <div className="space-y-6">
          {["SS", "S", "A", "B", "C", "D"]
            .filter((tier) => heroesByTier[tier]?.length > 0)
            .map((tier) => {
              const tierColor = tierColors[tier] || {
                bg: "bg-gray-600",
                text: "text-gray-100",
                border: "border-gray-400",
              };

              const tierGlow: Record<string, string> = {
                SS: "shadow-purple-500/20",
                S: "shadow-red-500/20",
                A: "shadow-orange-500/20",
                B: "shadow-yellow-500/20",
                C: "shadow-blue-500/20",
                D: "shadow-gray-500/20",
              };

              const tierDescriptions: Record<string, string> = {
                SS: "هیروهای متا - قوی‌ترین انتخاب‌ها",
                S: "هیروهای برتر - بسیار قوی",
                A: "هیروهای عالی - انتخاب مطمئن",
                B: "هیروهای خوب - کارایی مناسب",
                C: "هیروهای متوسط - نیاز به مهارت",
                D: "هیروهای ضعیف - غیر پیشنهادی",
              };

              return (
                <Card key={tier} className={`overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-0 transition-all duration-300 hover:shadow-lg ${tierGlow[tier]}`}>
                  <div className="flex flex-col sm:flex-row">
                    {/* Tier Badge Section */}
                    <div
                      className={`${tierColor.bg} relative flex flex-row sm:flex-col items-center justify-center gap-2 sm:gap-1 px-6 py-4 sm:py-8 sm:min-w-28 text-center`}
                    >
                      {/* Shine effect */}
                      <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-white/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                      <div className="text-4xl sm:text-5xl font-black text-white drop-shadow-lg">
                        {tier}
                      </div>
                      <div className="text-xs sm:text-sm font-medium text-white/80">
                        {heroesByTier[tier].length} هیرو
                      </div>
                    </div>

                    {/* Hero Grid Section */}
                    <div className="flex-1 p-4 md:p-6">
                      <div className="mb-4 flex items-center gap-2">
                        <span className={`h-5 w-1 rounded-full ${tierColor.bg}`} />
                        <h3 className="text-base md:text-lg font-bold text-white">
                          {tierDescriptions[tier]}
                        </h3>
                      </div>

                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-3">
                        {heroesByTier[tier].map((hero) => (
                          <Link href={`/heroes/${hero.hero_name}`} key={hero.hero_id}>
                            <div className="group cursor-pointer">
                              <div
                                className={`relative overflow-hidden rounded-xl border ${tierColor.border} bg-black/20 p-2 transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1 hover:shadow-lg hover:bg-black/40`}
                              >
                                {/* Hero Image */}
                                <div className="relative aspect-square overflow-hidden rounded-lg bg-black/30">
                                  <Image
                                    src={hero.img_src || "./placeholder.svg"}
                                    alt={hero.hero_name}
                                    fill
                                    className="object-cover transition-transform duration-300 group-hover:scale-110"
                                  />

                                  {/* Role Icon */}
                                  <div className="absolute -top-1 -end-1 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/90 ring-1 ring-white/10">
                                    <Image
                                      src={roleIcons[hero.role?.toString() as string]}
                                      alt={hero.role?.toString() as string}
                                      width={14}
                                      height={14}
                                    />
                                  </div>

                                  {/* Tier mini badge */}
                                  <div className={`absolute bottom-1 start-1 rounded px-1.5 py-0.5 text-[10px] font-bold text-white ${tierColor.bg}`}>
                                    {tier}
                                  </div>
                                </div>

                                {/* Hero Name */}
                                <p className="mt-2 truncate text-center text-xs font-semibold text-white transition-colors group-hover:text-cyan-400">
                                  {hero.hero_name}
                                </p>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
        </div>
      </div>
    </main>
  );
}
