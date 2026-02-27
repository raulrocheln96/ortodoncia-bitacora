// Sistema de datos en memoria para demo (funciona en Vercel sin DB)
// Este archivo proporciona datos estáticos y almacenamiento temporal

// Datos de dientes (estáticos)
export const demoTeeth = [
  // Cuadrante 1 - Superior derecho
  { id: 't1', code: '11', name: 'Incisivo Central Superior Derecho', position: 1, quadrant: 1, type: 'incisivo' },
  { id: 't2', code: '12', name: 'Incisivo Lateral Superior Derecho', position: 2, quadrant: 1, type: 'incisivo' },
  { id: 't3', code: '13', name: 'Canino Superior Derecho', position: 3, quadrant: 1, type: 'canino' },
  { id: 't4', code: '14', name: 'Primer Premolar Superior Derecho', position: 4, quadrant: 1, type: 'premolar' },
  { id: 't5', code: '15', name: 'Segundo Premolar Superior Derecho', position: 5, quadrant: 1, type: 'premolar' },
  { id: 't6', code: '16', name: 'Primer Molar Superior Derecho', position: 6, quadrant: 1, type: 'molar' },
  { id: 't7', code: '17', name: 'Segundo Molar Superior Derecho', position: 7, quadrant: 1, type: 'molar' },
  { id: 't8', code: '18', name: 'Tercer Molar Superior Derecho', position: 8, quadrant: 1, type: 'molar' },
  // Cuadrante 2 - Superior izquierdo
  { id: 't9', code: '21', name: 'Incisivo Central Superior Izquierdo', position: 9, quadrant: 2, type: 'incisivo' },
  { id: 't10', code: '22', name: 'Incisivo Lateral Superior Izquierdo', position: 10, quadrant: 2, type: 'incisivo' },
  { id: 't11', code: '23', name: 'Canino Superior Izquierdo', position: 11, quadrant: 2, type: 'canino' },
  { id: 't12', code: '24', name: 'Primer Premolar Superior Izquierdo', position: 12, quadrant: 2, type: 'premolar' },
  { id: 't13', code: '25', name: 'Segundo Premolar Superior Izquierdo', position: 13, quadrant: 2, type: 'premolar' },
  { id: 't14', code: '26', name: 'Primer Molar Superior Izquierdo', position: 14, quadrant: 2, type: 'molar' },
  { id: 't15', code: '27', name: 'Segundo Molar Superior Izquierdo', position: 15, quadrant: 2, type: 'molar' },
  { id: 't16', code: '28', name: 'Tercer Molar Superior Izquierdo', position: 16, quadrant: 2, type: 'molar' },
  // Cuadrante 3 - Inferior izquierdo
  { id: 't17', code: '31', name: 'Incisivo Central Inferior Izquierdo', position: 17, quadrant: 3, type: 'incisivo' },
  { id: 't18', code: '32', name: 'Incisivo Lateral Inferior Izquierdo', position: 18, quadrant: 3, type: 'incisivo' },
  { id: 't19', code: '33', name: 'Canino Inferior Izquierdo', position: 19, quadrant: 3, type: 'canino' },
  { id: 't20', code: '34', name: 'Primer Premolar Inferior Izquierdo', position: 20, quadrant: 3, type: 'premolar' },
  { id: 't21', code: '35', name: 'Segundo Premolar Inferior Izquierdo', position: 21, quadrant: 3, type: 'premolar' },
  { id: 't22', code: '36', name: 'Primer Molar Inferior Izquierdo', position: 22, quadrant: 3, type: 'molar' },
  { id: 't23', code: '37', name: 'Segundo Molar Inferior Izquierdo', position: 23, quadrant: 3, type: 'molar' },
  { id: 't24', code: '38', name: 'Tercer Molar Inferior Izquierdo', position: 24, quadrant: 3, type: 'molar' },
  // Cuadrante 4 - Inferior derecho
  { id: 't25', code: '41', name: 'Incisivo Central Inferior Derecho', position: 25, quadrant: 4, type: 'incisivo' },
  { id: 't26', code: '42', name: 'Incisivo Lateral Inferior Derecho', position: 26, quadrant: 4, type: 'incisivo' },
  { id: 't27', code: '43', name: 'Canino Inferior Derecho', position: 27, quadrant: 4, type: 'canino' },
  { id: 't28', code: '44', name: 'Primer Premolar Inferior Derecho', position: 28, quadrant: 4, type: 'premolar' },
  { id: 't29', code: '45', name: 'Segundo Premolar Inferior Derecho', position: 29, quadrant: 4, type: 'premolar' },
  { id: 't30', code: '46', name: 'Primer Molar Inferior Derecho', position: 30, quadrant: 4, type: 'molar' },
  { id: 't31', code: '47', name: 'Segundo Molar Inferior Derecho', position: 31, quadrant: 4, type: 'molar' },
  { id: 't32', code: '48', name: 'Tercer Molar Inferior Derecho', position: 32, quadrant: 4, type: 'molar' },
];

// Procedimientos ortodónticos
export const demoProcedures = [
  { id: 'p1', code: 'BRK-MET', name: 'Bracket Metálico', description: 'Colocación de bracket metálico', category: 'Brackets' },
  { id: 'p2', code: 'BRK-CER', name: 'Bracket Cerámico', description: 'Colocación de bracket cerámico', category: 'Brackets' },
  { id: 'p3', code: 'BRK-REM', name: 'Retiro de Bracket', description: 'Retiro de bracket', category: 'Brackets' },
  { id: 'p4', code: 'ARC-CAM', name: 'Cambio de Arco', description: 'Cambio de arco ortodóntico', category: 'Arcos' },
  { id: 'p5', code: 'ARC-INS', name: 'Inserción de Arco', description: 'Inserción de arco inicial', category: 'Arcos' },
  { id: 'p6', code: 'ELAS-POW', name: 'Power Chain', description: 'Colocación de cadena elástica', category: 'Elásticos' },
  { id: 'p7', code: 'ELAS-LIG', name: 'Ligaduras', description: 'Cambio de ligaduras', category: 'Elásticos' },
  { id: 'p8', code: 'ELAS-INT', name: 'Intermaxilares', description: 'Colocación de elásticos intermaxilares', category: 'Elásticos' },
  { id: 'p9', code: 'SEP', name: 'Separadores', description: 'Colocación de separadores', category: 'Otros' },
  { id: 'p10', code: 'BAND-INS', name: 'Banda Molar', description: 'Colocación de banda molar', category: 'Bandas' },
  { id: 'p11', code: 'BAND-REM', name: 'Retiro de Banda', description: 'Retiro de banda molar', category: 'Bandas' },
  { id: 'p12', code: 'SPR-RETR', name: 'Resorte Retráctil', description: 'Colocación de resorte retráctil', category: 'Resortes' },
  { id: 'p13', code: 'SPR-EXPA', name: 'Resorte Expansivo', description: 'Colocación de resorte expansivo', category: 'Resortes' },
  { id: 'p14', code: 'RET-INS', name: 'Retenedor Fijo', description: 'Colocación de retenedor fijo', category: 'Retenedores' },
  { id: 'p15', code: 'RET-REM', name: 'Retiro de Retenedor', description: 'Retiro de retenedor fijo', category: 'Retenedores' },
  { id: 'p16', code: 'IPR', name: 'IPR', description: 'Desgaste interproximal', category: 'Otros' },
  { id: 'p17', code: 'DIST', name: 'Distalización', description: 'Movimiento de distalización', category: 'Movimientos' },
  { id: 'p18', code: 'MES', name: 'Mesialización', description: 'Movimiento de mesialización', category: 'Movimientos' },
  { id: 'p19', code: 'INTR', name: 'Intrusión', description: 'Intrusión dental', category: 'Movimientos' },
  { id: 'p20', code: 'EXTR', name: 'Extrusión', description: 'Extrusión dental', category: 'Movimientos' },
  { id: 'p21', code: 'TOR', name: 'Torque', description: 'Corrección de torque', category: 'Movimientos' },
  { id: 'p22', code: 'ROT', name: 'Rotación', description: 'Corrección de rotación', category: 'Movimientos' },
  { id: 'p23', code: 'DEB', name: 'Debonding', description: 'Retiro final de brackets', category: 'Otros' },
  { id: 'p24', code: 'CON', name: 'Control', description: 'Control de tratamiento', category: 'Otros' },
];

// Almacenamiento en memoria para el demo
class DemoStore {
  private patients: Map<string, any> = new Map();
  private records: Map<string, any> = new Map();
  private patientIdCounter = 1;
  private recordIdCounter = 1;

  // Pacientes
  getPatients() {
    return Array.from(this.patients.values()).map(p => ({
      ...p,
      records: this.getRecordsForPatient(p.id)
    }));
  }

  getPatient(id: string) {
    const patient = this.patients.get(id);
    if (patient) {
      return { ...patient, records: this.getRecordsForPatient(id) };
    }
    return null;
  }

  createPatient(name: string) {
    const id = `patient-${this.patientIdCounter++}`;
    const patient = {
      id,
      name,
      createdAt: new Date().toISOString(),
    };
    this.patients.set(id, patient);
    return { ...patient, records: [] };
  }

  deletePatient(id: string) {
    // Eliminar registros asociados
    Array.from(this.records.entries()).forEach(([recordId, record]) => {
      if (record.patientId === id) {
        this.records.delete(recordId);
      }
    });
    this.patients.delete(id);
  }

  // Registros
  getRecordsForPatient(patientId: string) {
    return Array.from(this.records.values())
      .filter(r => r.patientId === patientId)
      .map(r => ({
        ...r,
        tooth: demoTeeth.find(t => t.id === r.toothId),
        procedure: demoProcedures.find(p => p.id === r.procedureId)
      }))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  createRecord(data: { patientId: string; toothId: string; procedureId: string; notes?: string | null }) {
    const id = `record-${this.recordIdCounter++}`;
    const record = {
      id,
      patientId: data.patientId,
      toothId: data.toothId,
      procedureId: data.procedureId,
      notes: data.notes || null,
      createdAt: new Date().toISOString(),
    };
    this.records.set(id, record);
    return record;
  }

  deleteRecord(id: string) {
    this.records.delete(id);
  }
}

// Instancia global del store (exportada)
export const demoStore = new DemoStore();
