import { NextRequest, NextResponse } from "next/server";
import { fetchOwnHeroesBatch } from "@/lib/actions/own-api.actions";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const heroIds = searchParams.get("ids");

    if (!heroIds) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required parameter: ids (comma-separated hero names)",
        },
        { status: 400 }
      );
    }

    const heroes = heroIds
      .split(",")
      .map((h) => h.trim())
      .filter((h) => h.length > 0);

    if (heroes.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "No valid hero names provided",
        },
        { status: 400 }
      );
    }

    const data = await fetchOwnHeroesBatch(heroes);
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
