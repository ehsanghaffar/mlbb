import { NextRequest, NextResponse } from "next/server"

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

    const hero = {
      hero_id: 55,
      hero_name: "Angela",
      img_src:
        "https://akmweb.youngjoygame.com/web/svnres/img/mlbb/homepage/100_c7e0183956b2c2fd6d3fa0b18fe46917.png",
      role: ["Support"],
      lane: ["Roam"],
      speciality: ["Guard", "Support"],
      tier: "SS",
      previous_tier: "SS",
      score: 1098.79,
    }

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
      data: hero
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

    return NextResponse.json({
      success: true,
      message: "Hero updated successfully",
      data: {
        name: hero_name
      }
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
