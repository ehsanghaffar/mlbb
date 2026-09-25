import { Avatar, AvatarImage, AvatarFallback } from "@mlbb/ui/components/avatar";
import { Crown, Zap, ChevronLeft, Star } from "lucide-react";
import { Button } from "@mlbb/ui/components/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@mlbb/ui/components/card";
import type { HomeTopTierHeroDto } from "@mlbb/api-client/contracts";
import Link from "next/link";
import { Badge } from "@mlbb/ui/components/badge";

interface TopTiersHeroesCardProps {
  heroes: HomeTopTierHeroDto[];
}

// Tier badge colors
const tierColors: Record<string, string> = {
  SS: "bg-gradient-to-r from-amber-400 to-yellow-500 text-black",
  S: "bg-gradient-to-r from-cyan-400 to-cyan-500 text-black",
  A: "bg-gradient-to-r from-purple-400 to-purple-500 text-white",
  B: "bg-gradient-to-r from-blue-400 to-blue-500 text-white",
  C: "bg-gradient-to-r from-slate-400 to-slate-500 text-white",
  D: "bg-gradient-to-r from-red-400 to-red-500 text-white",
};

export default function TopTiersHeroesCard({ heroes }: TopTiersHeroesCardProps) {
  const topHeroes = heroes.slice(0, 6);

  return (
    <Card className="group relative col-span-1 md:col-span-2 overflow-hidden rounded-2xl border border-white/10 bg-linear-to-br from-slate-900/80 via-slate-900/60 to-cyan-950/40 backdrop-blur-xl transition-all duration-500 hover:border-cyan-500/40 hover:shadow-lg hover:shadow-cyan-500/10">
      {/* Animated background effects */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute -inset-e-20 -top-20 h-40 w-40 rounded-full bg-cyan-500/20 blur-3xl transition-all duration-700 group-hover:bg-cyan-500/30" />
        <div className="absolute -bottom-10 -inset-s-10 h-32 w-32 rounded-full bg-blue-500/15 blur-2xl transition-all duration-700 group-hover:bg-blue-500/25" />
      </div>

      <CardHeader className="relative z-10 pb-2">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-cyan-500 to-cyan-600 shadow-lg shadow-cyan-500/30">
                <Crown className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold text-white md:text-2xl">
                  هیروهای <span className="gradient-text-cyan">متا</span>
                </CardTitle>
                <CardDescription className="text-xs text-muted-foreground">
                  قوی‌ترین هیروهای پچ فعلی
                </CardDescription>
              </div>
            </div>
          </div>
          <Badge variant="outline" className="border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
            <Star className="me-1 h-3 w-3" />
            Tier S+
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="relative z-10 pb-4">
        {/* Hero Grid */}
        <div className="flex gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-6 sm:overflow-visible sm:pb-0">
          {topHeroes.map((hero, i) => (
            <Link
              key={hero.id ?? i}
              href={`/heroes/${hero.hero_name}`}
              className="group/hero flex min-w-24 shrink-0 flex-col items-center gap-2 rounded-xl border border-white/5 bg-white/5 p-3 transition-all duration-300 hover:border-cyan-500/30 hover:bg-white/10 sm:min-w-0"
            >
              <div className="relative">
                <Avatar className="h-14 w-14 rounded-full border-2 border-cyan-500/30 ring-2 ring-cyan-500/10 transition-all duration-300 group-hover/hero:border-cyan-400 group-hover/hero:ring-cyan-500/30 md:h-16 md:w-16">
                  <AvatarImage
                    src={hero.img_src}
                    alt={`${hero.hero_name} - Mobile Legends Tier ${hero.tier} hero`}
                    className="rounded-xl object-cover"
                  />
                  <AvatarFallback className="rounded-xl bg-linear-to-br from-cyan-600 to-cyan-900 text-sm text-white">
                    {hero.hero_name[0]}
                  </AvatarFallback>
                </Avatar>
                {/* Tier badge */}
                <span
                  className={`absolute -bottom-1 -inset-e-1 flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-bold shadow-md ${tierColors[hero.tier] || tierColors.B}`}
                >
                  {hero.tier}
                </span>
              </div>
              <span className="w-full truncate text-center text-[11px] font-medium text-white/80 transition-colors group-hover/hero:text-cyan-300">
                {hero.hero_name}
              </span>
              {/* Hero score */}
              <div className="flex items-center gap-1">
                <Zap className="h-3 w-3 text-amber-400" />
                <span className="text-[10px] font-bold text-amber-400">
                  {hero.score.toFixed(1)}
                </span>
              </div>
            </Link>
          ))}
        </div>

      </CardContent>

      <CardFooter>
        <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
        <Button
          className="group/btn w-full rounded-xl bg-linear-to-r from-cyan-500 to-cyan-600 py-3 font-semibold text-white shadow-lg shadow-cyan-500/25 transition-all hover:from-cyan-600 hover:to-cyan-700 hover:shadow-xl hover:shadow-cyan-500/30"
          asChild
        >
          <Link href="/hero-tier" className="flex items-center justify-center gap-2">
            <span>مشاهده همه رده‌بندی‌ها</span>
            <ChevronLeft className="h-4 w-4 transition-transform rtl:rotate-180 group-hover/btn:-translate-x-1 rtl:group-hover/btn:translate-x-1" />
          </Link>
        </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
