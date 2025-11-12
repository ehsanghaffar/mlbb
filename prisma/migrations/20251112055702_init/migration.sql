-- CreateTable
CREATE TABLE "heroes" (
    "id" SERIAL NOT NULL,
    "hero_id" INTEGER NOT NULL,
    "hero_name" TEXT NOT NULL,
    "img_src" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "lane" TEXT NOT NULL,
    "speciality" TEXT NOT NULL,
    "tier" TEXT NOT NULL,
    "previous_tier" TEXT NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "heroes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "heroes_hero_id_key" ON "heroes"("hero_id");
