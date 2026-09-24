import type { HeroSummaryDto } from "./heroes.ts";
import type { ItemDto } from "./items.ts";
import type { PatchSummaryDto } from "./patches.ts";

export interface HomeHeroRateDto {
  id: number;
  hero_name: string;
  img_src: string;
  pick_rate: number;
  win_rate: number;
}

export interface HomeTopItemDto {
  name: string;
  image_path: string;
}

export interface HomeLatestPostDto {
  id: number;
  user_id: number;
  title: string;
  slug: string;
  content: string;
  created_at: string;
  updated_at: string;
  views_count: number;
  is_pinned: number;
  is_locked: number;
  status: string;
  username: string;
  comment_count: number;
  likes: number;
  dislikes: number;
}

export interface HomeTopTierHeroDto {
  id: number;
  hero_name: string;
  img_src: string;
  tier: string;
  score: number;
}

export interface CurrentMetaHeroDto {
  hero_name: string;
  img_src: string;
}

export interface HomeSummaryDto {
  topHeroesByPickRate: HomeHeroRateDto[];
  topHeroesByWinRate: HomeHeroRateDto[];
  topItems: HomeTopItemDto[];
  latestPosts: HomeLatestPostDto[];
  topTierHeroes: HomeTopTierHeroDto[];
  currentMetaHeroes: CurrentMetaHeroDto[];
  latestPatch: PatchSummaryDto | null;
  recommendedHero: HeroSummaryDto | null;
  recommendedItem: ItemDto | null;
}
