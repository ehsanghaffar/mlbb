"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SidebarProp {
  isOpen?: boolean;
  onToggle?: () => void;
}

interface NavItem {
  name: string;
  href: string;
  active?: boolean;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

export function Sidebar({ isOpen: initialIsOpen = true, onToggle }: SidebarProp) {
  const [isOpen, setIsOpen] = useState(initialIsOpen);

  useEffect(() => {
    setIsOpen(initialIsOpen);
  }, [initialIsOpen]);

  const navigation: NavSection[] = [
    {
      title: "داشبورد",
      items: [
        {
          name: "داشبورد",
          href: "/",
          active: true,
        },
      ],
    },
    {
      title: "هیروها",
      items: [
        {
          name: "رده بندی هیروها",
          href: "/hero-tier",
        },
        // {
        //   name: "آمار هیروها",
        //   href: "/hero-statistics",
        // },
        // {
        //   name: "کانتر پیک",
        //   href: "/counter-pick",
        // },
        // {
        //   name: "هم‌افزایی هیروها",
        //   href: "/hero-synergy",
        // },
        // { name: "مچ‌آپ", href: "/matchup" },
      ],
    },
    // {
    //   title: "آیتم‌ها",
    //   items: [
    //     {
    //       name: "لیست آیتم‌ها",
    //       href: "/item-list",
    //     },
    //     {
    //       name: "بیلد آیتم",
    //       href: "/item-build",
    //     },
    //     { name: "قابلیت ها", href: "/emblem" },
    //   ],
    // },
    // {
    //   title: "ابزارها",
    //   items: [
    //     {
    //       name: "درفت‌‌ مستر",
    //       href: "/draft-master",
    //     },
    //   ],
    // },
    // {
    //   title: "انجمن",
    //   items: [
    //     { name: "بحث‌ها", href: "/discussions" },
    //     { name: "راهنماها", href: "/guides" },
    //     { name: "تورنومنت", href: "/tournament" },
    //   ],
    // },
    // {
    //   title: "بیشتر",
    //   items: [
    //     { name: "حمایت مالی", href: "/donate" },
    //     { name: "درباره", href: "/about" },
    //   ],
    // },
  ];

  return (
    <>
      <aside
        className={cn(
          "fixed lg:sticky hidden lg:block top-0 right-0 h-screen bg-sidebar border-l border-white/5 z-40 transition-transform duration-300",
          isOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0",
          isOpen ? "w-64" : "lg:w-0"
        )}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between px-4 py-4 border-b border-white/5">
            <Link
              href="/"
              className="flex items-center gap-2 text-sidebar-foreground hover:opacity-80 transition-opacity"
            >
              <div className="h-8 w-8 rounded-lg bg-linear-to-br from-cyan-400 to-cyan-600 flex items-center justify-center">
                <span className="text-white font-bold text-xs">MH</span>
              </div>
              <span className="text-xs font-semibold">MLBB Hub</span>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setIsOpen(!isOpen);
                if (onToggle) onToggle();
              }}
              className="h-8 w-8 hover:bg-white/10"
              aria-label="بستن منو"
            >
              {isOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4">
            <nav className="space-y-6">
              {navigation.map((section) => (
                <div key={section.title}>
                  <h2 className="px-3 text-xs font-semibold text-muted-foreground/50 uppercase tracking-widest mb-2">
                    {section.title}
                  </h2>
                  <div className="space-y-1">
                    {section.items.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        className={cn(
                          "flex items-center gap-2 px-3 py-2 rounded-lg text-xs lg:text-sm transition-all",
                          item.active
                            ? "bg-primary/10 text-primary font-medium border-r-2 border-primary"
                            : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                        )}
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full transition-all",
                            item.active ? "bg-primary scale-100" : "bg-transparent scale-0"
                          )}
                        />
                        {item.name}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </nav>
          </div>
        </div>
      </aside>
    </>
  );
}
