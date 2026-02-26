import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Obtener registros con filtros
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const patientId = searchParams.get('patientId');

    const where = patientId ? { patientId } : {};

    const records = await db.record.findMany({
      where,
      include: {
        tooth: true,
        procedure: true,
        patient: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    
    return NextResponse.json(records);
  } catch (error) {
    console.error('Error fetching records:', error);
    return NextResponse.json({ error: 'Error al obtener registros' }, { status: 500 });
  }
}

// POST - Crear nuevo registro
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { patientId, toothId, procedureId, notes } = body;

    if (!patientId || !toothId || !procedureId) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 });
    }

    const record = await db.record.create({
      data: {
        patientId,
        toothId,
        procedureId,
        notes,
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

// DELETE - Eliminar un registro
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID requerido' }, { status: 400 });
    }

    await db.record.delete({
      where: { id },
    });
    
    return NextResponse.json({ message: 'Registro eliminado' });
  } catch (error) {
    console.error('Error deleting record:', error);
    return NextResponse.json({ error: 'Error al eliminar registro' }, { status: 500 });
  }
}
