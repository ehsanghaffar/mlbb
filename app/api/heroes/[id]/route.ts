import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"

// GET single hero by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const heroId = parseInt(id)

    if (isNaN(heroId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid hero ID",
        },
        { status: 400 }
      )
    }

    const hero = await prisma.hero.findUnique({
      where: { heroId },
    })

    if (!hero) {
      return NextResponse.json(
        {
          success: false,
          message: "Hero not found",
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "Hero retrieved successfully",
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
    })
  } catch (error) {
    console.error("Error fetching hero:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch hero",
      },
      { status: 500 }
    )
  }
}

// PUT update hero by ID
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const heroId = parseInt(id)

    if (isNaN(heroId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid hero ID",
        },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { hero_name, img_src, role, lane, speciality, tier, previous_tier, score } = body

    const hero = await prisma.hero.update({
      where: { heroId },
      data: {
        ...(hero_name && { heroName: hero_name }),
        ...(img_src && { imgSrc: img_src }),
        ...(role && { role: JSON.stringify(role) }),
        ...(lane && { lane: JSON.stringify(lane) }),
        ...(speciality && { speciality: JSON.stringify(speciality) }),
        ...(tier && { tier }),
        ...(previous_tier && { previousTier: previous_tier }),
        ...(score !== undefined && { score }),
      },
    })

    return NextResponse.json({
      success: true,
      message: "Hero updated successfully",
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
    })
  } catch (error) {
    console.error("Error updating hero:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Failed to update hero",
      },
      { status: 500 }
    )
  }
}

// DELETE hero by ID
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const heroId = parseInt(id)

    if (isNaN(heroId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid hero ID",
        },
        { status: 400 }
      )
    }

    await prisma.hero.delete({
      where: { heroId },
    })

    return NextResponse.json({
      success: true,
      message: "Hero deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting hero:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete hero",
      },
      { status: 500 }
    )
  }
}
