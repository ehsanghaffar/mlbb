-- CreateEnum
CREATE TYPE "RelationType" AS ENUM ('counters', 'weak_against', 'synergies');

-- CreateTable
CREATE TABLE "Hero" (
    "id" INTEGER NOT NULL,
    "hero_name" TEXT NOT NULL,
    "channel_id" INTEGER NOT NULL,
    "img_src" TEXT NOT NULL,
    "tier" TEXT NOT NULL,
    "previous_tier" TEXT,
    "score" DOUBLE PRECISION NOT NULL,
    "role" JSONB NOT NULL,
    "lane" JSONB NOT NULL,
    "speciality" JSONB NOT NULL,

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

    CONSTRAINT "Skill_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Statistic" ADD CONSTRAINT "Statistic_hero_id_fkey" FOREIGN KEY ("hero_id") REFERENCES "Hero"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Relation" ADD CONSTRAINT "Relation_hero_id_fkey" FOREIGN KEY ("hero_id") REFERENCES "Hero"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Skill" ADD CONSTRAINT "Skill_hero_id_fkey" FOREIGN KEY ("hero_id") REFERENCES "Hero"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
