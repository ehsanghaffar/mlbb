"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Crosshair, Radio, Zap } from "lucide-react";
import { Button } from "@mlbb/ui/button";

export function HeroSection() {
  return (
    <section className="relative grid w-full gap-8 overflow-hidden lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-12">
      <div className="pointer-events-none absolute -inset-x-24 -top-28 h-72 bg-[radial-gradient(circle_at_50%_0%,rgba(62,230,216,0.15),transparent_65%)]" />

      <div className="relative z-10 max-w-2xl text-right">
        <div className="mb-5 inline-flex items-center gap-2 border border-[#65e6d8]/30 bg-[#65e6d8]/8 px-3 py-1.5 text-xs font-semibold text-[#8af2e7]">
          <Radio className="h-3.5 w-3.5" />
          <span>فصل ۴۱ · گزارش متای زنده</span>
        </div>
        <h1 className="max-w-xl text-4xl font-black leading-[1.2] tracking-tight text-white sm:text-5xl lg:text-6xl">
          قبل از شروع بازی،
          <br />
          انتخابت را قطعی کن.
        </h1>
        <p className="mt-5 max-w-lg text-sm leading-7 text-slate-300 sm:text-base">
          رده‌بندی هیروها، نرخ برد و انتخاب‌های مطمئن را یک‌جا ببین؛ برای هر رنک، تصمیمی که روی نقشه جواب می‌دهد.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-start">
          <Button
            size="lg"
            className="h-12 w-full rounded-none bg-[#65e6d8] px-6 font-bold text-[#07131b] shadow-[0_10px_30px_rgba(101,230,216,0.18)] hover:bg-[#8af2e7] sm:w-auto"
            asChild
          >
            <Link href="/hero-tier" className="flex items-center justify-center gap-2">
              <Zap className="h-4 w-4" />
              <span>دیدن متای این فصل</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-12 w-full rounded-none border-white/15 bg-white/5 px-6 font-semibold text-white hover:bg-white/10 sm:w-auto"
            asChild
          >
            <Link href="/blog" className="flex items-center justify-center gap-2">
              <Crosshair className="h-4 w-4 text-[#ffc857]" />
              <span>راهنمای بازی</span>
            </Link>
          </Button>
        </div>
      </div>

      <div className="relative min-h-72 overflow-hidden border border-white/10 bg-[#0d1425] shadow-2xl shadow-black/30 sm:min-h-96">
        <Image
          src="/mlbb-hero-absidia.webp"
          alt="نمایی از قهرمانان Mobile Legends"
          fill
          priority
          className="object-cover object-center opacity-75"
          sizes="(max-width: 1024px) 100vw, 45vw"
        />
        <div className="absolute inset-0 bg-linear-to-t from-[#07101b] via-[#07101b]/25 to-transparent" />
        <div className="absolute inset-0 bg-linear-to-l from-[#07101b]/80 via-transparent to-transparent" />
        <div className="absolute bottom-4 inset-s-4 inset-e-4 flex items-end justify-between border-t border-white/15 pt-3 text-xs">
          <div>
            <p className="text-[#8af2e7]">آخرین سیگنال</p>
            <p className="mt-1 text-white">Obsidia · کنترل تیم‌فایت</p>
          </div>
          <span className="border border-[#ffc857]/40 bg-[#ffc857]/10 px-2 py-1 text-[#ffc857]">S+</span>
        </div>
      </div>
    </section>
  );
}
