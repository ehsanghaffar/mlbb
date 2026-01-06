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
      <div className="max-w-350 mx-auto px-4 lg:px-8 py-10 md:py-12 space-y-8 md:space-y-10">
        {/* Title Section */}
        <div className="flex flex-row items-start justify-between gap-4 mb-6">
          <div className="flex-1 space-y-2">
            <h1 className="font-bold text-teal glow-text-primary text-xl md:text-4xl lg:text-4xl">
              رده بندی هیروها
            </h1>
            <p className="text-silver/80 text-xs md:text-base max-w-2xl">
              این صفحه فهرستی از هیروها را بر اساس رتبه‌بندی فعلی آن‌ها نمایش می‌دهد. می‌توانید
              هیروها را بر اساس نقش و لاین فیلتر کنید تا انتخاب‌های مناسب‌تری پیدا کنید.
            </p>
          </div>
          <div>
            <Button variant="customsecondary" className="" asChild>
              <Link href="/">
                <span  className="flex items-center gap-2">
                  بازگشت به خانه
                </span>
                <ArrowLeft className="size-4 rtl:rotate-180" />
              </Link>
            </Button>
          </div>
        </div>
        <div className="flex flex-col lg:flex-row space-y-3 lg:space-y-0 lg:space-x-4 mb-4">
          <div className="relative border border-gray-700 rounded-lg bg-charcoal/30">
            <div className="px-3 py-2 border-b border-gray-700">
              <h3 className="text-xs font-semibold text-teal-400">فیلتر بر اساس رول</h3>
            </div>
            <div className="p-2 overflow-x-auto">
              <div className="flex gap-2 max-w-0 md:min-w-0 sm:max-w-max md:flex-wrap md:max-w-max lg:max-w-max">
                {allRoles.map((role) => (
                  <Button
                    key={role?.toString()}
                    onClick={() => {
                      selectedRole === role
                        ? setSelectedRole(null)
                        : setSelectedRole(role?.toString()!);
                    }}
                    variant={selectedRole === role ? "customprimary" : "customsecondary"}
                    className="flex flex-col items-center gap-1.5 px-3 py-8 min-w-15 md:min-w-0 rounded-lg transition-all duration-200 cursor-pointer"
                  >
                    <Image src={roleIcons[role?.toString()!]} alt={""} width={24} height={24} />
                    <span className="text-[10px] font-medium leading-tight text-center">
                      {roleLabels[role?.toString()!]}
                    </span>
                  </Button>
                ))}
              </div>
            </div>
          </div>
          <div className="relative border border-gray-700 rounded-lg bg-charcoal/30">
            <div className="px-3 py-2 border-b border-gray-700">
              <h3 className="text-xs font-semibold text-teal-400">فیلتر بر اساس لاین</h3>
            </div>
            <div className="p-2 overflow-x-auto">
              <div className="flex gap-2 md:min-w-0 md:flex-wrap max-w-0 md:max-w-max lg:max-w-max">
                {allLanes.map((lane) => (
                  <Button
                    key={lane?.toString()}
                    onClick={() => {
                      selectedLane === lane
                        ? setSelectedLane(null)
                        : setSelectedLane(lane?.toString()!);
                    }}
                    variant={selectedLane === lane ? "customprimary" : "customsecondary"}
                    className="flex flex-col items-center gap-1.5 px-3 py-8 min-w-15 md:min-w-0 rounded-lg transition-all duration-200 cursor-pointer"
                  >
                    <Image src={laneIcons[lane?.toString()!]} alt={""} width={24} height={24} />
                    <span className="text-[10px] font-medium leading-tight text-center">
                      {laneLabels[lane?.toString()!]}
                    </span>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
        {/* Tier Sections */}
        <div className="space-y-7 md:space-y-8">
          {["SS", "S", "A", "B", "C", "D"]
            .filter((tier) => heroesByTier[tier]?.length > 0)
            .map((tier) => {
              const tierColor = tierColors[tier] || {
                bg: "bg-gray-600",
                text: "text-gray-100",
                border: "border-gray-400",
              };
              return (
                <Card key={tier} className="bg-charcoal border-white/10 overflow-hidden p-0">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div
                      className={`${tierColor.bg} ${tierColor.text} flex flex-col items-center justify-center px-3 py-3 sm:px-4 sm:py-4 min-w-full sm:min-w-30 text-center relative overflow-hidden group shadow-lg`}
                    >
                      {/* Gradient overlay effect */}
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-20 bg-white transition-opacity duration-300" />
                      <div className="relative z-10 flex flex-row sm:flex-col md:flex-col items-center gap-2">
                        <div className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-wider drop-shadow-lg">
                          {tier}
                        </div>
                        <div className="text-xs sm:text-base sm:mt-3 font-semibold opacity-90 tracking-widest">
                          سطح رده‌بندی
                        </div>
                      </div>
                    </div>

                    {/* Hero Grid */}
                    <div className="flex-1 p-4 md:p-6">
                      <h3 className="text-sm md:text-base lg:text-lg font-bold text-white mb-4 md:mb-6 flex items-center gap-2">
                        <span
                          className={`inline-block w-1 h-5 md:h-6 ${tierColor.bg} rounded`}
                        ></span>
                        {tier === "SS" && "هیروهای متا - هیروهای بی‌رقیب"}
                        {tier === "S" && "هیروهای برتر - هیروهای مسلط"}
                        {tier === "A" && "هیروهای عالی - انتخاب‌های قوی"}
                        {tier === "B" && "هیروهای خوب - کارایی سازگار"}
                        {tier === "C" && "هیروهای قابل قبول - انتخاب‌های جایگزین"}
                      </h3>
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-3 md:gap-3.5">
                        {heroesByTier[tier].map((hero) => (
                          <Link href={`/heroes/${hero.hero_name}`} key={hero.hero_id}>
                            <div key={hero.hero_id} className="group cursor-pointer">
                              <div
                                className={`relative overflow-hidden rounded-xl bg-charcoal border-2 ${tierColor.border} bg-opacity-50 group-hover:border-teal group-hover:bg-opacity-70 transition-all duration-300 transform group-hover:-translate-y-1 group-hover:shadow-lg p-2`}
                              >
                                <div className="relative w-full aspect-square bg-black/30 rounded-lg">
                                  <Image
                                    src={hero.img_src || "./placeholder.svg"}
                                    alt={hero.hero_name}
                                    fill
                                    className="object-cover rounded-lg group-hover:scale-110 transition-transform duration-300 filter group-hover:brightness-110"
                                  />
                                  {/* add role icon */}
                                  <div className="absolute -top-1 -end-1 bg-gray-900 rounded-full w-6 h-6 flex items-center justify-center">
                                    <Image
                                      src={roleIcons[hero.role?.toString() as string]}
                                      alt={hero.role?.toString() as string}
                                      width={16}
                                      height={16}
                                    />
                                  </div>
                                </div>
                                <div className="mt-3 text-center space-y-2">
                                  <p className="text-sm font-bold text-white truncate group-hover:text-teal transition-colors">
                                    {hero.hero_name}
                                  </p>
                                </div>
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
