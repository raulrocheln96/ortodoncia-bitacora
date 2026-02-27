import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { demoTeeth } from '@/lib/demo-store';

const USE_DEMO = process.env.NODE_ENV === 'production' || !process.env.DATABASE_URL;

export async function GET() {
  try {
    if (USE_DEMO) {
      return NextResponse.json(demoTeeth);
    }

    const teeth = await db.tooth.findMany({
      orderBy: { position: 'asc' },
    });
    return NextResponse.json(teeth);
  } catch (error) {
    console.error('Error fetching teeth:', error);
    return NextResponse.json(demoTeeth);
  }
}
