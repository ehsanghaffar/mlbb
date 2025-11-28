import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "../ui/button";
import { Hero } from "../../../generated/prisma/client";

interface HeroHeaderProps {
  hero: Hero;
}

export function HeroHeader({ hero }: HeroHeaderProps) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-charcoal/80 border border-white/10 p-6 shadow-soft backdrop-blur-sm">
      <Button
        asChild
        className="absolute bottom-auto top-4 left-4 sm:w-auto rounded-lg border border-white/15 bg-background/40 px-5 py-2.5 text-foreground/90 shadow-xs hover:border-primary/40 hover:bg-white/5 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <Link href="/hero-tier">
          <span className="text-sm text-white font-semibold text-shadow-neutral-900 text-shadow-xs">
            لیست هیروها
          </span>
          <ArrowLeft color="white" className="size-4" />
        </Link>
      </Button>
      <div className="flex flex-col md:flex-row items-start gap-6">
        <div className="shrink-0 relative">
          <div className="absolute -inset-1 bg-linear-to-br from-cyan-500/30 via-blue-500/30 to-purple-600/30 rounded-full opacity-60 blur-lg" />
          <img
            src={hero.img_src || "/placeholder.svg"}
            alt={hero.hero_name || "Hero Image"}
            className="relative h-32 w-32 md:h-40 md:w-40 rounded-full border-2 border-white/20 object-cover shadow-2xl"
          />
          <div
            className="absolute top-2 left-2 px-2.5 py-1 rounded-md font-bold text-sm shadow-lg"
            style={{
              backgroundColor:
                hero.tier === "SS"
                  ? "#a855f7"
                  : hero.tier === "S"
                  ? "#ef4444"
                  : hero.tier === "A"
                  ? "#f97316"
                  : hero.tier === "B"
                  ? "#3b82f6"
                  : hero.tier === "C"
                  ? "#10b981"
                  : "#64748b",
              color: "#ffffff",
            }}
          >
            {hero.tier}
          </div>
        </div>

        <div className="flex-1 space-y-4 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3 flex-1">
              <h1 className="text-4xl md:text-5xl font-bold text-foreground text-balance">
                {hero.hero_name}
              </h1>

              <div className="flex items-baseline gap-2">
                <span className="text-sm text-muted-foreground">امتیاز:</span>
                <span className="text-2xl font-bold text-primary">
                  {hero.score?.toLocaleString("fa-IR")}
                </span>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-primary font-medium min-w-20">
                    نقش‌ها:
                  </span>
                  <span className="text-foreground">
                    {hero.role?.toString()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-primary font-medium min-w-20">
                    مسیر‌ها:
                  </span>
                  <span className="text-foreground">
                    {hero.lane?.toString()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-primary font-medium min-w-20">
                    ویژگی‌ها:
                  </span>
                  <span className="text-foreground">
                    {hero.speciality?.toString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
