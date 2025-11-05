import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { HeroModel } from "@/types/prisma"

export async function GET() {
  try {
    const heroes = await prisma.hero.findMany({
      orderBy: [
        { score: 'desc' }
      ]
    })

    // Transform database records to match the expected API format
    // TODO: Define Hero type properly
    const heroesData = heroes.map((hero: HeroModel) => ({
      hero_id: hero.heroId,
      hero_name: hero.heroName,
      img_src: hero.imgSrc,
      role: JSON.parse(hero.role),
      lane: JSON.parse(hero.lane),
      speciality: JSON.parse(hero.speciality),
      tier: hero.tier,
      previous_tier: hero.previousTier,
      score: hero.score,
    }))

    return NextResponse.json({
      success: true,
      message: "Hero tiers retrieved successfully",
      data: heroesData,
    })
  } catch (error) {
    console.error("Error fetching heroes:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch hero tiers",
        data: [],
      },
      { status: 500 }
    )
  }
}
