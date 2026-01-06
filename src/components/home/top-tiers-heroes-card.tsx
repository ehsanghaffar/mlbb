import { Avatar, AvatarImage, AvatarFallback } from "@radix-ui/react-avatar";
import { Zap } from "lucide-react";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { TopTierHero } from "@/types/mlbb.io";
import Link from "next/link";

interface TopTiersHeroesCardProps {
  heroes: TopTierHero[];
}

export default function TopTiersHeroesCard({ heroes }: TopTiersHeroesCardProps) {
  return (
    <Card className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl hover:border-cyan-500/30 transition-all duration-300 group overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl group-hover:blur-3xl transition-all" />
      <CardHeader className="relative z-10">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl md:text-2xl font-bold gradient-text-cyan">
              رده‌بندی هیروها
            </CardTitle>
            <CardDescription className="text-muted-foreground text-sm mt-2">
              متای فعلی و هیروهای برتر
            </CardDescription>
          </div>
          <Zap className="h-6 w-6 text-cyan-400 shrink-0" />
        </div>
      </CardHeader>

      <CardContent className="relative z-10 pb-4">
        <div className="flex gap-2 overflow-x-auto snap-x">
          {heroes.slice(0, 8).map((hero, i) => (
            <div key={(hero as any).id ?? i} className="flex flex-col items-center gap-1.5">
              <Avatar className="size-12 md:size-14 border-2 border-primary/30 rounded-full">
                <AvatarImage src={hero.img_src} alt={hero.hero_name} />
                <AvatarFallback className="bg-linear-to-br from-cyan-600 to-cyan-900 text-white text-xs">
                  {hero.hero_name[0]}
                </AvatarFallback>
              </Avatar>
              <span className="text-[10px] md:text-[11px] text-muted-foreground text-center w-14 truncate">
                {hero.hero_name}
              </span>
            </div>
          ))}
        </div>
      </CardContent>

      <CardFooter className="relative z-10 mt-auto">
        <Button
          className="w-full h-11 bg-linear-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white rounded-lg font-semibold transition-all shadow-soft hover:shadow-soft-lg"
          asChild
        >
          <Link href="/hero-tier" className="w-full">
            فهرست کامل
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
