import { fetchMLBBHomeData } from '@/lib/actions/mlbb-io.actions';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const data = await fetchMLBBHomeData();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
