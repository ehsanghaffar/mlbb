import { describe, expect, it } from "@jest/globals";
import type {
  HeroDetailRecord,
  HeroSummaryRecord,
} from "@mlbb/db/queries/types";
import { mapEmblemAttributes } from "../src/internal/mappers/emblems.ts";
import {
  mapHeroDetail,
  mapHeroSummary,
} from "../src/internal/mappers/heroes.ts";
import {
  mapJsonStringArray,
  parseJsonWriteValue,
  toReadJsonValue,
} from "../src/internal/mappers/json.ts";
import { mapPatchSummary } from "../src/internal/mappers/patches.ts";
import { ApiValidationError } from "../src/internal/errors.ts";

function createHeroDetail(
  overrides: Partial<HeroDetailRecord> = {},
): HeroDetailRecord {
  return {
    id: 1,
    hero_name: "Miya",
    channel_id: 10,
    img_src: "/miya.png",
    role: ["Marksman"],
    lane: ["Gold Lane"],
    speciality: ["Burst"],
    tier: "S",
    previous_tier: "A",
    score: 95,
    statistics: [
      {
        id: 1,
        hero_id: 1,
        pick_rate: 10,
        win_rate: 55,
        ban_rate: 2,
        rank_name: "ALL",
        rank_id: 1,
        timeframe_name: "Past 7 days",
        timeframe_id: 1,
        created_at: new Date("2026-01-01T00:00:00.000Z"),
      },
    ],
    relations: [
      {
        id: 1,
        hero_id: 1,
        related_hero_id: 2,
        type: "counters",
        hero_name: "Claude",
        img_src: "/claude.png",
        role: ["Tank"],
        lane: ["Roam"],
        speciality: ["CrowdControl"],
        weighted_score: 80,
        tier: "A",
      },
    ],
    skills: [
      {
        skill_key: "passive",
        skill_name: "Passive",
        skill_type: null,
        skill_description: "Description",
        skill_image_path: "/passive.png",
        skill_scaling: null,
        skill_effects: { attack_effects: "bonus" },
        image_url: null,
        cooldown: null,
        cost: null,
        fandom_type: null,
        fandom_name: null,
      },
    ],
    extra_skills: [],
    ranks: [{ id: 1, name: "Warrior" }],
    discussion_posts: [
      {
        id: 1,
        title: "Guide",
        slug: "guide",
        views_count: 10,
        created_at: new Date("2026-01-02T00:00:00.000Z"),
        author: "Player",
      },
    ],
    related_heroes: [
      {
        id: 1,
        related_hero_id: 2,
        hero_name: "Claude",
        img_src: "/claude.png",
        role: "Tank",
        primary_role: "Tank",
        tier: "A",
        score: 80,
      },
    ],
    guides: [
      {
        id: 1,
        title: "Build",
        slug: "build",
        description: null,
        gameplay_strategy: "Farm safely",
        upvotes: 3,
        downvotes: 0,
        created_at: new Date("2026-01-03T00:00:00.000Z"),
        updated_at: new Date("2026-01-04T00:00:00.000Z"),
        author: { name: "Player" },
        builds: [
          {
            id: 1,
            title: "Core",
            battle_spell: null,
            emblem: [{ name: "Talent" }],
          },
        ],
      },
    ],
    primary_role: "Marksman",
    ban_rate: 2,
    contested: false,
    lore: null,
    region: null,
    release_date: null,
    price_gold: null,
    price_diamond: null,
    damage_type: null,
    basic_attack_type: null,
    skill_resource: null,
    base_stats: null,
    ratings: null,
    stats_level_15: null,
    stats_growth: null,
    tier_score: 95,
    tier_ban_rate: 2,
    insight: null,
    statistics_updated_at: new Date("2026-01-05T00:00:00.000Z"),
    ...overrides,
  };
}

function createHeroSummary(
  overrides: Partial<HeroSummaryRecord> = {},
): HeroSummaryRecord {
  return {
    id: 1,
    hero_name: "Miya",
    img_src: "/miya.png",
    role: ["Marksman"],
    lane: ["Gold Lane"],
    speciality: ["Burst"],
    tier: "S",
    previous_tier: "A",
    score: 95,
    ...overrides,
  };
}

describe("runtime mappers", () => {
  it("normalizes malformed JSON arrays and enum values", () => {
    const summary = mapHeroSummary(
      createHeroSummary({
        role: '["Mage","Unknown"]',
        lane: "not-json",
        speciality: [1, true, "Burst"],
        tier: "S+",
        previous_tier: "Unknown",
      }),
    );

    expect(summary).toMatchObject({
      role: ["Mage"],
      lane: [],
      speciality: ["Burst"],
      tier: "D",
      previous_tier: "D",
    });
    expect(mapJsonStringArray('["Mage",2,true]')).toEqual([
      "Mage",
      "2",
      "true",
    ]);
  });

  it("normalizes legacy speciality labels", () => {
    const summary = mapHeroSummary(
      createHeroSummary({
        speciality: ["Crowd Control", "Magic Damage", "Mixed Damage"],
      }),
    );

    expect(summary.speciality).toEqual([
      "CrowdControl",
      "MagicDamage",
      "MixedDamage",
    ]);
  });

  it("maps hero details, relations, dates, and persisted JSON safely", () => {
    const record = createHeroDetail({
      statistics: [
        {
          ...createHeroDetail().statistics[0]!,
          created_at: new Date("invalid"),
        },
      ],
      relations: [
        {
          ...createHeroDetail().relations[0]!,
          role: ["Unknown"],
          speciality: "not-json",
        },
      ],
      skills: [
        {
          ...createHeroDetail().skills[0]!,
          skill_scaling: { levels: ["bad"] },
        },
      ],
      insight: { invalid: () => "value" },
      statistics_updated_at: new Date("invalid"),
    });

    const hero = mapHeroDetail(record);

    expect(hero.counters[0]).toMatchObject({ role: [], speciality: [] });
    expect(hero.skills[0]?.skill_scaling).toBeNull();
    expect(hero.insight).toEqual({ invalid: null });
    expect(hero.statistics[0]?.created_at).toBe("1970-01-01T00:00:00.000Z");
    expect(hero.statisticsUpdatedAt).toBeNull();
  });

  it("normalizes emblem attributes", () => {
    expect(
      mapEmblemAttributes('{"criticalDamage":15,"nested":{"value":true}}'),
    ).toEqual([
      { label: "critical Damage", value: "15" },
      { label: "nested: value", value: "true" },
    ]);
    expect(mapEmblemAttributes(["HP +500", "ATK +20"])).toEqual([
      { label: "Attribute 1", value: "HP +500" },
      { label: "Attribute 2", value: "ATK +20" },
    ]);
  });

  it("maps patch records with deterministic enum and date fallbacks", () => {
    const patch = mapPatchSummary({
      id: "release-1",
      label: "Session 42",
      version: null,
      source: "mobilelegends.com",
      source_url: null,
      published_at: null,
      captured_at: new Date("invalid"),
      notes: null,
    });

    expect(patch.published_at).toBeNull();
    expect(patch.captured_at).toBe("1970-01-01T00:00:00.000Z");
  });

  it("accepts strict JSON writes and rejects unsupported values", () => {
    expect(parseJsonWriteValue({ nested: [1, true, null] })).toEqual({
      nested: [1, true, null],
    });
    expect(toReadJsonValue({ invalid: Number.NaN })).toEqual({ invalid: null });
    expect(() => parseJsonWriteValue({ invalid: undefined })).toThrow(
      ApiValidationError,
    );
    expect(() => parseJsonWriteValue(new Date())).toThrow(ApiValidationError);

    const circular: { self?: unknown } = {};
    circular.self = circular;
    expect(() => parseJsonWriteValue(circular)).toThrow(ApiValidationError);
  });
});
