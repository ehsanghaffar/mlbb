"use client";

import Link from "next/link";
import { Newspaper, Swords, BarChart3, BookOpen, ChevronLeft, Sparkles } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@mlbb/ui/components/card";
import { Button } from "@mlbb/ui/components/button";
import { Badge } from "@mlbb/ui/components/badge";

const features = [
  {
    title: "وبلاگ و مقالات",
    description: "راهنماهای تخصصی، تحلیل متا و استراتژی‌های پیشرفته",
    icon: Newspaper,
    href: "/blog",
    color: "text-cyan-bright",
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
    color: "text-purple-300",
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
    color: "text-draft-amber",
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
    color: "text-emerald-300",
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
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-cyan-500/10">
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
            className={`group relative overflow-hidden border border-white/10 bg-deep-navy transition-colors duration-200 ${feature.borderColor} ${feature.disabled ? "opacity-60" : ""}`}
          >
            <CardHeader className="relative z-10 pb-2">
              <div className="flex items-start justify-between">
                <div className={`flex h-12 w-12 items-center justify-center rounded-md ${feature.bgColor}`}>
                  <feature.icon className={`h-6 w-6 ${feature.color}`} />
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
                className={`group/btn w-full justify-between rounded-md border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium transition-colors hover:border-white/20 hover:bg-white/10 ${feature.disabled ? "cursor-not-allowed" : ""}`}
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
