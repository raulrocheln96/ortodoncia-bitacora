import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { demoStore } from '@/lib/demo-store';

const USE_DEMO = process.env.NODE_ENV === 'production' || !process.env.DATABASE_URL;

// DELETE - Eliminar paciente
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (USE_DEMO) {
      demoStore.deletePatient(id);
      return NextResponse.json({ success: true });
    }

    // Primero eliminar registros asociados
    await db.record.deleteMany({
      where: { patientId: id },
    });

    await db.patient.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting patient:', error);
    return NextResponse.json({ error: 'Error al eliminar paciente' }, { status: 500 });
  }
}
