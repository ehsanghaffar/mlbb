"use client";

import { Star, ArrowRight, ChevronLeft, Crown, Sword } from "lucide-react";

import { Button } from "@mlbb/ui/components/button";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@mlbb/ui/components/card";
import { Badge } from "@mlbb/ui/components/badge";

interface FeatureCardProps {
  title: string;
  description: string;
  actionLabel?: string;
}

export function QuickStats({
  title,
  description,
  actionLabel,
}: FeatureCardProps) {
  return (
    <Card className="group relative col-span-1 md:col-span-1 overflow-hidden rounded-2xl border border-white/10 bg-linear-to-br from-slate-900/80 via-slate-900/60 to-cyan-950/40 backdrop-blur-xl transition-all duration-500 hover:border-cyan-500/40 hover:shadow-lg hover:shadow-cyan-500/10">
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
                <Sword className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold text-white md:text-2xl">
                  {title}
                </CardTitle>
                <CardDescription className="text-xs text-muted-foreground">
                  {description}
                </CardDescription>
              </div>
            </div>
          </div>
          <Badge variant="outline" className="border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
            <Star className="me-1 h-3 w-3" />
          </Badge>
        </div>
      </CardHeader>

      <CardContent className=" z-10 pb-4">
        <div className="flex flex-col items-start gap-4">
          <p className="text-2xl font-bold flex-1">
            حریفت کیه؟ <span className="gradient-text-cyan">کانترشو پیدا کن</span>
          </p>
          <p>
          هیروی حریف رو انتخاب کن و بهترین انتخاب برای مقابله باهاش رو پیدا کن.
          </p>
        </div>
      </CardContent>

      <CardFooter>
        <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
        <Button
          className="group/btn w-full rounded-xl bg-linear-to-r from-cyan-500 to-cyan-600 py-3 font-semibold text-white shadow-lg shadow-cyan-500/25 transition-all hover:from-cyan-600 hover:to-cyan-700 hover:shadow-xl hover:shadow-cyan-500/30"
          asChild
        >
          <Link href="/counter-pick" className="flex items-center justify-center gap-2">
            <span>{actionLabel}</span>
            <ChevronLeft className="h-4 w-4 transition-transform rtl:rotate-180 group-hover/btn:-translate-x-1 rtl:group-hover/btn:translate-x-1" />
          </Link>
        </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
