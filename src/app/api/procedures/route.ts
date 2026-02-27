import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { demoProcedures } from '@/lib/demo-store';

const USE_DEMO = process.env.NODE_ENV === 'production' || !process.env.DATABASE_URL;

export async function GET() {
  try {
    if (USE_DEMO) {
      return NextResponse.json(demoProcedures);
    }

    const procedures = await db.procedure.findMany({
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
    return NextResponse.json(procedures);
  } catch (error) {
    console.error('Error fetching procedures:', error);
    return NextResponse.json(demoProcedures);
  }
}
