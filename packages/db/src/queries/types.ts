export type HeroListSort =
  "score_desc" | "score_asc" | "name_asc" | "name_desc";

export type HeroRelationType = "counters" | "weak_against" | "synergies";

export type HeroMatchupSort =
  "score_desc" | "score_asc" | "name_asc" | "name_desc";

export interface IdCursor {
  id: number;
}

export interface StringIdCursor {
  id: string;
}

export interface HeroListQuery {
  search?: string;
  roles?: string[];
  lanes?: string[];
  tiers?: string[];
  sort?: HeroListSort;
  cursor?: IdCursor;
  limit?: number;
}

export interface HeroSummaryRecord {
  id: number;
  hero_name: string;
  img_src: string;
  role: unknown;
  lane: unknown;
  speciality: unknown;
  tier: string;
  previous_tier: string | null;
  score: number;
}

export interface HeroStatisticRecord {
  id: number;
  hero_id: number;
  pick_rate: number;
  win_rate: number;
  ban_rate: number;
  rank_name: string;
  rank_id: number;
  timeframe_name: string;
  timeframe_id: number;
  created_at: Date;
}

export interface HeroRelationRecord {
  id: number;
  hero_id: number;
  related_hero_id: number;
  type: HeroRelationType;
  tier: string;
  weighted_score: number;
  hero_name: string;
  img_src: string;
  role: unknown;
  lane: unknown;
  speciality: unknown;
}

export interface HeroSkillRecord {
  skill_key: string;
  skill_name: string;
  skill_type: string | null;
  skill_description: string;
  skill_image_path: string;
  skill_scaling: unknown;
  skill_effects: unknown;
  image_url: string | null;
  cooldown: string | null;
  cost: string | null;
  fandom_type: string | null;
  fandom_name: string | null;
}

export interface HeroExtraSkillRecord {
  skill_key: string;
  source_skill_key: string;
  skill_name: string;
  skill_type: string;
  skill_description: string;
  cooldown: string | null;
  cost: string | null;
  skill_scaling: unknown;
  skill_effects: unknown;
}

export interface HeroRankRecord {
  id: number;
  name: string;
}

export interface HeroDiscussionPostRecord {
  id: number;
  title: string;
  slug: string;
  views_count: number;
  created_at: Date;
  author: string;
}

export interface HeroRelatedRecord {
  id: number;
  related_hero_id: number;
  hero_name: string;
  img_src: string;
  role: string;
  primary_role: string;
  tier: string;
  score: number;
}

export interface HeroGuideBuildRecord {
  id: number;
  title: string;
  battle_spell: string | null;
  emblem: unknown;
}

export interface HeroGuideRecord {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  gameplay_strategy: string;
  upvotes: number;
  downvotes: number;
  created_at: Date;
  updated_at: Date;
  author: unknown;
  builds: HeroGuideBuildRecord[];
}

export interface HeroDetailRecord {
  id: number;
  hero_name: string;
  channel_id: number;
  img_src: string;
  role: unknown;
  lane: unknown;
  speciality: unknown;
  tier: string;
  previous_tier: string | null;
  score: number;
  statistics: HeroStatisticRecord[];
  relations: HeroRelationRecord[];
  skills: HeroSkillRecord[];
  extra_skills: HeroExtraSkillRecord[];
  ranks: HeroRankRecord[];
  discussion_posts: HeroDiscussionPostRecord[];
  related_heroes: HeroRelatedRecord[];
  guides: HeroGuideRecord[];
  primary_role: string | null;
  ban_rate: number | null;
  contested: boolean | null;
  lore: string | null;
  region: string | null;
  release_date: string | null;
  price_gold: number | null;
  price_diamond: number | null;
  damage_type: string | null;
  basic_attack_type: string | null;
  skill_resource: string | null;
  base_stats: unknown;
  ratings: unknown;
  stats_level_15: unknown;
  stats_growth: unknown;
  tier_score: number | null;
  tier_ban_rate: number | null;
  insight: unknown;
  statistics_updated_at: Date | null;
}

export interface HeroMatchupQuery {
  heroName: string;
  relationType: HeroRelationType;
  sort?: HeroMatchupSort;
  cursor?: IdCursor;
  limit?: number;
}

export type HeroMatchupRecord = Omit<HeroRelationRecord, "hero_id" | "type">;

export interface HeroCounterOptionRecord {
  id: number;
  hero_name: string;
  img_src: string;
  role: unknown;
  lane: unknown;
  tier: string;
  score: number;
  counters: HeroMatchupRecord[];
}

export interface HeroBatchQueryResult {
  records: HeroDetailRecord[];
  missingNames: string[];
}

export interface StatisticScope {
  heroId: number;
  rankId: number;
  timeframeId: number;
}

export interface StatisticListQuery extends StatisticScope {
  sort?: "created_at_desc" | "created_at_asc";
  cursor?: IdCursor;
  limit?: number;
}

export type StatisticRecord = HeroStatisticRecord;

export type StatisticLeaderSort = "pick_rate_desc" | "win_rate_desc";

export interface StatisticLeaderQuery {
  rankId: number;
  timeframeId: number;
  sort: StatisticLeaderSort;
  limit: number;
}

export interface StatisticLeaderRecord extends StatisticRecord {
  hero_name: string;
  img_src: string;
}

export interface EmblemListQuery {
  search?: string;
  sort?: "name_asc" | "name_desc";
  cursor?: IdCursor;
  limit?: number;
}

export interface EmblemRecord {
  id: number;
  name: string;
  img_src: string | null;
  attributes: unknown;
}

export interface ItemListQuery {
  search?: string;
  category?: string;
  sort?: "id_asc" | "id_desc";
  cursor?: IdCursor;
  limit?: number;
}

export interface ItemRecord {
  id: number;
  name: string;
  display_name: string;
  category: string;
  stats: unknown;
  passive_name: string | null;
  passive_type: string | null;
  passive_desc: string | null;
  price_total: number | null;
  price_sell: number | null;
  sellable: number | null;
  tags: unknown;
  image_path: string | null;
}

export interface PatchChangeRecord {
  id: string;
  patch_release_id: string;
  subject_type: string;
  subject_identifier: string;
  change_type: string;
  summary: string;
  excerpt: string | null;
  created_at: Date;
}

export interface PatchChangeWithReleaseRecord extends PatchChangeRecord {
  patch_release: {
    id: string;
    label: string;
    version: string | null;
  };
}

export interface PatchReleaseSummaryRecord {
  id: string;
  label: string;
  version: string | null;
  source: string;
  source_url: string | null;
  published_at: Date | null;
  captured_at: Date;
  notes: string | null;
  patch_changes?: PatchChangeRecord[];
}

export interface PatchReleaseDetailRecord extends PatchReleaseSummaryRecord {
  patch_changes: PatchChangeRecord[];
}

export interface PatchChangeListQuery {
  patchReleaseId?: string;
  subjectType?: string;
  subjectIdentifier?: string;
  sort?: "created_at_desc" | "created_at_asc";
  cursor?: StringIdCursor;
  limit?: number;
  includeRelease?: boolean;
}

export interface PatchChangeInput {
  subjectType: string;
  subjectIdentifier: string;
  changeType: string;
  summary: string;
  excerpt?: string | null;
}

export interface PatchSnapshotInput {
  label: string;
  version?: string | null;
  source: string;
  sourceUrl?: string | null;
  publishedAt?: Date | null;
  capturedAt?: Date;
  notes?: string | null;
  replaceChanges: boolean;
  changes: PatchChangeInput[];
}
