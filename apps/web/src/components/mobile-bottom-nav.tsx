"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Trophy, Star, User } from "lucide-react";
import { cn } from "@mlbb/shared/utils";

const navItems = [
  {
    name: "خانه",
    href: "/",
    icon: Home,
    color: "cyan",
  },
  {
    name: "هیروها",
    href: "/hero-tier",
    icon: Trophy,
    color: "amber",
  },
  {
    name: "علاقه‌مندی‌ها",
    href: "/favorites",
    icon: Star,
    color: "purple",
    disabled: true,
  },
  {
    name: "حساب",
    href: "/profile",
    icon: User,
    color: "emerald",
    disabled: true,
  },
];

const colorVariants = {
  cyan: {
    active: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
    icon: "text-cyan-400",
    glow: "shadow-[0_0_20px_rgba(6,182,212,0.3)]",
  },
  amber: {
    active: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    icon: "text-amber-400",
    glow: "shadow-[0_0_20px_rgba(245,158,11,0.3)]",
  },
  purple: {
    active: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    icon: "text-purple-400",
    glow: "shadow-[0_0_20px_rgba(168,85,247,0.3)]",
  },
  emerald: {
    active: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    icon: "text-emerald-400",
    glow: "shadow-[0_0_20px_rgba(16,185,129,0.3)]",
  },
};

export default function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 md:hidden pb-[env(safe-area-inset-bottom)]">
      {/* Gradient fade effect */}
      <div className="pointer-events-none absolute inset-x-0 -top-8 h-8 bg-linear-to-t from-slate-950/80 to-transparent" />

      {/* Main nav container */}
      <div className="mx-auto max-w-lg px-4 pb-2">
        <nav className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900/95 p-2 backdrop-blur-xl">
          {/* Animated background gradient */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -start-1/4 -top-1/2 h-32 w-32 rounded-full bg-cyan-500/10 blur-3xl" />
            <div className="absolute -end-1/4 -top-1/2 h-32 w-32 rounded-full bg-purple-500/10 blur-3xl" />
          </div>

          {/* Nav items */}
          <ul className="relative flex items-center justify-around gap-1">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));
              const colors = colorVariants[item.color as keyof typeof colorVariants];

              return (
                <li key={item.name}>
                  <Link
                    href={item.disabled ? "#" : item.href}
                    aria-current={isActive ? "page" : undefined}
                    aria-disabled={item.disabled}
                    className={cn(
                      "group relative flex flex-col items-center gap-1 rounded-xl px-4 py-2 transition-all duration-300",
                      item.disabled && "pointer-events-none opacity-50",
                      isActive
                        ? cn(colors.active, colors.glow, "border")
                        : "text-white/60 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    {/* Icon */}
                    <div
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-lg transition-all duration-300",
                        isActive ? colors.icon : "text-current"
                      )}
                    >
                      <item.icon
                        className={cn(
                          "size-5 transition-transform duration-300",
                          isActive && "scale-110"
                        )}
                      />
                    </div>

                    {/* Label - always visible */}
                    <span
                      className={cn(
                        "text-[10px] font-medium leading-none transition-all duration-300",
                        isActive ? colors.icon : "text-white/50"
                      )}
                    >
                      {item.name}
                    </span>

                    {/* Active indicator dot */}
                    {isActive && (
                      <span
                        className={cn(
                          "absolute -top-1 h-1 w-1 rounded-full",
                          item.color === "cyan" && "bg-cyan-400",
                          item.color === "amber" && "bg-amber-400",
                          item.color === "purple" && "bg-purple-400",
                          item.color === "emerald" && "bg-emerald-400"
                        )}
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
