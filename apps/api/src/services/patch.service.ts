import { patchRepository } from "../repositories/patch.repository.js"

export const patchService = {
  async getLatest() {
    const release = await patchRepository.findLatest()
    if (!release) return null
    return {
      id: release.id,
      label: release.label,
      version: release.version,
      source: release.source,
      source_url: release.source_url,
      published_at: release.published_at,
      captured_at: release.captured_at,
      notes: release.notes,
      patch_changes: release.patch_changes
    }
  },

  async getByLabel(label: string) {
    const release = await patchRepository.findByLabel(label)
    if (!release) return null
    return {
      id: release.id,
      label: release.label,
      version: release.version,
      source: release.source,
      source_url: release.source_url,
      published_at: release.published_at,
      captured_at: release.captured_at,
      notes: release.notes,
      patch_changes: release.patch_changes
    }
  },

  async getByHero(heroName: string) {
    return patchRepository.findChangesByHero(heroName)
  }
}