"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";

interface FilterOption {
  value: string;
  label: string;
}

interface HeroTierFiltersProps {
  roles: string[];
  lanes: string[];
  selectedRole: string | null;
  selectedLane: string | null;
  onRoleChange: (role: string | null) => void;
  onLaneChange: (lane: string | null) => void;
  roleLabels: Record<string, string>;
  laneLabels: Record<string, string>;
}

export function HeroTierFilters({
  roles,
  lanes,
  selectedRole,
  selectedLane,
  onRoleChange,
  onLaneChange,
  roleLabels,
  laneLabels,
}: HeroTierFiltersProps) {
  const handleRoleChange = (value: string) => {
    onRoleChange(value === "all" ? null : value);
  };

  const handleLaneChange = (value: string) => {
    onLaneChange(value === "all" ? null : value);
  };

  return (
    <Card className="bg-charcoal border-white/10 p-5 md:p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {/* Role Filter */}
        <div className="flex flex-col space-y-3">
          <label htmlFor="role-select" className="text-sm font-semibold text-silver">
            فیلتر بر اساس رول
          </label>
          <Select dir="rtl" value={selectedRole || "all"} onValueChange={handleRoleChange}>
            <SelectTrigger className="w-full bg-charcoal border-white/20 text-silver hover:border-teal transition-colors">
              <SelectValue placeholder="انتخاب رول" />
            </SelectTrigger>
            <SelectContent className="bg-charcoal border-white/20">
              <SelectItem value="all" className="text-silver hover:text-teal">
                همه رول‌ها
              </SelectItem>
              {roles.map((role) => (
                <SelectItem key={role} value={role} className="text-silver hover:text-teal">
                  {roleLabels[role] || role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Lane Filter */}
        <div className="flex flex-col space-y-3">
          <label className="text-sm font-semibold text-silver">فیلتر بر اساس لاین</label>
          <Select dir="rtl" value={selectedLane || "all"} onValueChange={handleLaneChange}>
            <SelectTrigger className="w-full bg-charcoal border-white/20 text-silver hover:border-teal transition-colors">
              <SelectValue placeholder="انتخاب لاین" />
            </SelectTrigger>
            <SelectContent className="bg-charcoal border-white/20">
              <SelectItem value="all" className="text-silver hover:text-teal">
                همه لاین‌ها
              </SelectItem>
              {lanes.map((lane) => (
                <SelectItem key={lane} value={lane} className="text-silver hover:text-teal">
                  {laneLabels[lane] || lane}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </Card>
  );
}
