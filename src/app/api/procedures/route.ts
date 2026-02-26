import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Obtener todos los procedimientos
export async function GET() {
  try {
    const procedures = await db.procedure.findMany({
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
    return NextResponse.json(procedures);
  } catch (error) {
    console.error('Error fetching procedures:', error);
    return NextResponse.json({ error: 'Error al obtener procedimientos' }, { status: 500 });
  }
}
