import { emblemRepository } from "../repositories/emblem.repository.js"
import type { EmblemModel } from "../types/prisma.js"

function formatAttributeLabel(value: string): string {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim()
}

function normalizeEmblemAttributes(value: unknown): Array<{ label: string; value: string }> {
  if (!value || typeof value !== "object") return []

  const attributes: Array<{ label: string; value: string }> = []
  const append = (label: string, item: unknown) => {
    if (item === null || item === undefined) return
    if (typeof item === "string" || typeof item === "number" || typeof item === "boolean") {
      attributes.push({ label: formatAttributeLabel(label), value: String(item) })
      return
    }
    if (Array.isArray(item)) {
      item.forEach((entry, index) => append(`${label} ${index + 1}`, entry))
      return
    }
    if (typeof item === "object") {
      Object.entries(item).forEach(([key, entry]) => append(label ? `${label}: ${key}` : key, entry))
    }
  }

  Object.entries(value).forEach(([key, item]) => append(key, item))
  return attributes.slice(0, 12)
}

export const emblemService = {
  async getAll() {
    const emblems = await emblemRepository.findAll()
    return {
      success: true,
      message: "Fetched from API",
      data: emblems.map((emblem: EmblemModel) => ({
        id: emblem.id,
        name: emblem.name || `Emblem ${emblem.id}`,
        imgSrc: emblem.img_src || null,
        attributes: normalizeEmblemAttributes(emblem.attributes)
      }))
    }
  }
}