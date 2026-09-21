"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@mlbb/ui/components/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@mlbb/ui/components/dropdown-menu";
import { Button } from "@mlbb/ui/components/button";
import { LogOut, UserCircle, ChevronDown, Settings, Star } from "lucide-react";
import { signOut } from "next-auth/react";

export function NavUser({
  user,
}: {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}) {
  // Get initials from name
  const displayName = user.name ?? "کاربر";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "U";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="group h-10 gap-2 rounded-xl border border-white/10 bg-white/5 px-2 transition-all duration-300 hover:border-white/20 hover:bg-white/10 focus-visible:ring-1 focus-visible:ring-cyan-500/50 sm:px-3"
        >
          <Avatar className="h-7 w-7 rounded-lg ring-2 ring-cyan-500/20 transition-all duration-300 group-hover:ring-cyan-500/40">
            <AvatarImage src={user.image ?? undefined} alt={displayName} className="object-cover" />
            <AvatarFallback className="rounded-lg bg-linear-to-br from-cyan-500 to-cyan-700 text-xs font-bold text-white">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="hidden flex-1 text-start sm:grid">
            <span className="truncate text-sm font-medium text-white">{displayName}</span>
          </div>
          <ChevronDown className="hidden size-4 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180 sm:block" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-64 rounded-xl border-white/10 bg-slate-900/95 p-2 backdrop-blur-xl"
        align="end"
        sideOffset={8}
        side="bottom"
      >
        {/* User info header */}
        <DropdownMenuLabel className="p-0 font-normal">
          <div className="flex items-center gap-3 rounded-lg bg-white/5 p-3">
            <Avatar className="h-10 w-10 rounded-xl ring-2 ring-cyan-500/30">
              <AvatarImage src={user.image ?? undefined} alt={displayName} className="object-cover" />
              <AvatarFallback className="rounded-xl bg-linear-to-br from-cyan-500 to-cyan-700 font-bold text-white">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-0.5">
              <p className="truncate text-sm font-semibold text-white">{displayName}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email ?? "بدون ایمیل"}</p>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator className="my-2 bg-white/10" />

        {/* Menu items */}
        <DropdownMenuGroup className="space-y-1">
          <DropdownMenuItem
            className="cursor-pointer rounded-lg p-2.5 text-sm text-white/90 transition-colors hover:bg-white/10 hover:text-white focus:bg-white/10"
            disabled
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-cyan-500/10">
              <UserCircle className="size-4 text-cyan-400" />
            </div>
            <span className="me-auto">حساب کاربری</span>
            <span className="text-[10px] text-muted-foreground">بزودی</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            className="cursor-pointer rounded-lg p-2.5 text-sm text-white/90 transition-colors hover:bg-white/10 hover:text-white focus:bg-white/10"
            disabled
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-500/10">
              <Star className="size-4 text-amber-400" />
            </div>
            <span className="me-auto">علاقه‌مندی‌ها</span>
            <span className="text-[10px] text-muted-foreground">بزودی</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            className="cursor-pointer rounded-lg p-2.5 text-sm text-white/90 transition-colors hover:bg-white/10 hover:text-white focus:bg-white/10"
            disabled
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-purple-500/10">
              <Settings className="size-4 text-purple-400" />
            </div>
            <span className="me-auto">تنظیمات</span>
            <span className="text-[10px] text-muted-foreground">بزودی</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-2 bg-white/10" />

        {/* Logout */}
        <DropdownMenuItem
          className="cursor-pointer rounded-lg p-2.5 text-sm text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300 focus:bg-red-500/10"
          onClick={() => signOut()}
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-red-500/10">
            <LogOut className="size-4" />
          </div>
          <span>خروج از حساب</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
