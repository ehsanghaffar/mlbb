import { prisma } from "@mlbb/db/client"
import type { EmblemModel } from "../types/prisma.js"

export const emblemRepository = {
  async findAll(): Promise<EmblemModel[]> {
    return prisma.emblem.findMany({
      orderBy: [{ name: "asc" }, { id: "asc" }],
      select: {
        id: true,
        name: true,
        img_src: true,
        attributes: true
      }
    })
  }
}