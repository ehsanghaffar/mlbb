-- AlterTable
ALTER TABLE "Hero" ADD COLUMN     "ban_rate" DOUBLE PRECISION,
ADD COLUMN     "base_stats" JSONB,
ADD COLUMN     "basic_attack_type" TEXT,
ADD COLUMN     "contested" BOOLEAN,
ADD COLUMN     "damage_type" TEXT,
ADD COLUMN     "insight" JSONB,
ADD COLUMN     "lore" TEXT,
ADD COLUMN     "price_diamond" INTEGER,
ADD COLUMN     "price_gold" INTEGER,
ADD COLUMN     "primary_role" TEXT,
ADD COLUMN     "ratings" JSONB,
ADD COLUMN     "region" TEXT,
ADD COLUMN     "release_date" TEXT,
ADD COLUMN     "skill_resource" TEXT,
ADD COLUMN     "statistics_updated_at" TIMESTAMP(3),
ADD COLUMN     "stats_growth" JSONB,
ADD COLUMN     "stats_level_15" JSONB,
ADD COLUMN     "tier_ban_rate" DOUBLE PRECISION,
ADD COLUMN     "tier_score" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "Skill" ADD COLUMN     "cooldown" TEXT,
ADD COLUMN     "cost" TEXT,
ADD COLUMN     "fandom_name" TEXT,
ADD COLUMN     "fandom_type" TEXT,
ADD COLUMN     "image_url" TEXT;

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
    "battle_spell" TEXT NOT NULL,
    "emblem" JSONB NOT NULL,

    CONSTRAINT "GuideBuild_pkey" PRIMARY KEY ("guide_hero_id","guide_id","id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ExtraSkill_hero_id_skill_key_key" ON "ExtraSkill"("hero_id", "skill_key");

-- CreateIndex
CREATE UNIQUE INDEX "RelatedHero_hero_id_related_hero_id_key" ON "RelatedHero"("hero_id", "related_hero_id");

-- CreateIndex
CREATE UNIQUE INDEX "Statistic_hero_id_timeframe_id_rank_id_created_at_key" ON "Statistic"("hero_id", "timeframe_id", "rank_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "Relation_hero_id_related_hero_id_type_key" ON "Relation"("hero_id", "related_hero_id", "type");

-- CreateIndex
CREATE UNIQUE INDEX "Skill_hero_id_skill_key_key" ON "Skill"("hero_id", "skill_key");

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
