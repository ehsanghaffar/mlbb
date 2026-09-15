DROP INDEX "ExtraSkill_hero_id_skill_key_key";

CREATE UNIQUE INDEX "ExtraSkill_hero_id_skill_key_skill_name_key"
ON "ExtraSkill"("hero_id", "skill_key", "skill_name");
