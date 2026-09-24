"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@mlbb/shared/utils";
import { Filter, Swords, MapPin, RotateCcw } from "lucide-react";
import { Button } from "@mlbb/ui/components/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose,
} from "@mlbb/ui/components/sheet";

interface FilterDrawerProps {
  roles: string[];
  lanes: string[];
  selectedRole: string | null;
  selectedLane: string | null;
  onRoleChange: (role: string | null) => void;
  onLaneChange: (lane: string | null) => void;
  roleIcons: Record<string, string>;
  laneIcons: Record<string, string>;
  roleLabels: Record<string, string>;
  laneLabels: Record<string, string>;
}

export function FilterDrawer({
  roles,
  lanes,
  selectedRole,
  selectedLane,
  onRoleChange,
  onLaneChange,
  roleIcons,
  laneIcons,
  roleLabels,
  laneLabels,
}: FilterDrawerProps) {
  const [open, setOpen] = useState(false);
  const hasFilters = selectedRole || selectedLane;
  const filterCount = (selectedRole ? 1 : 0) + (selectedLane ? 1 : 0);

  const clearFilters = () => {
    onRoleChange(null);
    onLaneChange(null);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="lg"
          className={cn(
            "relative h-12 gap-2 rounded-xl border-white/10 bg-white/5 px-4",
            "hover:border-white/20 hover:bg-white/10 active:scale-95",
            "transition-all duration-200",
            hasFilters && "border-cyan-500/50 bg-cyan-500/10"
          )}
        >
          <Filter className={cn("h-4 w-4", hasFilters ? "text-cyan-400" : "text-white/70")} />
          <span className={cn("font-medium", hasFilters ? "text-cyan-400" : "text-white/70")}>
            فیلتر
          </span>
          {filterCount > 0 && (
            <span className="absolute -top-1.5 -inset-e-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-cyan-500 text-[10px] font-bold text-white">
              {filterCount}
            </span>
          )}
        </Button>
      </SheetTrigger>

      <SheetContent
        side="bottom"
        className="h-[85vh] sm:h-auto sm:max-h-[80vh] rounded-t-3xl border-t border-white/10 bg-slate-900/95 backdrop-blur-xl p-0"
      >
        <SheetHeader className="sticky top-0 z-10 border-b border-white/10 bg-slate-900/95 backdrop-blur-xl p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-lg font-bold text-white">فیلترها</SheetTitle>
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="h-9 gap-2 text-red-400 hover:text-red-300 hover:bg-red-500/10"
              >
                <RotateCcw className="h-4 w-4" />
                پاک کردن
              </Button>
            )}
          </div>
        </SheetHeader>

        <div className="overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Role Filter */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-cyan-400">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/10">
                <Swords className="h-4 w-4" />
              </div>
              نقش
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {roles.map((role) => {
                const isSelected = selectedRole === role;
                return (
                  <button
                    key={role?.toString()}
                    onClick={() => onRoleChange(isSelected ? null : role.toString())}
                    className={cn(
                      "group flex flex-col items-center gap-2 rounded-xl border p-3 sm:p-4",
                      "transition-all duration-300 min-h-20",
                      "active:scale-95",
                      isSelected
                        ? "border-cyan-500/50 bg-cyan-500/20 shadow-lg shadow-cyan-500/20"
                        : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
                    )}
                  >
                    <div className={cn(
                      "relative rounded-lg p-2 transition-all duration-300",
                      isSelected ? "bg-cyan-500/30" : "bg-white/10"
                    )}>
                      <Image
                        src={roleIcons[role.toString()] ?? ""}
                        alt=""
                        width={28}
                        height={28}
                        className="transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>
                    <span className={cn(
                      "text-xs font-medium transition-colors",
                      isSelected ? "text-cyan-400" : "text-white/70"
                    )}>
                      {roleLabels[role.toString()]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lane Filter */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-amber-400">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/10">
                <MapPin className="h-4 w-4" />
              </div>
              لاین
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {lanes.map((lane) => {
                const isSelected = selectedLane === lane;
                return (
                  <button
                    key={lane?.toString()}
                    onClick={() => onLaneChange(isSelected ? null : lane.toString())}
                    className={cn(
                      "group flex flex-col items-center gap-2 rounded-xl border p-3 sm:p-4",
                      "transition-all duration-300 min-h-20",
                      "active:scale-95",
                      isSelected
                        ? "border-amber-500/50 bg-amber-500/20 shadow-lg shadow-amber-500/20"
                        : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
                    )}
                  >
                    <div className={cn(
                      "relative rounded-lg p-2 transition-all duration-300",
                      isSelected ? "bg-amber-500/30" : "bg-white/10"
                    )}>
                      <Image
                        src={laneIcons[lane.toString()] ?? ""}
                        alt=""
                        width={28}
                        height={28}
                        className="transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>
                    <span className={cn(
                      "text-xs font-medium transition-colors text-center",
                      isSelected ? "text-amber-400" : "text-white/70"
                    )}>
                      {laneLabels[lane.toString()]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <SheetFooter className="sticky bottom-0 border-t border-white/10 bg-slate-900/95 backdrop-blur-xl p-4 sm:p-6">
          <SheetClose asChild>
            <Button
              className="w-full h-12 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-semibold active:scale-[0.98] transition-all"
            >
              اعمال فیلترها
            </Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

// Desktop Filter Bar Component
export function DesktopFilterBar({
  roles,
  lanes,
  selectedRole,
  selectedLane,
  onRoleChange,
  onLaneChange,
  roleIcons,
  laneIcons,
  roleLabels,
  laneLabels,
}: FilterDrawerProps) {
  return (
    <div className="hidden lg:block space-y-4">
      {/* Role Filter */}
      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden">
        <div className="border-b border-white/10 bg-white/5 px-4 py-3">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-cyan-400">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-cyan-500/10">
              <Swords className="h-3.5 w-3.5" />
            </span>
            نقش
          </h3>
        </div>
        <div className="p-3">
          <div className="flex flex-wrap gap-2">
            {roles.map((role) => {
              const isSelected = selectedRole === role;
              return (
                <button
                  key={role.toString()}
                  onClick={() => onRoleChange(isSelected ? null : role.toString())}
                  className={cn(
                    "group flex items-center gap-2 rounded-xl border px-3 py-2",
                    "transition-all duration-300",
                    isSelected
                      ? "border-cyan-500/50 bg-cyan-500/20"
                      : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
                  )}
                >
                  <Image
                    src={roleIcons[role.toString()] ?? ""}
                    alt=""
                    width={20}
                    height={20}
                    className="transition-transform duration-300 group-hover:scale-110"
                  />
                  <span className={cn(
                    "text-xs font-medium",
                    isSelected ? "text-cyan-400" : "text-white/70"
                  )}>
                    {roleLabels[role.toString()]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Lane Filter */}
      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden">
        <div className="border-b border-white/10 bg-white/5 px-4 py-3">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-400">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-500/10">
              <MapPin className="h-3.5 w-3.5" />
            </span>
            لاین
          </h3>
        </div>
        <div className="p-3">
          <div className="flex flex-wrap gap-2">
            {lanes.map((lane) => {
              const isSelected = selectedLane === lane;
              return (
                <button
                  key={lane.toString()}
                  onClick={() => onLaneChange(isSelected ? null : lane.toString())}
                  className={cn(
                    "group flex items-center gap-2 rounded-xl border px-3 py-2",
                    "transition-all duration-300",
                    isSelected
                      ? "border-amber-500/50 bg-amber-500/20"
                      : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
                  )}
                >
                  <Image
                    src={laneIcons[lane.toString()] ?? ""}
                    alt=""
                    width={20}
                    height={20}
                    className="transition-transform duration-300 group-hover:scale-110"
                  />
                  <span className={cn(
                    "text-xs font-medium",
                    isSelected ? "text-amber-400" : "text-white/70"
                  )}>
                    {laneLabels[lane.toString()]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
