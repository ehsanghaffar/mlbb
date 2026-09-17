-- CreateTable "PatchRelease"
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

-- CreateTable "PatchChange"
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
CREATE UNIQUE INDEX "PatchRelease_label_key" ON "PatchRelease"("label");

-- CreateIndex
CREATE UNIQUE INDEX "PatchChange_patch_release_id_subject_identifier_key" ON "PatchChange"("patch_release_id", "subject_identifier");

-- AddForeignKey
ALTER TABLE "PatchChange" ADD CONSTRAINT "PatchChange_patch_release_id_fkey" FOREIGN KEY ("patch_release_id") REFERENCES "PatchRelease"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
