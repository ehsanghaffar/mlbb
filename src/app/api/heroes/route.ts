import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { HeroModel } from "@/types/prisma"

// GET all heroes
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const tier = searchParams.get('tier')
    const role = searchParams.get('role')
    const lane = searchParams.get('lane')

    const heroes = await prisma.hero.findMany({
      where: {
        ...(tier && { tier }),
      },
      orderBy: [
        { score: 'desc' }
      ]
    })

    // Filter by role or lane if specified (stored as JSON strings)
    let filteredHeroes = heroes
    if (role) {
            filteredHeroes = filteredHeroes.filter((hero: HeroModel): boolean =>
              JSON.parse(hero.role).includes(role)
            )
    }
    if (lane) {
      filteredHeroes = filteredHeroes.filter((hero: HeroModel): boolean =>
        JSON.parse(hero.lane).includes(lane)
      )
    }

    // Transform database records to match the expected API format
    const heroesData = filteredHeroes.map((hero: HeroModel) => ({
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
      message: "Heroes retrieved successfully",
      data: heroesData,
    })
  } catch (error) {
    console.error("Error fetching heroes:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch heroes",
        data: [],
      },
      { status: 500 }
    )
  }
}

// POST create a new hero
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { hero_id, hero_name, img_src, role, lane, speciality, tier, previous_tier, score } = body

    // Validate required fields
    if (!hero_id || !hero_name || !img_src || !role || !lane || !speciality || !tier || !score) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing required fields",
        },
        { status: 400 }
      )
    }

    const hero = await prisma.hero.create({
      data: {
        heroId: hero_id,
        heroName: hero_name,
        imgSrc: img_src,
        role: JSON.stringify(role),
        lane: JSON.stringify(lane),
        speciality: JSON.stringify(speciality),
        tier,
        previousTier: previous_tier || tier,
        score,
      },
    })

    return NextResponse.json(
      {
        success: true,
        message: "Hero created successfully",
        data: {
          hero_id: hero.heroId,
          hero_name: hero.heroName,
          img_src: hero.imgSrc,
          role: JSON.parse(hero.role),
          lane: JSON.parse(hero.lane),
          speciality: JSON.parse(hero.speciality),
          tier: hero.tier,
          previous_tier: hero.previousTier,
          score: hero.score,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Error creating hero:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Failed to create hero",
      },
      { status: 500 }
    )
  }
}
