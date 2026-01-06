"use client";

import Link from "next/link";
import { Newspaper, Swords, BarChart3, BookOpen, ChevronLeft, Sparkles } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const features = [
  {
    title: "وبلاگ و مقالات",
    description: "راهنماهای تخصصی، تحلیل متا و استراتژی‌های پیشرفته",
    icon: Newspaper,
    href: "/blog",
    color: "from-blue-400 to-blue-600",
    bgColor: "bg-blue-500/10",
    borderColor: "hover:border-blue-500/40",
    shadowColor: "hover:shadow-blue-500/10",
    badge: "جدید",
    badgeColor: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  },
  {
    title: "کانتر پیک",
    description: "بهترین هیرو برای مقابله با هیرو دشمن را پیدا کن",
    icon: Swords,
    href: "#",
    color: "from-purple-400 to-purple-600",
    bgColor: "bg-purple-500/10",
    borderColor: "hover:border-purple-500/40",
    shadowColor: "hover:shadow-purple-500/10",
    badge: "بزودی",
    badgeColor: "bg-purple-500/20 text-purple-300 border-purple-500/30",
    disabled: true,
  },
  {
    title: "آمار و ارقام",
    description: "درصد برد، نرخ انتخاب و آمار دقیق هر هیرو",
    icon: BarChart3,
    href: "#",
    color: "from-amber-400 to-amber-600",
    bgColor: "bg-amber-500/10",
    borderColor: "hover:border-amber-500/40",
    shadowColor: "hover:shadow-amber-500/10",
    badge: "بزودی",
    badgeColor: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    disabled: true,
  },
  {
    title: "راهنمای بیلد",
    description: "بهترین آیتم‌ها و امبلم‌ها برای هر هیرو",
    icon: BookOpen,
    href: "#",
    color: "from-green-400 to-green-600",
    bgColor: "bg-green-500/10",
    borderColor: "hover:border-green-500/40",
    shadowColor: "hover:shadow-green-500/10",
    badge: "بزودی",
    badgeColor: "bg-green-500/20 text-green-300 border-green-500/30",
    disabled: true,
  },
];

export function FeatureSection() {
  return (
    <section className="w-full space-y-6">
      {/* Section header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-purple-500 to-pink-500 shadow-lg shadow-purple-500/30">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">امکانات</h2>
            <p className="text-xs text-muted-foreground">ابزارهای حرفه‌ای برای بازیکنان</p>
          </div>
        </div>
      </div>

      {/* Feature cards grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature, i) => (
          <Card
            key={i}
            className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-linear-to-br from-slate-900/80 to-slate-900/40 backdrop-blur-sm transition-all duration-300 ${feature.borderColor} ${feature.shadowColor} hover:shadow-lg ${feature.disabled ? "opacity-70" : ""}`}
          >
            {/* Background gradient */}
            <div
              className={`absolute -end-12 -top-12 h-32 w-32 rounded-full bg-linear-to-br ${feature.color} opacity-10 blur-3xl transition-all duration-500 group-hover:opacity-20`}
            />

            <CardHeader className="relative z-10 pb-2">
              <div className="flex items-start justify-between">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${feature.bgColor}`}>
                  <feature.icon className={`h-6 w-6 bg-linear-to-br ${feature.color} bg-clip-text text-transparent`} />
                </div>
                <Badge variant="outline" className={`text-[10px] ${feature.badgeColor}`}>
                  {feature.badge}
                </Badge>
              </div>
              <CardTitle className="mt-3 text-lg font-bold text-white">{feature.title}</CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                {feature.description}
              </CardDescription>
            </CardHeader>

            <CardContent className="relative z-10 pt-0">
              <Button
                variant="ghost"
                size="sm"
                className={`group/btn w-full justify-between rounded-xl border border-white/5 bg-white/5 px-4 py-2 text-xs font-medium transition-all hover:border-white/10 hover:bg-white/10 ${feature.disabled ? "cursor-not-allowed" : ""}`}
                disabled={feature.disabled}
                asChild={!feature.disabled}
              >
                {feature.disabled ? (
                  <span className="flex w-full items-center justify-between">
                    <span>در حال توسعه</span>
                    <ChevronLeft className="h-4 w-4 opacity-50 rtl:rotate-180" />
                  </span>
                ) : (
                  <Link href={feature.href} className="flex items-center justify-between">
                    <span>مشاهده</span>
                    <ChevronLeft className="h-4 w-4 transition-transform rtl:rotate-180 group-hover/btn:-translate-x-1 rtl:group-hover/btn:translate-x-1" />
                  </Link>
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
