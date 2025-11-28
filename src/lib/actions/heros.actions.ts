"use server"

import prisma from "@/lib/prisma"
import { Role, Tier } from "@/types/hero";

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

export const fetchHerosByTier = async (tier: Tier) => {
  try {
    const heroes = await prisma.hero.findMany({
      where: { tier: tier },
      orderBy: [
        { score: 'desc' }
      ]
    })
    const selectedHeros = await heroes
    return selectedHeros;
  } catch (error) {
    console.error("Error fetching heroes by tier:", error);
    return [];
  }
}


export const fetchSingleHero = async (id: number) => {
  try {
    const hero = await prisma.hero.findUnique({
      where: { id: id },
      include: {
        skills: true,
        relations: true
      }
    })
    return hero;
  } catch (error) {
    console.error("Error fetching single hero:", error);
    return null;
  }
}
