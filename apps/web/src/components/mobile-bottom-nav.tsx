"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Trophy, Users, Shield, Swords } from "lucide-react";
import { cn } from "@mlbb/shared/utils";

const navItems = [
  { name: "خانه", href: "/", icon: Home },
  { name: "رده‌بندی", href: "/hero-tier", icon: Trophy },
  { name: "هیروها", href: "/heroes", icon: Users },
  { name: "امبلم‌ها", href: "/emblem", icon: Shield },
  { name: "کانتر", href: "/counter-pick", icon: Swords },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="mx-auto max-w-lg">
        <nav className="border-t border-dc-line bg-dc-ink">
          <ul className="flex items-stretch">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname?.startsWith(item.href));

              return (
                <li key={item.name} className="flex-1">
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex min-h-14 flex-col items-center justify-center gap-1 border-t-2 px-1 py-2 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-dc-amber",
                      isActive
                        ? "border-dc-amber text-dc-amber"
                        : "border-transparent text-dc-muted hover:text-dc-sand",
                    )}
                  >
                    <item.icon className="size-5" aria-hidden="true" />
                    <span className="text-[10px] leading-none font-medium">
                      {item.name}
                    </span>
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
