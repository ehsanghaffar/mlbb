import 'dotenv/config'
import { SingleHero } from '@/types/mlbb.io';
import { NextResponse } from 'next/server';


const MLBB_IO_API = process.env.MLBB_IO_API || 'https://mlbb.io/api/';
const MLBB_X_CLIENT_SECRET = process.env.MLBB_X_CLIENT_SECRET;
const headers = {
  'Content-Type': 'application/json',
  'X-Client-Secret': MLBB_X_CLIENT_SECRET || ''
}
export async function GET(
  request: Request,
  { params }: { params: Promise<{ hero: string }> }
) {
  const { hero } = await params;
  if (!hero) {
    return NextResponse.json({ error: 'Hero parameter is required' }, { status: 400 });
  }
  try {
    const response = await fetch(`${MLBB_IO_API}hero/detail/${hero}`, { headers });
    if (!response.ok) {
      console.log(response.statusText);
      throw new Error('Failed to fetch MLBB data');
    }
    const data: SingleHero = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}