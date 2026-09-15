-- Guide builds may omit a battle spell in the source dataset.
ALTER TABLE "GuideBuild" ALTER COLUMN "battle_spell" DROP NOT NULL;
