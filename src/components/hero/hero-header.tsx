import type { HeroDetail } from "@/types";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "../ui/button";

interface HeroHeaderProps {
  hero: HeroDetail;
}

export function HeroHeader({ hero }: HeroHeaderProps) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-charcoal/80 border border-white/10 p-6 shadow-soft backdrop-blur-sm">
      <Button asChild variant="customsecondary" className="absolute top-6 left-6 w-fit shadow-md">
        <Link href="/hero-tier">
          <span className="text-sm text-primary hover:text-primary/80 transition-colors">لیست هیروها</span>
          <ArrowLeft className="h-4 w-4 mr-1" />
        </Link>
      </Button>
      <div className="flex flex-col md:flex-row items-start gap-6">
        <div className="shrink-0 relative">
          <div className="absolute -inset-1 bg-linear-to-br from-cyan-500/30 via-blue-500/30 to-purple-600/30 rounded-full opacity-60 blur-lg" />
          <img
            src={hero.img_src || "/placeholder.svg"}
            alt={hero.hero_name}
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
                  <span className="text-primary font-medium min-w-[80px]">
                    نقش‌ها:
                  </span>
                  <span className="text-foreground">
                    {hero.role?.join(", ")}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-primary font-medium min-w-[80px]">
                    مسیر‌ها:
                  </span>
                  <span className="text-foreground">
                    {hero.lane?.join(", ")}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-primary font-medium min-w-[80px]">
                    ویژگی‌ها:
                  </span>
                  <span className="text-foreground">
                    {hero.speciality?.join(", ")}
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
