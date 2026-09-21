"use client";

import { cn } from "@mlbb/shared/utils";
import { SingleHeroSkill } from "@mlbb/shared/types/mlbb-data";
import { Zap, ChevronDown, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { translateSkillData } from "@mlbb/shared/translate";
import { Button } from "@mlbb/ui/components/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@mlbb/ui/components/card";

interface SkillCardProps {
  skill: SingleHeroSkill;
}

interface TranslatedSkill {
  translated_name: string;
  translated_type: string;
  translated_description: string;
}

export default function SkillCard({ skill }: SkillCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [translatedSkill, setTranslatedSkill] = useState<TranslatedSkill | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const translateSkills = async () => {
      try {
        setIsLoading(true);
        const result = await translateSkillData({
          skill_name: skill.skill_name,
          skill_type: skill.skill_type,
          skill_description: skill.skill_description,
        });
        setTranslatedSkill(result);
      } catch (error) {
        console.error("Error translating skill:", error);
        setTranslatedSkill({
          translated_name: skill.skill_name,
          translated_type: skill.skill_type,
          translated_description: skill.skill_description,
        });
      } finally {
        setIsLoading(false);
      }
    };

    translateSkills();
  }, [skill]);

  const getSkillKeyColor = (key: string) => {
    const keyUpper = key.toUpperCase();
    switch (keyUpper) {
      case "PASSIVE":
        return {
          bg: "bg-linear-to-br from-amber-500/10 to-amber-600/10",
          border: "border-amber-500/30",
          badge: "bg-amber-500/20 text-amber-300",
          glow: "group-hover:shadow-lg group-hover:shadow-amber-500/20",
          label: "منفعل"
        };
      case "SKILL_1":
        return {
          bg: "bg-linear-to-br from-blue-500/10 to-cyan-600/10",
          border: "border-blue-500/30",
          badge: "bg-blue-500/20 text-blue-300",
          glow: "group-hover:shadow-lg group-hover:shadow-blue-500/20",
          label: "مهارت 1"
        };
      case "SKILL_2":
        return {
          bg: "bg-linear-to-br from-purple-500/10 to-violet-600/10",
          border: "border-purple-500/30",
          badge: "bg-purple-500/20 text-purple-300",
          glow: "group-hover:shadow-lg group-hover:shadow-purple-500/20",
          label: "مهارت 2"
        };
      case "SKILL_3":
      case "ULTIMATE":
        return {
          bg: "bg-linear-to-br from-red-500/10 to-rose-600/10",
          border: "border-red-500/30",
          badge: "bg-red-500/20 text-red-300",
          glow: "group-hover:shadow-lg group-hover:shadow-red-500/20",
          label: "جادوی نهایی"
        };
      default:
        return {
          bg: "bg-linear-to-br from-slate-500/10 to-slate-600/10",
          border: "border-slate-500/30",
          badge: "bg-slate-500/20 text-slate-300",
          glow: "group-hover:shadow-lg group-hover:shadow-slate-500/20",
          label: key
        };
    }
  };

  const colors = getSkillKeyColor(skill.skill_key);

  return (
    <div className="group relative">
      {/* Animated linear border background */}
      <div className={cn(
        "absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300",
        "bg-linear-to-r from-amber-500/20 via-purple-500/20 to-cyan-500/20 blur-xl"
      )} />

      <Card className={cn(
        "relative overflow-hidden rounded-2xl transition-all duration-300",
        "border backdrop-blur-sm",
        "hover:border-white/20 hover:bg-white/8",
        colors.bg,
        colors.border,
        colors.glow,
      )}>
        {/* Premium header section with linear overlay */}
        <div className="relative overflow-hidden">
          {/* linear overlay */}
          <div className="absolute inset-0 bg-linear-to-b from-white/5 via-transparent to-transparent pointer-events-none" />

          {/* Skill image area */}
          <div className="relative h-32 w-full bg-linear-to-b from-white/10 to-transparent overflow-hidden">
            {/* Animated background elements */}
            <div className="absolute inset-0 bg-linear-to-t from-black/30 via-transparent to-transparent opacity-60" />

            {/* Skill type badge - Premium styling */}
            <div className="absolute bottom-3 right-3 z-10">
              <div className={cn(
                "rounded-xl px-3 py-1.5 text-xs font-bold backdrop-blur-md",
                "border border-white/20",
                "flex items-center gap-1.5",
                "transition-all duration-300",
                "group-hover:scale-105 group-hover:backdrop-blur-lg",
                colors.badge
              )}>
                <Zap className="size-3" />
                <span>{colors.label}</span>
              </div>
            </div>

            {/* Sparkle accent */}
            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <Sparkles className="size-4 text-yellow-400 animate-pulse" />
            </div>
          </div>
        </div>

        {/* Content section */}
        <CardHeader className="relative space-y-3 pb-4">
          {/* Skill name with enhanced typography */}
          <div className="space-y-1">
            <CardTitle className={cn(
              "text-lg font-bold tracking-wide",
              "transition-colors duration-300",
              "group-hover:text-white"
            )}>
              { isLoading ? "در حال بارگذاری..." : translatedSkill?.translated_name || skill.skill_name}
            </CardTitle>

            {/* Type badge inline */}
            <div className="flex items-center gap-2 pt-1">
              <span className={cn(
                "inline-block text-xs font-semibold px-2.5 py-1",
                "rounded-lg",
                "bg-white/10 backdrop-blur-sm",
                "border border-white/20",
                "transition-colors duration-300",
                "group-hover:bg-white/15"
              )}>
                { isLoading ? "در حال بارگذاری..." : translatedSkill?.translated_type || skill.skill_type}
              </span>
            </div>
          </div>

          {/* Enhanced description with better visibility */}
          <CardDescription className={cn(
            "text-xs leading-relaxed text-white/70 transition-all duration-300",
            "group-hover:text-white/80",
            expanded ? "line-clamp-none" : "line-clamp-2"
          )}>
            {
              isLoading ? "در حال بارگذاری ترجمه..." : translatedSkill?.translated_description || skill.skill_description
            }
          </CardDescription>
        </CardHeader>

        {/* Skills info section with grid layout */}
        <div className="relative px-4 pb-4 space-y-3">
          {/* Scaling Info - Enhanced visual hierarchy */}
          {skill.skill_scaling && (
            <div className="space-y-2.5 border-t border-white/10 pt-3">
              {skill.skill_scaling.cooldown && (
                <div className="flex items-center justify-between text-xs group/stat">
                  <span className="text-white/50 font-medium">وقت انتظار</span>
                  <span className="font-semibold text-cyan-300/80 group-hover/stat:text-cyan-300 transition-colors">
                    {skill.skill_scaling.cooldown}
                  </span>
                </div>
              )}

              {skill.skill_scaling.mana_cost && skill.skill_scaling.mana_cost.length > 0 && (
                <div className="flex items-center justify-between text-xs group/stat">
                  <span className="text-white/50 font-medium">متای مصرفی</span>
                  <span className="font-semibold text-purple-300/80 group-hover/stat:text-purple-300 transition-colors">
                    {skill.skill_scaling.mana_cost.join(" / ")}
                  </span>
                </div>
              )}

              {skill.skill_scaling.base_damage && skill.skill_scaling.base_damage.length > 0 && (
                <div className="flex items-center justify-between text-xs group/stat">
                  <span className="text-white/50 font-medium">آسیب</span>
                  <span className="font-semibold text-red-300/80 group-hover/stat:text-red-300 transition-colors">
                    {skill.skill_scaling.base_damage.join(" / ")}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Expand button - Premium styling */}
          {skill.skill_description.length > 100 && (
            <Button
              variant="secondary"
              size="sm"
              className={cn(
                "w-full h-8 rounded-lg text-xs font-semibold",
                "bg-white/10 hover:bg-white/15 text-white/70 hover:text-white/90",
                "border border-white/20 hover:border-white/30",
                "transition-all duration-300",
                "gap-1.5",
                "disabled:opacity-50"
              )}
              onClick={() => setExpanded(!expanded)}
              disabled={isLoading}
            >
              {expanded ? (
                <>
                  <ChevronDown className="size-3 rotate-180" />
                  کمتر
                </>
              ) : (
                <>
                  <ChevronDown className="size-3" />
                  بیشتر
                </>
              )}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
