import 'dotenv/config'
import { MLBBHomeData } from '@/types/mlbb.io';
import { NextResponse } from 'next/server';


const  MLBB_IO_API = process.env.MLBB_IO_API;
const headers = {
  'Content-Type': 'application/json',
  'X-Client-Secret': '259009191be734535393edc59e865dce'
}
export async function GET() {
  try {
    const response = await fetch(`${MLBB_IO_API}dashboard/data`, { headers });
    if (!response.ok) {
      throw new Error('Failed to fetch MLBB data');
    }
    const data: MLBBHomeData = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}