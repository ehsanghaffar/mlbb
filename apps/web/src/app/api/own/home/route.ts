import { NextResponse } from "next/server";
import { fetchOwnHomeData } from "@mlbb/db/actions/own-api";

export async function GET() {
  try {
    const data = await fetchOwnHomeData();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
