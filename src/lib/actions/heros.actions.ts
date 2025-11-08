"use server"

import prisma from "@/lib/prisma"

export const fetchAllHeros = async () => {
  try {
    const heroes = await prisma.hero.findMany({
      orderBy: [
        { score: 'desc' }
      ]
    })
    return heroes;
  } catch (error) {
    console.error("Error fetching all heroes:", error);
    return [];
  }
}

export const fetchHerosByTier = async (tier: string) => {
  try {
    const heroes = await prisma.hero.findMany({
      where: {
        ...(tier && { tier }),
      },
      orderBy: [
        { score: 'desc' }
      ]
    })
    return heroes
  } catch (error) {
    console.error("Error fetching heroes by tier:", error);
    return [];
  }
}
