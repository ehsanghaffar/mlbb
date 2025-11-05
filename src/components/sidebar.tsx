"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);

  const navigation = [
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
        {
          name: "آمار هیروها",
          href: "/hero-statistics",
        },
        {
          name: "کانتر پیک",
          href: "/counter-pick",
        },
        {
          name: "هم‌افزایی هیروها",
          href: "/hero-synergy",
        },
        { name: "مچ‌آپ", href: "/matchup" },
      ],
    },
    {
      title: "آیتم‌ها",
      items: [
        {
          name: "لیست آیتم‌ها",
          href: "/item-list",
        },
        {
          name: "بیلد آیتم",
          href: "/item-build",
        },
        { name: "قابلیت ها", href: "/emblem" },
      ],
    },
    {
      title: "ابزارها",
      items: [
        {
          name: "درفت‌‌ مستر",
          href: "/draft-master",
        },
      ],
    },
    {
      title: "انجمن",
      items: [
        { name: "بحث‌ها", href: "/discussions" },
        { name: "راهنماها", href: "/guides" },
        { name: "تورنومنت", href: "/tournament" },
      ],
    },
    {
      title: "بیشتر",
      items: [
        { name: "حمایت مالی", href: "/donate" },
        { name: "درباره", href: "/about" },
      ],
    },
  ];

  return (
    <>
      {/* <Button
        variant="default"
        size="icon"
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50"
        aria-label={
          isOpen ? "بستن منو" : "باز کردن منو"
        }
      >
        <Menu className="h-5 w-5" />
      </Button> */}

      {/* {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-background/50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )} */}

      <aside
        className={cn(
          "fixed lg:sticky hidden top-0 right-0 h-screen bg-sidebar border-l border-border z-40 transition-transform duration-300",
          isOpen
            ? "translate-x-0"
            : "translate-x-full lg:translate-x-0",
          isOpen ? "w-64" : "lg:w-0"
        )}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between px-4 py-4 border-b border-border">
            <Link
              href="/"
              className="flex items-center gap-2 text-sidebar-foreground"
            >
              <div className="h-8 w-8 rounded bg-linear-to-br from-info to-primary flex items-center justify-center">
                <span className="text-white font-bold text-sm">
                  MH
                </span>
              </div>
              <span className="text-sm font-medium">
                MLBB Hub
              </span>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(!isOpen)}
              className="h-8 w-8"
              aria-label="بستن منو"
            >
              {isOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4">
            <nav className="space-y-6">
              {navigation.map((section) => (
                <div key={section.title}>
                  <h3 className="px-3 text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider mb-2">
                    {section.title}
                  </h3>
                  <div className="space-y-1">
                    {section.items.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        className={cn(
                          "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
                          // @ts-ignore
                          item.active
                            ? "bg-sidebar-accent text-sidebar-accent-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            // @ts-ignore
                            item.active
                              ? "bg-primary"
                              : "bg-transparent"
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
