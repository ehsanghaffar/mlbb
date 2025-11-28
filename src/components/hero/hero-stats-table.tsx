"use client";

import type React from "react";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Swords, Users } from "lucide-react";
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
import { Hero, Relation, RelationType } from "../../../generated/prisma/client";

interface HeroMatchupsProps {
  hero: Hero & {
    relations: Relation[];
  };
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

  const displayedCounters = showAllCounters
    ? hero.relations.filter(
        (relation) => relation.type === RelationType.counters
      )
    : hero.relations
        .filter((relation) => relation.type === RelationType.counters)
        .slice(0, 3);
  const displayedWeak = showAllWeak
    ? hero.relations.filter(
        (relation) => relation.type === RelationType.weak_against
      )
    : hero.relations
        .filter((relation) => relation.type === RelationType.weak_against)
        .slice(0, 3);
  const displayedSynergies = showAllSynergies
    ? hero.relations.filter(
        (relation) => relation.type === RelationType.synergies
      )
    : hero.relations
        .filter((relation) => relation.type === RelationType.synergies)
        .slice(0, 3);

  return (
    <Tabs defaultValue="مقابله" dir="rtl">
      <TabsList className="rounded-md space-x-3">
        <TabsTrigger value="مقابله">مقابله</TabsTrigger>
        <TabsTrigger value="جزئیات">جزئیات</TabsTrigger>
        <TabsTrigger value="ساختار">ساختار</TabsTrigger>
      </TabsList>
      <TabsContent value="مقابله">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Counters Column */}
          <MatchupColumn
            title="کانترها"
            icon={<Swords className="h-4 w-4" />}
            heroes={displayedCounters}
            type="counter"
            sortValue={counterSort}
            onSortChange={setCounterSort}
            showAll={showAllCounters}
            onToggleShowAll={() => setShowAllCounters(!showAllCounters)}
            hasMore={
              hero.relations.filter(
                (relation) => relation.type === RelationType.counters
              ).length > 5
            }
          />

          {/* Weak Against Column */}
          <MatchupColumn
            title="ضعیف در برابر"
            icon={<Swords className="h-4 w-4 rotate-180" />}
            heroes={displayedWeak}
            type="weak"
            sortValue={weakSort}
            onSortChange={setWeakSort}
            showAll={showAllWeak}
            onToggleShowAll={() => setShowAllWeak(!showAllWeak)}
            hasMore={
              hero.relations.filter(
                (relation) => relation.type === RelationType.weak_against
              ).length > 5
            }
          />

          {/* Synergies Column */}
          <MatchupColumn
            title="هم‌افزایی‌ها"
            icon={<Users className="h-4 w-4" />}
            heroes={displayedSynergies}
            type="synergy"
            sortValue={synergySort}
            onSortChange={setSynergySort}
            showAll={showAllSynergies}
            onToggleShowAll={() => setShowAllSynergies(!showAllSynergies)}
            hasMore={
              hero.relations.filter(
                (relation) => relation.type === RelationType.synergies
              ).length > 5
            }
          />
        </div>
      </TabsContent>
      <TabsContent value="جزئیات">
        <Card className="bg-charcoal/80 border-white/10 p-8">
          <p className="text-center text-muted-foreground">
            جزئیات هیرو به زودی...
          </p>
        </Card>
      </TabsContent>
      <TabsContent value="ساختار">
        <Card className="bg-charcoal/80 border-white/10 p-8">
          <p className="text-center text-muted-foreground">
            ساختار هیرو به زودی...
          </p>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

interface MatchupColumnProps {
  title: string;
  icon: React.ReactNode;
  heroes: Relation[];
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

  return (
    <Card className="bg-charcoal/80 border-white/10 shadow-soft overflow-hidden p-2 py-6">
      {/* Header */}
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={cn("p-1.5 rounded", colors.iconBg)}>
              <div className={colors.iconColor}>{icon}</div>
            </div>
            <CardTitle className="text-base font-bold text-foreground">
              {title}
            </CardTitle>
          </div>
          <Select dir="rtl" value={sortValue} onValueChange={onSortChange}>
            <SelectTrigger className="w-[140px] h-8 text-xs bg-background/50 border-white/10">
              <SelectValue placeholder="بر اساس امتیاز" />
            </SelectTrigger>
            <SelectContent className="bg-charcoal border-white/10">
              <SelectItem value="score" className="text-silver hover:text-teal">
                بر اساس امتیاز
              </SelectItem>
              <SelectItem value="name" className="text-silver hover:text-teal">
                بر اساس نام
              </SelectItem>
              <SelectItem value="tier" className="text-silver hover:text-teal">
                بر اساس سطح
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      {/* Hero List */}
      <CardContent className="space-y-1 p-1.5">
        {heroes.map((hero) => (
          <Item
            size="sm"
            key={hero.id}
            variant="outline"
            className="bg-background/50 hover:bg-background/70"
          >
            <ItemMedia>
              <Avatar className="size-14">
                <AvatarImage
                  src={hero.img_src || "/placeholder.svg"}
                  className="rounded-full object-cover border border-white/20"
                />
                <AvatarFallback>{hero.hero_name.charAt(0)}</AvatarFallback>
              </Avatar>
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{hero.hero_name}</ItemTitle>
              <ItemDescription>امتیاز: {hero.weighted_score}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <div
                className={cn(
                  "px-1.5 py-0.5 rounded text-[10px] font-bold text-white",
                  colors.tierBg(hero.tier as string)
                )}
              >
                {hero.tier}
              </div>
            </ItemActions>
            <ItemFooter>
              <Progress value={(hero.weighted_score! / 10) * 100} />
            </ItemFooter>
          </Item>
        ))}
      </CardContent>

      {/* Show All Button */}
      {hasMore && (
        <CardFooter>
          <Button
            variant="outline"
            className="w-full text-primary hover:text-primary/80 hover:bg-primary/10 cursor-pointer"
            onClick={onToggleShowAll}
          >
            {showAll ? "نمایش کمتر" : "نمایش همه"}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
