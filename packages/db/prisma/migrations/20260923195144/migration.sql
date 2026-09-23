/*
  Warnings:

  - You are about to drop the `DiscussionPost` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Emblem` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ExtraSkill` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Guide` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `GuideBuild` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Hero` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Item` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PatchChange` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PatchRelease` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Rank` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RelatedHero` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Relation` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Skill` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Statistic` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "DiscussionPost" DROP CONSTRAINT "DiscussionPost_hero_id_fkey";

-- DropForeignKey
ALTER TABLE "ExtraSkill" DROP CONSTRAINT "ExtraSkill_hero_id_fkey";

-- DropForeignKey
ALTER TABLE "Guide" DROP CONSTRAINT "Guide_hero_id_fkey";

-- DropForeignKey
ALTER TABLE "GuideBuild" DROP CONSTRAINT "GuideBuild_guide_hero_id_guide_id_fkey";

-- DropForeignKey
ALTER TABLE "PatchChange" DROP CONSTRAINT "PatchChange_patch_release_id_fkey";

-- DropForeignKey
ALTER TABLE "Rank" DROP CONSTRAINT "Rank_hero_id_fkey";

-- DropForeignKey
ALTER TABLE "RelatedHero" DROP CONSTRAINT "RelatedHero_hero_id_fkey";

-- DropForeignKey
ALTER TABLE "Relation" DROP CONSTRAINT "Relation_hero_id_fkey";

-- DropForeignKey
ALTER TABLE "Skill" DROP CONSTRAINT "Skill_hero_id_fkey";

-- DropForeignKey
ALTER TABLE "Statistic" DROP CONSTRAINT "Statistic_hero_id_fkey";

-- DropTable
DROP TABLE "DiscussionPost";

-- DropTable
DROP TABLE "Emblem";

-- DropTable
DROP TABLE "ExtraSkill";

-- DropTable
DROP TABLE "Guide";

-- DropTable
DROP TABLE "GuideBuild";

-- DropTable
DROP TABLE "Hero";

-- DropTable
DROP TABLE "Item";

-- DropTable
DROP TABLE "PatchChange";

-- DropTable
DROP TABLE "PatchRelease";

-- DropTable
DROP TABLE "Rank";

-- DropTable
DROP TABLE "RelatedHero";

-- DropTable
DROP TABLE "Relation";

-- DropTable
DROP TABLE "Skill";

-- DropTable
DROP TABLE "Statistic";

-- DropEnum
DROP TYPE "RelationType";
