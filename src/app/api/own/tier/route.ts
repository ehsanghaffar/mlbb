import { NextResponse } from "next/server";
import { fetchOwnHeroTierData } from "@/lib/actions/own-api.actions";

export async function GET() {
  try {
    const data = await fetchOwnHeroTierData();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
