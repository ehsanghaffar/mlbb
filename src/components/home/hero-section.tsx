"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sparkles, Zap, Target, TrendingUp } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative w-full overflow-hidden">
      {/* Animated background gradients */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 start-1/4 h-72 w-72 animate-pulse rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="absolute top-10 end-1/4 h-64 w-64 animate-pulse rounded-full bg-purple-500/15 blur-3xl delay-1000" />
        <div className="absolute bottom-0 start-1/3 h-56 w-56 animate-pulse rounded-full bg-blue-500/10 blur-3xl delay-500" />
      </div>

      {/* Main hero content */}
      <div className="relative mx-auto max-w-4xl text-center">
        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 backdrop-blur-sm">
          <Sparkles className="h-4 w-4 text-cyan-400" />
          <span className="text-xs font-medium text-cyan-300">آپدیت فصل ۳۹ - متا جدید</span>
        </div>

        {/* Main heading */}
        <h1 className="mb-6 font-black text-3xl md:text-4xl lg:text-5xl leading-tight">
          <span className="bg-linear-to-b from-white via-white to-white/60 bg-clip-text text-transparent">
            مرجع تخصصی
          </span>
          {" "}
          <span className="bg-linear-to-r from-cyan-300 via-cyan-400 to-blue-400 bg-clip-text text-transparent glow-text-cyan">
            موبایل لجندز
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mx-auto mb-8 max-w-2xl text-sm md:text-lg text-muted-foreground/90 leading-relaxed">
          بهترین هیروها را برای تیمت انتخاب کن، بیلدهای حرفه‌ای بساز و با استراتژی‌های برنده رنک بزن!
        </p>

        {/* CTA Buttons */}
        <div className=" flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            size="lg"
            className="group relative h-12 min-w-44 overflow-hidden rounded-xl bg-linear-to-r from-cyan-500 to-cyan-600 px-8 font-bold text-white shadow-lg shadow-cyan-500/25 transition-all hover:shadow-xl hover:shadow-cyan-500/30"
            asChild
          >
            <Link href="/hero-tier" className="flex items-center gap-2">
              <Zap className="h-5 w-5 transition-transform group-hover:scale-110" />
              <span>لیست رده‌بندی هیروها</span>
            </Link>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-12 min-w-44 rounded-xl border-white/20 bg-white/5 px-8 font-semibold backdrop-blur-sm transition-all hover:border-white/30 hover:bg-white/10"
            asChild
          >
            <Link href="/blog" className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              <span>راهنما و استراتژی</span>
            </Link>
          </Button>
        </div>

      </div>
    </section>
  );
}
