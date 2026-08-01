"use client";

import { TrendingUp, Trophy, Users, Target } from "lucide-react";
import { TopHeroesByRate } from "@mlbb/shared/types/mlbb.io";
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@mlbb/ui/avatar";

interface QuickStatsProps {
  topByWinRate: TopHeroesByRate[];
  topByPickRate: TopHeroesByRate[];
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
      color: "from-amber-400 to-yellow-500",
      bgColor: "bg-amber-500/10",
      textColor: "text-amber-400",
    },
    {
      label: "بیشترین انتخاب",
      value: topPicked?.hero_name || "N/A",
      subValue: topPicked?.pick_rate ? `${topPicked.pick_rate.toFixed(1)}%` : "—",
      icon: Users,
      photo: topPicked?.img_src,
      color: "from-cyan-400 to-blue-500",
      bgColor: "bg-cyan-500/10",
      textColor: "text-cyan-400",
    },
    {
      label: "هیروها",
      value: "+۱۳۰",
      subValue: "هیرو فعال",
      icon: Target,
      color: "from-purple-400 to-pink-500",
      bgColor: "bg-purple-500/10",
      textColor: "text-purple-400",
    },
    {
      label: "آخرین آپدیت",
      value: "فصل ۴۱",
      subValue: "به‌روز",
      icon: TrendingUp,
      color: "from-green-400 to-emerald-500",
      bgColor: "bg-green-500/10",
      textColor: "text-green-400",
    },
  ];

  return (
    <section className="w-full">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-linear-to-br from-slate-900/80 to-slate-900/40 p-4 backdrop-blur-sm transition-all duration-300 hover:border-white/20 hover:shadow-lg"
          >
            {/* Background gradient */}
            <div
              className={`absolute -end-8 -top-8 h-20 w-20 rounded-full bg-linear-to-br ${stat.color} opacity-10 blur-2xl transition-all duration-500 group-hover:opacity-20`}
            />

            <div className="relative z-10 flex flex-col gap-3">
              <div
                className={`flex size-10 items-center justify-center rounded-xl ${stat.bgColor}`}
              >
                {stat.photo ? (
                  <Avatar className="rounded-full h-10 w-10 ring-1 ring-white/10 transition-all duration-300 group-hover:ring-white/20">
                    <AvatarImage src={stat.photo} alt={`${stat.value} - ${stat.label} in Mobile Legends`} />
                    <AvatarFallback className="rounded-xl bg-linear-to-br from-cyan-600 to-cyan-900 text-sm text-white">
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
