import 'dotenv/config'
import { MLBBHomeData } from '@/types/mlbb.io';
import { NextResponse } from 'next/server';


const MLBB_IO_API = process.env.MLBB_IO_API || 'https://mlbb.io/api/';
const MLBB_X_CLIENT_SECRET = process.env.MLBB_X_CLIENT_SECRET;
const headers = {
  'Content-Type': 'application/json',
  'X-Client-Secret': MLBB_X_CLIENT_SECRET || ''
}
export async function GET() {
  try {
    const response = await fetch(`${MLBB_IO_API}dashboard/data`, { headers });
    if (!response.ok) {
      throw new Error('Failed to fetch MLBB data');
    }
    const data: MLBBHomeData = await response.json();
    console.log(data)
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}