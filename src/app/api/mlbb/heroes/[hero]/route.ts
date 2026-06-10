import { fetchSingleHeroFromMLBBIO } from '@/lib/actions/mlbb-io.actions';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ hero: string }> }
) {
  const { hero } = await params;
  if (!hero) {
    return NextResponse.json({ error: 'Hero parameter is required' }, { status: 400 });
  }

  try {
    const data = await fetchSingleHeroFromMLBBIO(hero);
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
