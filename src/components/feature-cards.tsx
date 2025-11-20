"use client";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { HeroModel } from "@/types/prisma";
import { use } from "react";
import { ComingSoonOverlay } from "./coming-soon-overlay";

export function FeatureCards({ metaHeros }: { metaHeros: Promise<HeroModel[]> }) {
  const allMetaHeros = use(metaHeros);

  return (
    <section className="space-y-4">

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6 auto-rows-fr">
      {/* Hero Tier List Card */}
      <Card className="relative flex flex-col overflow-hidden bg-linear-to-br from-slate-900 via-slate-900 to-slate-950 border-white/10 hover:border-primary/40 hover:bg-slate-900/90 transition-all shadow-soft group">
        <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full blur-3xl" />
        <CardHeader className="relative z-10 pb-3 space-y-1.5">
          <CardTitle className="font-bold text-lg md:text-xl bg-linear-to-r from-cyan-300 to-cyan-400 bg-clip-text text-transparent">
            {"رده‌بندی هیروها"}
          </CardTitle>
          <CardDescription className="text-muted-foreground text-xs md:text-sm">
            {"متای فعلی و هیروهای برتر را بررسی کنید."}
          </CardDescription>
        </CardHeader>

        <CardContent className="relative z-10 pb-4">
          <div className="flex gap-2 flex-wrap">
            {allMetaHeros.slice(0, 4).map((hero, i) => (
              <div key={(hero as any).id ?? i} className="flex flex-col items-center gap-1.5">
                <Avatar className="h-10 w-10 md:h-12 md:w-12 border-2 border-primary/30 shadow-glow-cyan transition-transform duration-200 group-hover:-translate-y-0.5">
                  <AvatarImage src={hero.imgSrc} alt={hero.heroName} />
                  <AvatarFallback className="bg-linear-to-br from-cyan-600 to-cyan-900 text-white text-xs">
                    {hero.heroName[0]}
                  </AvatarFallback>
                </Avatar>
                <span className="text-[10px] md:text-[11px] text-muted-foreground text-center w-14 truncate">
                  {hero.heroName}
                </span>
              </div>
            ))}
          </div>
        </CardContent>

        <CardFooter className="relative z-10 mt-auto">
          <Button
            className="w-full rounded-lg text-sm font-semibold transition-all bg-primary hover:bg-primary/90 text-primary-foreground shadow-soft hover:shadow-soft-lg"
            asChild
          >
            <Link href="/hero-tier" className="w-full">
              فهرست کامل
            </Link>
          </Button>
        </CardFooter>
      </Card>

      {/* Blog  */}
      <Card className="relative flex flex-col overflow-hidden bg-linear-to-br from-slate-900 via-slate-900 to-slate-950 border-white/10 hover:border-primary/40 hover:bg-slate-900/90 transition-all shadow-soft">
        <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full blur-3xl" />

        <CardHeader className="relative z-10 pb-3 space-y-1.5">
          <CardTitle className="font-bold text-lg md:text-xl bg-linear-to-r from-cyan-300 to-cyan-400 bg-clip-text text-transparent">
            وبلاگ بازی
          </CardTitle>
          <CardDescription className="text-muted-foreground text-xs md:text-sm">
            جدیدترین راهنماها، استراتژی‌ها و تحلیل‌های بازی
          </CardDescription>
        </CardHeader>

        <CardContent className="relative z-10 pb-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 md:h-11 md:w-11 border-2 border-primary/30 shadow-glow-cyan">
              <AvatarImage
                src="/gaming-avatar-1.jpg"
                alt="mobile legends blog post"
              />
              <AvatarFallback className="bg-linear-to-br from-cyan-600 to-cyan-900 text-white text-xs">
                B
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-sm font-semibold text-foreground line-clamp-2">
                استراتژی‌های برتر برای رنک بالا
              </h3>
              <p className="text-xs text-muted-foreground">
                منتشر شده در 15 ژوئن 2025
              </p>
            </div>
          </div>
        </CardContent>

        <CardFooter className="relative z-10 mt-auto">
          <Button
            className="w-full rounded-lg text-sm font-semibold transition-all bg-primary hover:bg-primary/90 text-primary-foreground shadow-soft hover:shadow-soft-lg"
            asChild
          >
            <Link href="/blog" className="w-full">
            دیدن مقالات وبلاگ
            </Link>
          </Button>
        </CardFooter>
      </Card>

      {/* Counter Pick Card */}
      <Card className="relative flex flex-col overflow-hidden bg-linear-to-br from-slate-900 via-slate-900 to-slate-950 border-white/10 hover:border-accent/40 hover:bg-slate-900/90 transition-all shadow-soft">
        <div className="absolute top-0 right-0 w-40 h-40 bg-accent/5 rounded-full blur-3xl" />
        <ComingSoonOverlay text="بزودی" description="پیشنهاد هیرو برای کانتر کردن هیرو دشمن" />

        <CardHeader className="relative z-10 pb-3 space-y-1.5">
          <CardTitle className="font-bold text-lg md:text-xl bg-linear-to-r from-purple-300 to-purple-400 bg-clip-text text-transparent">
            ضدپیک (Counter Pick)
          </CardTitle>
          <CardDescription className="text-muted-foreground text-xs md:text-sm">
            پیشنهاد هیرو برای کانتر کردن هیرو دشمن
          </CardDescription>
        </CardHeader>

        <CardContent className="relative z-10 pb-4">
          <div className="flex gap-2 flex-wrap">
            {["Granger", "Hanabi", "Vexana", "Bane", "Alucard"].map((hero, i) => (
              <div key={i} className="flex flex-col items-center gap-1.5">
                <Avatar className="h-10 w-10 md:h-12 md:w-12 border-2 border-accent/30 shadow-glow-purple transition-transform duration-200 group-hover:-translate-y-0.5">
                  <AvatarFallback className="bg-linear-to-br from-purple-600 to-purple-900 text-white text-xs">
                    {hero[0]}
                  </AvatarFallback>
                </Avatar>
                <span className="text-[10px] md:text-[11px] text-muted-foreground text-center w-14 truncate">
                  {hero}
                </span>
              </div>
            ))}
          </div>
        </CardContent>

        <CardFooter className="relative z-10 mt-auto">
          <Button
            className="w-full rounded-lg text-sm font-semibold transition-all bg-accent hover:bg-accent/90 text-accent-foreground shadow-soft hover:shadow-soft-lg"
            disabled
          >
            امتحان ضدپیک
          </Button>
        </CardFooter>
      </Card>



      {/* Hero Statistics Card */}
      <Card className="relative flex flex-col overflow-hidden bg-linear-to-br from-slate-900 via-slate-900 to-slate-950 border-white/10 hover:border-amber-500/40 hover:bg-slate-900/90 transition-all shadow-soft">
        <div className="absolute top-0 right-0 w-40 h-40 bg-amber-500/5 rounded-full blur-3xl" />
        <ComingSoonOverlay text="بزودی" description="عملکرد دقیق هیروها را بررسی کنید" />

        <CardHeader className="relative z-10 pb-3 space-y-1.5">
          <CardTitle className="font-bold text-lg md:text-xl bg-linear-to-r from-amber-300 to-amber-400 bg-clip-text text-transparent">
            آمار هیروها
          </CardTitle>
          <CardDescription className="text-muted-foreground text-xs md:text-sm">
            عملکرد دقیق قهرمان‌ها را بررسی کنید.
          </CardDescription>
        </CardHeader>

        <CardContent className="relative z-10 space-y-3 pb-4">
          <div className="grid grid-cols-3 gap-2 text-[11px] md:text-xs font-semibold text-amber-400 pb-3 border-b border-white/10">
            <span>هیرو</span>
            <span>درصد برد</span>
            <span>درصد پیک</span>
          </div>
          {[
            { name: "Natan", winRate: "57.04%", pickRate: "1.30%" },
            { name: "Irithel", winRate: "56.39%", pickRate: "1.12%" },
            { name: "Lolita", winRate: "55.87%", pickRate: "0.24%" },
          ].map((hero, i) => (
            <div key={i} className="grid grid-cols-3 gap-2 text-[11px] md:text-xs text-muted-foreground">
              <span className="text-foreground font-medium truncate">{hero.name}</span>
              <span>{hero.winRate}</span>
              <span>{hero.pickRate}</span>
            </div>
          ))}
        </CardContent>

        <CardFooter className="relative z-10 mt-auto">
          <Button
            className="w-full rounded-lg text-sm font-semibold transition-all bg-linear-to-r from-amber-600 to-amber-700 hover:opacity-95 text-white shadow-soft hover:shadow-soft-lg"
            disabled
          >
            مشاهده همه آمارها
          </Button>
        </CardFooter>
      </Card>

      {/* Item Builds Card */}
      <Card className="relative flex flex-col overflow-hidden bg-linear-to-br from-slate-900 via-slate-900 to-slate-950 border-white/10 hover:border-indigo-500/40 hover:bg-slate-900/90 transition-all shadow-soft">
        <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/5 rounded-full blur-3xl" />
        <ComingSoonOverlay
          text="بزودی"
          description="بیلدهای بهینه برای هیرو را بسازید و بررسی کنید."
        />

        <CardHeader className="relative z-10 pb-3 space-y-1.5">
          <CardTitle className="font-bold text-lg md:text-xl bg-linear-to-r from-indigo-300 to-indigo-400 bg-clip-text text-transparent">
            بیلد آیتم‌ها
          </CardTitle>
          <CardDescription className="text-muted-foreground text-xs md:text-sm">
            بیلدهای بهینه برای هیرو را بسازید و بررسی کنید.
          </CardDescription>
        </CardHeader>

        <CardContent className="relative z-10 pb-4">
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square rounded-lg bg-linear-to-br from-indigo-600/30 to-indigo-800/30 border border-indigo-500/20 hover:border-indigo-500/50 transition-colors"
              />
            ))}
          </div>
        </CardContent>

        <CardFooter className="relative z-10 mt-auto">
          <Button
            className="w-full rounded-lg text-sm font-semibold transition-all bg-indigo-600 hover:bg-indigo-700 text-white shadow-soft hover:shadow-soft-lg"
            disabled
          >
            بررسی بیلد آیتم‌ها
          </Button>
        </CardFooter>
      </Card>

      {/* Hero Synergy Card */}
      <Card className="relative flex flex-col overflow-hidden bg-linear-to-br from-slate-900 via-slate-900 to-slate-950 border-white/10 hover:border-emerald-500/40 hover:bg-slate-900/90 transition-all shadow-soft">
        <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/5 rounded-full blur-3xl" />
        <ComingSoonOverlay
          text="بزودی"
          description="هیروهای مناسب برای ترکیب تیم خود را پیدا کنید."
        />

        <CardHeader className="relative z-10 pb-3 space-y-1.5">
          <CardTitle className="font-bold text-lg md:text-xl bg-linear-to-r from-emerald-300 to-emerald-400 bg-clip-text text-transparent">
            ترکیب(هم افزایی) هیروها
          </CardTitle>
          <CardDescription className="text-muted-foreground text-xs md:text-sm">
            هیروهای مناسب برای ترکیب تیم خود را پیدا کنید.
          </CardDescription>
        </CardHeader>

        <CardContent className="relative z-10 pb-4">
          <div className="flex gap-2 flex-wrap">
            {["Granger", "Hanabi", "Vexana", "Bane", "Alucard"].map((hero, i) => (
              <div key={i} className="flex flex-col items-center gap-1.5">
                <Avatar className="h-10 w-10 md:h-12 md:w-12 border-2 border-emerald-600/30 shadow-glow-cyan transition-transform duration-200 group-hover:-translate-y-0.5">
                  <AvatarFallback className="bg-linear-to-br from-emerald-600 to-emerald-900 text-white text-xs">
                    {hero[0]}
                  </AvatarFallback>
                </Avatar>
                <span className="text-[10px] md:text-[11px] text-muted-foreground text-center w-14 truncate">
                  {hero}
                </span>
              </div>
            ))}
          </div>
        </CardContent>

        <CardFooter className="relative z-10 mt-auto">
          <Button
            className="w-full rounded-lg text-sm font-semibold transition-all bg-emerald-600 hover:bg-emerald-700 text-white shadow-soft hover:shadow-soft-lg"
            disabled
          >
            امتحان هم‌افزایی هیروها
          </Button>
        </CardFooter>
      </Card>
      </div>
    </section>
  );
}
