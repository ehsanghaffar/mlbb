"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface Hero {
  hero_name: string;
  hero_id: number
  img_src: string;
  roleIcon?: string;
  role: string[];
  lane: string[];
  tier: string;
  previous_tier?: string;
  movement?: string; // e.g. "Moved up from Tier S"
  borderColor?: string; // e.g. "border-green-500"
}

interface TierCardProps {
  tier: string;
  tierLabel: string;
  tierColor: string; // e.g. "from-purple-600 to-purple-700"
  description: string;
  heroes: Hero[];
}

export function TierCard({
  tier,
  tierLabel,
  tierColor,
  description,
  heroes,
}: TierCardProps) {
  return (
    <div className="flex flex-col sm:flex-row mb-4 shadow-lg shadow-teal-600/25 rounded-lg">
      {/* Tier header */}
      <div
        className={cn(
          "h-12 sm:h-auto sm:w-20 shrink-0 flex items-center justify-center rounded-t-lg sm:rounded-s-lg sm:rounded-t-none border-e-2 border-gray-700 bg-linear-to-r",
          tierColor
        )}
      >
        <div className="flex flex-col items-center">
          <span className="text-3xl sm:text-4xl font-bold text-white drop-shadow-md">
            {tier}
          </span>
          <span className="text-xs text-white font-medium hidden sm:block tracking-wider">
            {tierLabel}
          </span>
        </div>
      </div>

      {/* Heroes container */}
      <div className="grow bg-linear-to-br from-charcoal to-gray-800 rounded-b-lg sm:rounded-e-lg sm:rounded-b-none border border-gray-700">
        <div className="p-2 border-b border-teal-500/30">
          <p className="text-xs text-teal-300">{description}</p>
        </div>

        <div className="p-3">
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-2">
            {heroes.map((hero) => (
              <HeroCard key={hero.hero_name} hero={hero} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function HeroCard({ hero }: { hero: Hero }) {
  return (
    <Link
      href={`/heroes/${hero.hero_id}`}
      className="group relative flex flex-col items-center p-1.5 rounded-lg bg-gray-700 text-silver shadow-md transition duration-300 ease-in-out transform hover:-translate-y-1 hover:shadow-teal-500/40 hover:shadow-lg hover:bg-gray-600"
    >
      <div className="relative mb-1">
        <Image
          src={hero.img_src}
          alt={hero.hero_name}
          width={40}
          height={40}
          className={cn(
            "rounded-full border-2 border-charcoal",
            hero.borderColor
          )}
        />

        {/* Role icon */}
        <div className="absolute -top-1 -end-1">
          <Image
            src={hero.roleIcon as string}
            alt={hero.role[0]}
            width={16}
            height={16}
            className="rounded-full bg-gray-900 p-0.5 shadow-md"
          />
        </div>

        {/* Movement badge */}
        {hero.movement && (
          <div
            className="absolute -top-1 -start-1 w-4 h-4 rounded-full flex items-center justify-center text-xs font-bold shadow-lg transition-transform duration-200 transform group-hover:scale-110 bg-green-600 text-white"
            title={hero.movement}
          >
            ↑
          </div>
        )}
      </div>

      <h3 className="font-semibold text-xs text-center leading-tight">
        {hero.hero_name}
      </h3>

      {/* Tooltip */}
      <div className="absolute invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200 bg-gray-900 border border-teal-600 rounded-lg p-2 w-48 -top-24 left-1/2 transform -translate-x-1/2 z-10 shadow-xl">
        <div className="text-xs space-y-1">
          <p>
            <span className="font-semibold text-teal-400">Roles:</span>{" "}
            {hero.role.join(", ")}
          </p>
          <p>
            <span className="font-semibold text-teal-400">Lanes:</span>{" "}
            {hero.lane.join(", ")}
          </p>
          {hero.movement && (
            <p>
              <span className="font-semibold text-teal-400">Movement:</span>{" "}
              <span className="text-green-400 font-medium">{hero.movement}</span>
            </p>
          )}
        </div>
        <div className="absolute -bottom-1.5 start-1/2 transform -translate-x-1/2 rtl:translate-x-1/2 w-3 h-3 bg-gray-900 border-e border-b border-teal-600 rotate-45"></div>
      </div>
    </Link>
  );
}
