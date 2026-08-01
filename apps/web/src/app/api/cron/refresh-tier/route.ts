import { NextRequest, NextResponse } from "next/server";
import { refreshMLBBHeroTierData } from "@mlbb/db/actions/mlbb-io";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const isVercelCron = authHeader?.startsWith("Bearer ") || process.env.NODE_ENV !== "production";

  if (process.env.NODE_ENV === "production" && !isVercelCron) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await refreshMLBBHeroTierData();

    return NextResponse.json({
      success: true,
      message: "Tier list refreshed successfully",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);

    return NextResponse.json(
      {
        success: false,
        error: errorMsg,
      },
      { status: 500 }
    );
  }
}