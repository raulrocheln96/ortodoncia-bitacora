import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Obtener un paciente específico
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const patient = await db.patient.findUnique({
      where: { id },
      include: {
        records: {
          include: {
            tooth: true,
            procedure: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    
    if (!patient) {
      return NextResponse.json({ error: 'Paciente no encontrado' }, { status: 404 });
    }
    
    return NextResponse.json(patient);
  } catch (error) {
    console.error('Error fetching patient:', error);
    return NextResponse.json({ error: 'Error al obtener paciente' }, { status: 500 });
  }
}

// DELETE - Eliminar un paciente
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Eliminar registros primero
    await db.record.deleteMany({
      where: { patientId: id },
    });
    
    // Eliminar paciente
    await db.patient.delete({
      where: { id },
    });
    
    return NextResponse.json({ message: 'Paciente eliminado' });
  } catch (error) {
    console.error('Error deleting patient:', error);
    return NextResponse.json({ error: 'Error al eliminar paciente' }, { status: 500 });
  }
}
