"use client";

import { Users } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import Link from "next/link";
import { HeroModel } from "@/types/prisma";
import { use } from "react";
import { ComingSoonOverlay } from "./coming-soon-overlay";

export function FeatureCards({
  metaHeros,
}: {
  metaHeros: Promise<HeroModel[]>;
}) {
  const allMetaHeros = use(metaHeros);

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {/* Hero Tier List Card */}
      <Card className="relative overflow-hidden bg-linear-to-br from-[#701a75] to-[#3b0764] border-border">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#a855f7]/10 rounded-full blur-3xl" />

        <CardHeader className="relative z-10">
          <CardTitle className="font-bold bg-linear-to-r from-[#e879f9] to-[#c026d3] bg-clip-text text-transparent text-2xl">
            {"رده‌بندی هیروها"}
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            {
              "متای فعلی و هیروهای برتر را بررسی کنید."
            }
          </CardDescription>
        </CardHeader>

        <CardContent className="relative z-10">
          <div className="flex gap-2">
            {allMetaHeros.map((hero, i) => (
              <div
                key={i}
                className="flex flex-col items-center gap-1"
              >
                <Avatar className="h-12 w-12 border-2 border-[#c026d3]/50">
                  <AvatarImage
                    src={hero.imgSrc}
                    alt={hero.heroName}
                  />
                  <AvatarFallback className="bg-linear-to-br from-[#c026d3] to-[#86198f] text-white text-xs">
                    {hero.heroName[0]}
                  </AvatarFallback>
                </Avatar>
                <span className="text-[10px] text-muted-foreground">
                  {hero.heroName}
                </span>
              </div>
            ))}
          </div>
        </CardContent>

        <CardFooter className="relative z-10">
          <Button className="w-full bg-[#a855f7] hover:bg-[#9333ea]">
            <Link
              href="/hero-tier"
              className="w-full"
            >
              {"مشاهده فهرست کامل"}
            </Link>
          </Button>
        </CardFooter>
      </Card>
      {/* Counter Pick Card */}
      <Card className="relative overflow-hidden bg-linear-to-br from-[#1e3a5f] to-[#0f1c2e] border-border">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#3b82f6]/10 rounded-full blur-3xl" />
        <ComingSoonOverlay text="بزودی" description="پیشنهاد هیرو برای کانتر کردن هیرو دشمن" />

        <CardHeader className="relative z-10">
          <CardTitle className="font-bold bg-linear-to-r from-[#60a5fa] to-[#3b82f6] bg-clip-text text-transparent text-2xl">
            {"ضدپیک (Counter Pick)"}
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            {
              "پیشنهاد هیرو برای کانتر کردن هیرو دشمن"
            }
          </CardDescription>
        </CardHeader>

        <CardContent className="relative z-10">
          <div className="flex gap-2">
            {[
              "Granger",
              "Hanabi",
              "Vexana",
              "Bane",
              "Alucard",
            ].map((hero, i) => (
              <div
                key={i}
                className="flex flex-col items-center gap-1"
              >
                <Avatar className="h-12 w-12 border-2 border-[#3b82f6]/50">
                  <AvatarFallback className="bg-linear-to-br from-[#3b82f6] to-[#1e40af] text-white text-xs">
                    {hero[0]}
                  </AvatarFallback>
                </Avatar>
                <span className="text-[10px] text-muted-foreground">
                  {hero}
                </span>
              </div>
            ))}
          </div>
        </CardContent>

        <CardFooter className="relative z-10">
          <Button
            className="w-full bg-[#3b82f6] hover:bg-[#2563eb]"
            disabled
          >
            امتحان ضدپیک
          </Button>
        </CardFooter>
      </Card>

      {/* Matchup Prediction Card */}
      <Card className="relative overflow-hidden bg-linear-to-br from-[#0f766e] to-[#134e4a] border-border">
        <div className="absolute top-0 right-0 w-48 h-48 bg-teal/10 rounded-full blur-3xl" />
        <ComingSoonOverlay text="بزودی" description="ترکیب تیم‌ها را تحلیل کنید" />

        <CardHeader className="relative z-10">
          <CardTitle className="font-bold bg-linear-to-r from-[#5eead4] to-[#2dd4bf] bg-clip-text text-transparent text-2xl">
            {"پیش‌بینی مسابقه"}
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            {
              "ترکیب تیم‌ها را تحلیل کنید و برنده را پیش‌بینی کنید."
            }
          </CardDescription>
        </CardHeader>

        <CardContent className="relative z-10">
          <div className="flex items-center justify-center gap-6">
            <div className="text-center">
              <Users className="h-12 w-12 text-[#3b82f6] mx-auto mb-2" />
              <span className="text-xs text-[#3b82f6] font-semibold">
                Team A
              </span>
            </div>
            <span className="text-2xl font-bold text-muted-foreground">
              VS
            </span>
            <div className="text-center">
              <Users className="h-12 w-12 text-[#ef4444] mx-auto mb-2" />
              <span className="text-xs text-[#ef4444] font-semibold">
                Team B
              </span>
            </div>
          </div>
        </CardContent>

        <CardFooter className="relative z-10">
          <Button
            className="w-full bg-teal hover:bg-[#0d9488]"
            disabled
          >
            تحلیل مسابقه{" "}
          </Button>
        </CardFooter>
      </Card>

      {/* Hero Statistics Card */}
      <Card className="relative overflow-hidden bg-linear-to-br from-[#1e293b] to-[#0f172a] border-border">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#f97316]/10 rounded-full blur-3xl" />
        <ComingSoonOverlay text="بزودی" description="عملکرد دقیق هیروها را بررسی کنید" />

        <CardHeader className="relative z-10">
          <CardTitle className="font-bold bg-linear-to-r from-[#fb923c] to-[#f97316] bg-clip-text text-transparent text-2xl">
            {"آمار هیروها"}
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            {
              "عملکرد دقیق قهرمان‌ها را بررسی کنید."
            }
          </CardDescription>
        </CardHeader>

        <CardContent className="relative z-10 space-y-2">
          <div className="grid grid-cols-3 gap-2 text-xs font-semibold text-[#fb923c] pb-2 border-b border-border">
            <span>{"هیرو"}</span>
            <span>{"درصد برد"}</span>
            <span>{"درصد پیک"}</span>
          </div>
          {[
            {
              name: "Natan",
              winRate: "57.04%",
              pickRate: "1.30%",
            },
            {
              name: "Irithel",
              winRate: "56.39%",
              pickRate: "1.12%",
            },
            {
              name: "Lolita",
              winRate: "55.87%",
              pickRate: "0.24%",
            },
          ].map((hero, i) => (
            <div
              key={i}
              className="grid grid-cols-3 gap-2 text-xs text-muted-foreground"
            >
              <span className="text-foreground">
                {hero.name}
              </span>
              <span>{hero.winRate}</span>
              <span>{hero.pickRate}</span>
            </div>
          ))}
        </CardContent>

        <CardFooter className="relative z-10">
          <Button
            className="w-full bg-linear-to-r from-[#fb923c] to-[#f97316] hover:opacity-90"
            disabled
          >
            مشاهده همه آمارها
          </Button>
        </CardFooter>
      </Card>

      {/* Item Builds Card */}
      <Card className="relative overflow-hidden bg-linear-to-br from-[#4c1d95] to-[#2e1065] border-border">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#a855f7]/10 rounded-full blur-3xl" />
        <ComingSoonOverlay text="بزودی" description="بیلدهای بهینه برای هیرو را بسازید و بررسی کنید." />

        <CardHeader className="relative z-10">
          <CardTitle className="text-3xl font-bold bg-linear-to-r from-[#d8b4fe] to-[#c084fc] bg-clip-text text-transparent">
            {"بیلد آیتم‌ها"}
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            {
              "بیلدهای بهینه برای هیرو را بسازید و بررسی کنید."
            }
          </CardDescription>
        </CardHeader>

        <CardContent className="relative z-10">
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 10 }).map(
              (_, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-lg bg-linear-to-br from-[#7c3aed] to-[#5b21b6] border border-[#7c3aed]/50"
                />
              )
            )}
          </div>
        </CardContent>

        <CardFooter className="relative z-10">
          <Button
            className="w-full bg-[#7c3aed] hover:bg-[#6d28d9]"
            disabled
          >
            بررسی بیلد آیتم‌ها
          </Button>
        </CardFooter>
      </Card>

      {/* Hero Synergy Card */}
      <Card className="relative overflow-hidden bg-linear-to-br from-[#065f46] to-[#064e3b] border-border">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#10b981]/10 rounded-full blur-3xl" />
        <ComingSoonOverlay text="بزودی" description="هیروهای مناسب برای ترکیب تیم خود را پیدا کنید." />

        <CardHeader className="relative z-10">
          <CardTitle className="font-bold bg-linear-to-r from-[#6ee7b7] to-[#34d399] bg-clip-text text-transparent text-2xl">
            {"ترکیب(هم افزایی) هیروها"}
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            {
              "هیروهای مناسب برای ترکیب تیم خود را پیدا کنید."
            }
          </CardDescription>
        </CardHeader>

        <CardContent className="relative z-10">
          <div className="flex gap-2">
            {[
              "Granger",
              "Hanabi",
              "Vexana",
              "Bane",
              "Alucard",
            ].map((hero, i) => (
              <div
                key={i}
                className="flex flex-col items-center gap-1"
              >
                <Avatar className="h-12 w-12 border-2 border-[#10b981]/50">
                  <AvatarFallback className="bg-linear-to-br from-[#10b981] to-[#059669] text-white text-xs">
                    {hero[0]}
                  </AvatarFallback>
                </Avatar>
                <span className="text-[10px] text-muted-foreground">
                  {hero}
                </span>
              </div>
            ))}
          </div>
        </CardContent>

        <CardFooter className="relative z-10">
          <Button
            className="w-full bg-[#10b981] hover:bg-[#059669]"
            disabled
          >
            امتحان هم‌افزایی هیروها
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
