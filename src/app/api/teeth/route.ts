import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Obtener todos los dientes
export async function GET() {
  try {
    const teeth = await db.tooth.findMany({
      orderBy: { position: 'asc' },
    });
    return NextResponse.json(teeth);
  } catch (error) {
    console.error('Error fetching teeth:', error);
    return NextResponse.json({ error: 'Error al obtener dientes' }, { status: 500 });
  }
}
