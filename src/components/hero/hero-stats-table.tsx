"use client";

import type React from "react";

import { useState } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Swords, Users, Zap } from "lucide-react";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemMedia,
  ItemTitle,
} from "../ui/item";
import { Avatar, AvatarImage, AvatarFallback } from "@radix-ui/react-avatar";
import { Progress } from "../ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { SingleHeroCounter, SingleHeroData, SingleHeroSkill } from "@/types/mlbb.io";
import SkillCard from "./hero-skill-card";

interface HeroMatchupsProps {
  hero: SingleHeroData;
}

type Tab = "جزئیات" | "ساختار" | "مقابله";

export function HeroMatchups({ hero }: HeroMatchupsProps) {
  const [activeTab, setActiveTab] = useState<Tab>("مقابله");
  const [counterSort, setCounterSort] = useState("score");
  const [weakSort, setWeakSort] = useState("score");
  const [synergySort, setSynergySort] = useState("score");
  const [showAllCounters, setShowAllCounters] = useState(false);
  const [showAllWeak, setShowAllWeak] = useState(false);
  const [showAllSynergies, setShowAllSynergies] = useState(false);


  return (
    <Tabs defaultValue="مقابله" dir="rtl">
      <TabsList className="w-full h-12 gap-2 rounded-xl border border-white/10 bg-white/5 p-1.5 backdrop-blur-sm">
        <TabsTrigger
          value="مقابله"
          className="rounded-lg px-4 py-2.5 text-sm font-medium text-white/70 transition-all data-[state=active]:bg-cyan-500/10 data-[state=active]:text-cyan-400 data-[state=active]:border data-[state=active]:border-cyan-500/30 hover:bg-white/5"
        >
          <Swords className="me-2 size-4" />
          مقابله
        </TabsTrigger>
        <TabsTrigger
          value="جزئیات"
          className="rounded-lg px-4 py-2.5 text-sm font-medium text-white/70 transition-all data-[state=active]:bg-purple-500/10 data-[state=active]:text-purple-400 data-[state=active]:border data-[state=active]:border-purple-500/30 hover:bg-white/5"
        >
          جزئیات
        </TabsTrigger>
        <TabsTrigger
          value="ساختار"
          className="rounded-lg px-4 py-2.5 text-sm font-medium text-white/70 transition-all data-[state=active]:bg-amber-500/10 data-[state=active]:text-amber-400 data-[state=active]:border data-[state=active]:border-amber-500/30 hover:bg-white/5"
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
            title="هم‌افزایی‌ها"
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
          {/* Skills Section - Premium Grid Layout */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-1 w-8 bg-linear-to-r from-cyan-400 to-purple-400 rounded-full" />
              <h3 className="text-xl font-bold text-white tracking-wide">مهارت‌های هیرو</h3>
              <div className="flex-1 h-px bg-linear-to-r from-white/20 to-transparent" />
            </div>

            {/* Premium grid with better spacing */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 auto-rows-max">
              {hero.skills.map((skill, index) => (
                <div
                  key={skill.skill_key}
                  className="animate-fade-in"
                  style={{
                    animationDelay: `${index * 50}ms`,
                    animation: `fadeInUp 0.5s ease-out ${index * 50}ms both`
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
        <Card className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm">
          <div className="flex flex-col items-center justify-center py-8">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10">
              <span className="text-3xl">🛡️</span>
            </div>
            <p className="text-lg font-medium text-white">ساختار هیرو</p>
            <p className="text-center text-muted-foreground">به زودی...</p>
          </div>
        </Card>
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
    "SS": 6,
    "S": 5,
    "A": 4,
    "B": 3,
    "C": 2,
    "D": 1,
  };

  // Sort heroes based on selected sort value
  const sortedHeroes = [...heroes].sort((a, b) => {
    switch (sortValue) {
      case "score":
        return (b.weighted_score ?? 0) - (a.weighted_score ?? 0);
      case "name":
        return a.hero_name.localeCompare(b.hero_name);
      case "tier":
        return (tierOrder[b.tier as string] ?? 0) - (tierOrder[a.tier as string] ?? 0);
      default:
        return 0;
    }
  });

  // Show only first 3 heroes unless showAll is true
  const displayedHeroes = showAll ? sortedHeroes : sortedHeroes.slice(0, 3);

  return (
    <Card className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-0 backdrop-blur-sm transition-all duration-300 hover:border-white/20">
      {/* Background glow */}
      <div className={cn(
        "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100",
        type === "counter" ? "bg-emerald-500/5" : type === "weak" ? "bg-red-500/5" : "bg-purple-500/5"
      )} />

      {/* Header */}
      <CardHeader className="relative border-b border-white/10 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", colors.iconBg)}>
              <div className={colors.iconColor}>{icon}</div>
            </div>
            <CardTitle className="text-base font-bold text-white">{title}</CardTitle>
          </div>
          <Select dir="rtl" value={sortValue} onValueChange={onSortChange}>
            <SelectTrigger className="h-9 w-36 rounded-lg border-white/10 bg-white/5 text-xs backdrop-blur-sm hover:bg-white/10">
              <SelectValue placeholder="بر اساس امتیاز" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-white/10 bg-slate-900/95 backdrop-blur-xl">
              <SelectItem value="score" className="rounded-lg text-white/80 hover:bg-white/10 focus:bg-white/10">
                بر اساس امتیاز
              </SelectItem>
              <SelectItem value="name" className="rounded-lg text-white/80 hover:bg-white/10 focus:bg-white/10">
                بر اساس نام
              </SelectItem>
              <SelectItem value="tier" className="rounded-lg text-white/80 hover:bg-white/10 focus:bg-white/10">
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
                <AvatarFallback className="rounded-lg bg-white/10 text-white">{hero.hero_name.charAt(0)}</AvatarFallback>
              </Avatar>
            </ItemMedia>
            <ItemContent>
              <ItemTitle className="text-white">{hero.hero_name}</ItemTitle>
              <ItemDescription className="text-white/60">امتیاز: {hero.weighted_score}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <div
                className={cn(
                  "rounded-md px-2 py-1 text-xs font-bold text-white shadow-sm",
                  colors.tierBg(hero.tier as string)
                )}
              >
                {hero.tier}
              </div>
            </ItemActions>
            <ItemFooter>
              <Progress value={(hero.weighted_score! / 10) * 100} className="h-1.5" />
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
