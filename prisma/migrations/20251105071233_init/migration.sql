-- CreateTable
CREATE TABLE "heroes" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "hero_id" INTEGER NOT NULL,
    "hero_name" TEXT NOT NULL,
    "img_src" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "lane" TEXT NOT NULL,
    "speciality" TEXT NOT NULL,
    "tier" TEXT NOT NULL,
    "previous_tier" TEXT NOT NULL,
    "score" REAL NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "heroes_hero_id_key" ON "heroes"("hero_id");
