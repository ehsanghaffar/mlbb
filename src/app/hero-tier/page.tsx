"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Image from "next/image";
import { fetchAllHeros } from "@/lib/actions/heros.actions";
import { toast } from "sonner";
import { HeroModel } from "@/types/prisma";

const roleIcons: Record<string, string> = {
  Tank: "/role-icons/Tank_Icon.webp",
  Fighter: "/role-icons/Fighter_Icon.webp",
  Assassin: "/role-icons/Assassin_Icon.webp",
  Mage: "/role-icons/Mage_Icon.webp",
  Marksman: "/role-icons/Marksman_Icon.webp",
  Support: "/role-icons/Support_Icon.webp",
};

const tierColors: Record<
  string,
  { bg: string; text: string; border: string }
> = {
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
  "Mid Lane": "سمید",
  Roam: "رومر",
  Jungle: "جنگل",
};

export default function HeroTierPage() {
  const [heroes, setHeroes] = useState<
    HeroModel[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] =
    useState<string | null>(null);
  const [selectedLane, setSelectedLane] =
    useState<string | null>(null);

  useEffect(() => {
    const loadHeroes = async () => {
      try {
        setLoading(true);
        const data = await fetchAllHeros();
        setHeroes(data);
      } catch (error) {
        toast.error(
          "خطا در بارگذاری داده‌های هیروها."
        );
      } finally {
        setLoading(false);
      }
    };
    loadHeroes();
  }, []);

  const filteredHeroes = heroes.filter((hero) => {
    if (
      selectedRole &&
      !hero.role.includes(selectedRole)
    )
      return false;
    if (
      selectedLane &&
      !hero.lane.includes(selectedLane)
    )
      return false;
    return true;
  });

  const heroesByTier = filteredHeroes.reduce(
    (acc, hero) => {
      if (!acc[hero.tier]) {
        acc[hero.tier] = [];
      }
      acc[hero.tier].push(hero);
      return acc;
    },
    {} as Record<string, HeroModel[]>
  );

  const allRoles = Array.from(
    new Set(
      heroes.flatMap((h) => JSON.parse(h.role))
    )
  );
  const allLanes = Array.from(
    new Set(
      heroes.flatMap((h) => JSON.parse(h.lane))
    )
  );

  return (
    <main className="flex-1">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-12 space-y-8">
        {/* Title Section */}
        <div className="space-y-2">
          <h1 className="font-bold text-teal glow-text-primary text-4xl">
            {"فهرست رده‌بندی هیروها"}
          </h1>
          <p className="text-silver/80 text-base">
            این صفحه فهرستی از هیروها را بر اساس
            رتبه‌بندی فعلی آن‌ها نمایش می‌دهد.
            می‌توانید هیروها را بر اساس نقش و لاین
            فیلتر کنید تا انتخاب‌های مناسب‌تری
            پیدا کنید.
          </p>
        </div>

        {/* Filter Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Role Filter */}
          <Card className="bg-charcoal border-white/10 p-6">
            <h3 className="text-sm font-semibold text-silver mb-4">
              فیلتر بر اساس نقش
            </h3>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() =>
                  setSelectedRole(null)
                }
                variant={
                  selectedRole === null
                    ? "default"
                    : "outline"
                }
                size="sm"
                className="rounded-lg"
              >
                همه
              </Button>
              {allRoles.map((role) => (
                <Button
                  key={role}
                  onClick={() =>
                    setSelectedRole(role)
                  }
                  variant={
                    selectedRole === role
                      ? "default"
                      : "outline"
                  }
                  size="sm"
                  className="rounded-lg"
                >
                  {roleLabels[role] || role}
                </Button>
              ))}
            </div>
          </Card>

          {/* Lane Filter */}
          <Card className="bg-charcoal border-white/10 p-6">
            <h3 className="text-sm font-semibold text-silver mb-4">
              فیلتر بر اساس لاین{" "}
            </h3>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() =>
                  setSelectedLane(null)
                }
                variant={
                  selectedLane === null
                    ? "default"
                    : "outline"
                }
                size="sm"
                className="rounded-lg"
              >
                همه
              </Button>
              {allLanes.map((lane) => (
                <Button
                  key={lane}
                  onClick={() =>
                    setSelectedLane(lane)
                  }
                  variant={
                    selectedLane === lane
                      ? "default"
                      : "outline"
                  }
                  size="sm"
                  className="rounded-lg"
                >
                  {laneLabels[lane] || lane}
                </Button>
              ))}
            </div>
          </Card>
        </div>
        {/* Tier Sections */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-silver/60">
              در حال بارگذاری داده‌های هیروهای...
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {["SS", "S", "A", "B", "C"]
              .filter(
                (tier) =>
                  heroesByTier[tier]?.length > 0
              )
              .map((tier) => {
                const tierColor = tierColors[
                  tier
                ] || {
                  bg: "bg-gray-600",
                  text: "text-gray-100",
                  border: "border-gray-400",
                };
                return (
                  <Card
                    key={tier}
                    className="bg-charcoal border-white/10 overflow-hidden p-0"
                  >
                    <div className="flex gap-4">
                      <div
                        className={`${tierColor.bg} ${tierColor.text} flex flex-col items-center justify-center px-8 py-8 min-w-[120px] text-center relative overflow-hidden group shadow-lg`}
                      >
                        {/* Gradient overlay effect */}
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-20 bg-white transition-opacity duration-300" />
                        <div className="relative z-10">
                          <div className="text-6xl font-black tracking-wider drop-shadow-lg">
                            {tier}
                          </div>
                          <div className="text-xs mt-3 font-semibold opacity-90 tracking-widest">
                            سطح
                          </div>
                          <div className="text-xs mt-1 opacity-75">
                            رتبه‌بندی
                          </div>
                        </div>
                      </div>

                      {/* Hero Grid */}
                      <div className="flex-1 p-6">
                        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                          <span
                            className={`inline-block w-1 h-6 ${tierColor.bg} rounded`}
                          ></span>
                          {tier === "SS" &&
                            "هیروهای متا - هیروهای بی‌رقیب"}
                          {tier === "S" &&
                            "هیروهای برتر - هیروهای مسلط"}
                          {tier === "A" &&
                            "هیروهای عالی - انتخاب‌های قوی"}
                          {tier === "B" &&
                            "هیروهای خوب - کارایی سازگار"}
                          {tier === "C" &&
                            "هیروهای قابل قبول - انتخاب‌های جایگزین"}
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-12 lg:grid-cols-12 xl:grid-cols-10 justify-items-stretch gap-3.5 px-px py-0">
                          {heroesByTier[tier].map(
                            (hero) => (
                              <div
                                key={hero.heroId}
                                className="group cursor-pointer"
                              >
                                <div
                                  className={`relative overflow-hidden rounded-xl bg-charcoal border-2 ${tierColor.border} bg-opacity-50 group-hover:border-teal group-hover:bg-opacity-70 transition-all duration-300 transform group-hover:-translate-y-1 group-hover:shadow-lg p-2`}
                                >
                                  <div className="relative w-full aspect-square bg-black/30 rounded-lg">
                                    <Image
                                      src={
                                        hero.imgSrc ||
                                        "./placeholder.svg"
                                      }
                                      alt={
                                        hero.heroName
                                      }
                                      fill
                                      className="object-cover rounded-lg group-hover:scale-110 transition-transform duration-300 filter group-hover:brightness-110"
                                    />
                                    {/* add role icon */}
                                    <div className="absolute -top-1 -right-1  bg-gray-900 rounded-full w-6 text-center flex items-center justify-center h-6">
                                      {hero
                                        .role[0] && (
                                        <Image
                                          src={
                                            roleIcons[
                                              JSON.parse(
                                                hero.role
                                              )[0]
                                            ]
                                          }
                                          alt={
                                            hero
                                              .role[0]
                                          }
                                          width={
                                            16
                                          }
                                          height={
                                            16
                                          }
                                        />
                                      )}
                                    </div>
                                  </div>
                                  <div className="mt-3 text-center space-y-2">
                                    <p className="text-sm font-bold text-white truncate group-hover:text-teal transition-colors">
                                      {
                                        hero.heroName
                                      }
                                    </p>
                                  </div>
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
          </div>
        )}
      </div>
    </main>
  );
}
