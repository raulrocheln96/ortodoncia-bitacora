import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { demoStore } from '@/lib/demo-store';

const USE_DEMO = process.env.NODE_ENV === 'production' || !process.env.DATABASE_URL;

// POST - Crear nuevo registro
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { patientId, toothId, procedureId, notes } = body;

    if (!patientId || !toothId || !procedureId) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 });
    }

    if (USE_DEMO) {
      const record = demoStore.createRecord({ patientId, toothId, procedureId, notes });
      return NextResponse.json(record, { status: 201 });
    }

    const record = await db.record.create({
      data: {
        patientId,
        toothId,
        procedureId,
        notes: notes || null,
      },
      include: {
        tooth: true,
        procedure: true,
      },
    });
    return NextResponse.json(record, { status: 201 });
  } catch (error) {
    console.error('Error creating record:', error);
    return NextResponse.json({ error: 'Error al crear registro' }, { status: 500 });
  }
}

// DELETE - Eliminar registro
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID requerido' }, { status: 400 });
    }

    if (USE_DEMO) {
      demoStore.deleteRecord(id);
      return NextResponse.json({ success: true });
    }

    await db.record.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting record:', error);
    return NextResponse.json({ error: 'Error al eliminar registro' }, { status: 500 });
  }
}
