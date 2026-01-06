"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, Star, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function MobileBottomNav() {
  const items = [
    { name: "خانه", href: "/", icon: <Home className="size-5" /> },
    { name: "هیروها", href: "/hero-tier", icon: <Search className="size-5" /> },
    { name: "علاقه‌مندی‌ها", href: "/favorites", icon: <Star className="size-5" /> },
    { name: "حساب", href: "/profile", icon: <User className="size-5" /> },
  ];
  const pathname = usePathname();

  return (
    <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 z-40 w-[min(640px,calc(100%-32px))] md:hidden pb-[env(safe-area-inset-bottom)]">
      <div className="bg-blue-950/70 backdrop-blur rounded-t-2xl p-2 shadow-xl border border-white/5 flex items-center justify-between">
      <div className="w-full transition-all duration-300 *:transition-all *:duration-300 flex text-2xl items-center shadow-xl z-10 bg-[#e8e4df] dark:bg-[#191818] gap-2 p-2 rounded-full justify-around">
        {items.map((item) => {
          const isActive =
            pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));
          return (
            <Button
              key={item.name}
              asChild
              variant="ghost"
              size="icon-lg"
              className={cn(
                "before:hidden hover:before:flex before:justify-center before:items-center before:h-4 before:text-[.6rem] before:px-1 before:content-['Like'] before:bg-black dark:before:bg-white dark:before:text-black before:text-white before:bg-opacity-50 before:absolute before:-top-7 before:rounded-lg hover:-translate-y-5 cursor-pointer hover:scale-125 bg-white dark:bg-[#191818] rounded-full",
                // make active item visually stand out
                isActive
                  ? "bg-primary/10 text-primary shadow-soft-lg scale-100"
                  : "text-foreground/70 hover:bg-white/5"
              )}
            >
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                title={item.name}
                className=" h-full flex flex-col items-center justify-center gap-1"
              >
                {item.icon}
                {/* show label only when active for compactness on mobile */}
                <span
                  className={cn(
                    "text-[11px] mt-0.5 leading-none",
                    isActive ? "block text-primary" : "hidden"
                  )}
                >
                  {item.name}
                </span>
              </Link>
            </Button>
          );
        })}
      </div>
      </div>
    </div>
  );
}
