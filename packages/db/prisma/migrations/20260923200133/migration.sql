-- CreateEnum
CREATE TYPE "RelationType" AS ENUM ('counters', 'weak_against', 'synergies');

-- CreateTable
CREATE TABLE "Hero" (
    "id" INTEGER NOT NULL,
    "hero_name" TEXT NOT NULL,
    "channel_id" INTEGER NOT NULL,
    "img_src" TEXT NOT NULL,
    "primary_role" TEXT,
    "tier" TEXT NOT NULL,
    "previous_tier" TEXT,
    "score" DOUBLE PRECISION NOT NULL,
    "ban_rate" DOUBLE PRECISION,
    "contested" BOOLEAN,
    "role" JSONB NOT NULL,
    "lane" JSONB NOT NULL,
    "speciality" JSONB NOT NULL,
    "lore" TEXT,
    "region" TEXT,
    "release_date" TEXT,
    "price_gold" INTEGER,
    "price_diamond" INTEGER,
    "damage_type" TEXT,
    "basic_attack_type" TEXT,
    "skill_resource" TEXT,
    "base_stats" JSONB,
    "ratings" JSONB,
    "stats_level_15" JSONB,
    "stats_growth" JSONB,
    "tier_score" DOUBLE PRECISION,
    "tier_ban_rate" DOUBLE PRECISION,
    "insight" JSONB,
    "statistics_updated_at" TIMESTAMP(3),

    CONSTRAINT "Hero_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Statistic" (
    "id" SERIAL NOT NULL,
    "hero_id" INTEGER NOT NULL,
    "pick_rate" DOUBLE PRECISION NOT NULL,
    "win_rate" DOUBLE PRECISION NOT NULL,
    "ban_rate" DOUBLE PRECISION NOT NULL,
    "rank_name" TEXT NOT NULL,
    "rank_id" INTEGER NOT NULL,
    "timeframe_name" TEXT NOT NULL,
    "timeframe_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Statistic_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Relation" (
    "id" SERIAL NOT NULL,
    "hero_id" INTEGER NOT NULL,
    "related_hero_id" INTEGER NOT NULL,
    "type" "RelationType" NOT NULL,
    "tier" TEXT NOT NULL,
    "weighted_score" DOUBLE PRECISION NOT NULL,
    "hero_name" TEXT NOT NULL,
    "img_src" TEXT NOT NULL,
    "role" JSONB NOT NULL,
    "lane" JSONB NOT NULL,
    "speciality" JSONB NOT NULL,

    CONSTRAINT "Relation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Skill" (
    "id" SERIAL NOT NULL,
    "hero_id" INTEGER NOT NULL,
    "skill_key" TEXT NOT NULL,
    "skill_name" TEXT NOT NULL,
    "skill_type" TEXT,
    "skill_description" TEXT NOT NULL,
    "skill_image_path" TEXT NOT NULL,
    "skill_scaling" JSONB,
    "skill_effects" JSONB,
    "image_url" TEXT,
    "cooldown" TEXT,
    "cost" TEXT,
    "fandom_type" TEXT,
    "fandom_name" TEXT,

    CONSTRAINT "Skill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExtraSkill" (
    "id" SERIAL NOT NULL,
    "hero_id" INTEGER NOT NULL,
    "skill_key" TEXT NOT NULL,
    "source_skill_key" TEXT NOT NULL,
    "skill_name" TEXT NOT NULL,
    "skill_type" TEXT NOT NULL,
    "skill_description" TEXT NOT NULL,
    "cooldown" TEXT,
    "cost" TEXT,
    "skill_scaling" JSONB,
    "skill_effects" JSONB,

    CONSTRAINT "ExtraSkill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Rank" (
    "id" INTEGER NOT NULL,
    "hero_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Rank_pkey" PRIMARY KEY ("hero_id","id")
);

-- CreateTable
CREATE TABLE "DiscussionPost" (
    "id" INTEGER NOT NULL,
    "hero_id" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "views_count" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "author" TEXT NOT NULL,

    CONSTRAINT "DiscussionPost_pkey" PRIMARY KEY ("hero_id","id")
);

-- CreateTable
CREATE TABLE "RelatedHero" (
    "id" SERIAL NOT NULL,
    "hero_id" INTEGER NOT NULL,
    "related_hero_id" INTEGER NOT NULL,
    "hero_name" TEXT NOT NULL,
    "img_src" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "primary_role" TEXT NOT NULL,
    "tier" TEXT NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "RelatedHero_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Guide" (
    "id" INTEGER NOT NULL,
    "hero_id" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "gameplay_strategy" TEXT NOT NULL,
    "upvotes" INTEGER NOT NULL,
    "downvotes" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "author" JSONB NOT NULL,

    CONSTRAINT "Guide_pkey" PRIMARY KEY ("hero_id","id")
);

-- CreateTable
CREATE TABLE "GuideBuild" (
    "id" INTEGER NOT NULL,
    "guide_hero_id" INTEGER NOT NULL,
    "guide_id" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "battle_spell" TEXT,
    "emblem" JSONB NOT NULL,

    CONSTRAINT "GuideBuild_pkey" PRIMARY KEY ("guide_hero_id","guide_id","id")
);

-- CreateTable
CREATE TABLE "Item" (
    "id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "display_name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "stats" JSONB,
    "passive_name" TEXT,
    "passive_type" TEXT,
    "passive_desc" TEXT,
    "price_total" INTEGER,
    "price_sell" INTEGER,
    "sellable" INTEGER,
    "tags" JSONB,
    "image_path" TEXT,

    CONSTRAINT "Item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Emblem" (
    "id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "img_src" TEXT,
    "attributes" JSONB,

    CONSTRAINT "Emblem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PatchRelease" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "version" TEXT,
    "source" TEXT NOT NULL,
    "source_url" TEXT,
    "published_at" TIMESTAMP(3),
    "captured_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PatchRelease_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PatchChange" (
    "id" TEXT NOT NULL,
    "patch_release_id" TEXT NOT NULL,
    "subject_type" TEXT NOT NULL,
    "subject_identifier" TEXT NOT NULL,
    "change_type" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "excerpt" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PatchChange_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Statistic_hero_id_timeframe_id_rank_id_created_at_key" ON "Statistic"("hero_id", "timeframe_id", "rank_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "Relation_hero_id_related_hero_id_type_key" ON "Relation"("hero_id", "related_hero_id", "type");

-- CreateIndex
CREATE UNIQUE INDEX "Skill_hero_id_skill_key_key" ON "Skill"("hero_id", "skill_key");

-- CreateIndex
CREATE UNIQUE INDEX "ExtraSkill_hero_id_skill_key_skill_name_key" ON "ExtraSkill"("hero_id", "skill_key", "skill_name");

-- CreateIndex
CREATE UNIQUE INDEX "RelatedHero_hero_id_related_hero_id_key" ON "RelatedHero"("hero_id", "related_hero_id");

-- CreateIndex
CREATE UNIQUE INDEX "PatchRelease_label_key" ON "PatchRelease"("label");

-- CreateIndex
CREATE UNIQUE INDEX "PatchChange_patch_release_id_subject_identifier_key" ON "PatchChange"("patch_release_id", "subject_identifier");

-- AddForeignKey
ALTER TABLE "Statistic" ADD CONSTRAINT "Statistic_hero_id_fkey" FOREIGN KEY ("hero_id") REFERENCES "Hero"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Relation" ADD CONSTRAINT "Relation_hero_id_fkey" FOREIGN KEY ("hero_id") REFERENCES "Hero"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Skill" ADD CONSTRAINT "Skill_hero_id_fkey" FOREIGN KEY ("hero_id") REFERENCES "Hero"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExtraSkill" ADD CONSTRAINT "ExtraSkill_hero_id_fkey" FOREIGN KEY ("hero_id") REFERENCES "Hero"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rank" ADD CONSTRAINT "Rank_hero_id_fkey" FOREIGN KEY ("hero_id") REFERENCES "Hero"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiscussionPost" ADD CONSTRAINT "DiscussionPost_hero_id_fkey" FOREIGN KEY ("hero_id") REFERENCES "Hero"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RelatedHero" ADD CONSTRAINT "RelatedHero_hero_id_fkey" FOREIGN KEY ("hero_id") REFERENCES "Hero"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Guide" ADD CONSTRAINT "Guide_hero_id_fkey" FOREIGN KEY ("hero_id") REFERENCES "Hero"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GuideBuild" ADD CONSTRAINT "GuideBuild_guide_hero_id_guide_id_fkey" FOREIGN KEY ("guide_hero_id", "guide_id") REFERENCES "Guide"("hero_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatchChange" ADD CONSTRAINT "PatchChange_patch_release_id_fkey" FOREIGN KEY ("patch_release_id") REFERENCES "PatchRelease"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
