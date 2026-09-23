import { prisma } from "@mlbb/db/client"
import type { PatchReleaseWithChanges, PatchChangeModel } from "../types/prisma.js"

export const patchRepository = {
  async findLatest(): Promise<PatchReleaseWithChanges | null> {
    return prisma.patchRelease.findFirst({
      orderBy: { captured_at: "desc" },
      include: { patch_changes: true }
    })
  },

  async findByLabel(label: string): Promise<PatchReleaseWithChanges | null> {
    return prisma.patchRelease.findUnique({
      where: { label },
      include: { patch_changes: true }
    })
  },

  async findChangesByHero(heroName: string): Promise<PatchChangeModel[]> {
    return prisma.patchChange.findMany({
      where: {
        subject_type: "hero",
        subject_identifier: heroName
      },
      include: { patch_release: true },
      orderBy: { created_at: "desc" }
    })
  }
}