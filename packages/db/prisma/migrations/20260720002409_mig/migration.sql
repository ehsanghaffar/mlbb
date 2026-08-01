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
