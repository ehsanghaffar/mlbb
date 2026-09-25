"use client";

import { TrendingUp, Trophy, Users, Target } from "lucide-react";
import type { HomeHeroRateDto } from "@mlbb/api-client/contracts";
import { Avatar, AvatarFallback, AvatarImage } from "@mlbb/ui/components/avatar";

interface QuickStatsProps {
  topByWinRate: HomeHeroRateDto[];
  topByPickRate: HomeHeroRateDto[];
}

export function QuickStats({ topByWinRate, topByPickRate }: QuickStatsProps) {
  const topWinner = topByWinRate?.[0];
  const topPicked = topByPickRate?.[0];

  const stats = [
    {
      label: "بالاترین درصد برد",
      value: topWinner?.hero_name || "N/A",
      subValue: topWinner?.win_rate ? `${topWinner.win_rate.toFixed(1)}%` : "—",
      icon: Trophy,
      photo: topWinner?.img_src,
      bgColor: "bg-amber-500/10",
      textColor: "text-draft-amber",
    },
    {
      label: "بیشترین انتخاب",
      value: topPicked?.hero_name || "N/A",
      subValue: topPicked?.pick_rate ? `${topPicked.pick_rate.toFixed(1)}%` : "—",
      icon: Users,
      photo: topPicked?.img_src,
      bgColor: "bg-cyan-500/10",
      textColor: "text-cyan-bright",
    },
    {
      label: "هیروها",
      value: "+۱۳۰",
      subValue: "هیرو فعال",
      icon: Target,
      bgColor: "bg-purple-500/10",
      textColor: "text-purple-300",
    },
    {
      label: "آخرین آپدیت",
      value: "فصل ۴۲",
      subValue: "به‌روز",
      icon: TrendingUp,
      bgColor: "bg-green-500/10",
      textColor: "text-emerald-300",
    },
  ];

  return (
    <section className="w-full">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="group relative overflow-hidden border border-white/10 bg-deep-navy p-4 transition-colors hover:border-white/20"
          >
            <div className="relative z-10 flex flex-col gap-3">
              <div
                className={`flex size-10 items-center justify-center rounded-md ${stat.bgColor}`}
              >
                {stat.photo ? (
                  <Avatar className="rounded-full h-10 w-10 ring-1 ring-white/10 transition-all duration-300 group-hover:ring-white/20">
                    <AvatarImage src={stat.photo} alt={`${stat.value} - ${stat.label} in Mobile Legends`} />
                    <AvatarFallback className="rounded-md bg-cyan-900 text-sm text-white">
                      {stat.value?.charAt(0) ?? "?"}
                    </AvatarFallback>
                  </Avatar>
                ) : (
                  <stat.icon className={`h-5 w-5 ${stat.textColor}`} />
                )}
              </div>

              <div>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className={`mt-0.5 text-lg font-bold ${stat.textColor}`}>{stat.value}</p>
                <p className="text-xs text-muted-foreground/70">{stat.subValue}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
