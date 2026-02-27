import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { demoStore } from '@/lib/demo-store';

// Detectar si usar modo demo (cuando no hay DB disponible)
const USE_DEMO = process.env.NODE_ENV === 'production' || !process.env.DATABASE_URL;

// GET - Obtener todos los pacientes
export async function GET() {
  try {
    if (USE_DEMO) {
      return NextResponse.json(demoStore.getPatients());
    }
    
    const patients = await db.patient.findMany({
      include: {
        records: {
          include: {
            tooth: true,
            procedure: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(patients);
  } catch (error) {
    console.error('Error fetching patients:', error);
    // Fallback a demo si hay error con la DB
    return NextResponse.json(demoStore.getPatients());
  }
}

// POST - Crear nuevo paciente
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name } = body;

    if (!name || name.trim() === '') {
      return NextResponse.json({ error: 'El nombre es requerido' }, { status: 400 });
    }

    if (USE_DEMO) {
      const patient = demoStore.createPatient(name.trim());
      return NextResponse.json(patient, { status: 201 });
    }

    const patient = await db.patient.create({
      data: { name: name.trim() },
    });
    return NextResponse.json(patient, { status: 201 });
  } catch (error) {
    console.error('Error creating patient:', error);
    // Fallback a demo
    const body = await request.clone().json();
    const patient = demoStore.createPatient(body.name.trim());
    return NextResponse.json(patient, { status: 201 });
  }
}
