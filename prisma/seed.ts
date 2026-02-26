import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const teethData = [
  // Cuadrante 1 - Superior Derecho (de atrás hacia adelante)
  { code: '18', name: 'Tercer Molar Superior Derecho', position: 1, quadrant: 1, type: 'molar' },
  { code: '17', name: 'Segundo Molar Superior Derecho', position: 2, quadrant: 1, type: 'molar' },
  { code: '16', name: 'Primer Molar Superior Derecho', position: 3, quadrant: 1, type: 'molar' },
  { code: '15', name: 'Segundo Premolar Superior Derecho', position: 4, quadrant: 1, type: 'premolar' },
  { code: '14', name: 'Primer Premolar Superior Derecho', position: 5, quadrant: 1, type: 'premolar' },
  { code: '13', name: 'Canino Superior Derecho', position: 6, quadrant: 1, type: 'canino' },
  { code: '12', name: 'Incisivo Lateral Superior Derecho', position: 7, quadrant: 1, type: 'incisivo' },
  { code: '11', name: 'Incisivo Central Superior Derecho', position: 8, quadrant: 1, type: 'incisivo' },
  
  // Cuadrante 2 - Superior Izquierdo (de adelante hacia atrás)
  { code: '21', name: 'Incisivo Central Superior Izquierdo', position: 9, quadrant: 2, type: 'incisivo' },
  { code: '22', name: 'Incisivo Lateral Superior Izquierdo', position: 10, quadrant: 2, type: 'incisivo' },
  { code: '23', name: 'Canino Superior Izquierdo', position: 11, quadrant: 2, type: 'canino' },
  { code: '24', name: 'Primer Premolar Superior Izquierdo', position: 12, quadrant: 2, type: 'premolar' },
  { code: '25', name: 'Segundo Premolar Superior Izquierdo', position: 13, quadrant: 2, type: 'premolar' },
  { code: '26', name: 'Primer Molar Superior Izquierdo', position: 14, quadrant: 2, type: 'molar' },
  { code: '27', name: 'Segundo Molar Superior Izquierdo', position: 15, quadrant: 2, type: 'molar' },
  { code: '28', name: 'Tercer Molar Superior Izquierdo', position: 16, quadrant: 2, type: 'molar' },
  
  // Cuadrante 3 - Inferior Izquierdo (de atrás hacia adelante)
  { code: '38', name: 'Tercer Molar Inferior Izquierdo', position: 17, quadrant: 3, type: 'molar' },
  { code: '37', name: 'Segundo Molar Inferior Izquierdo', position: 18, quadrant: 3, type: 'molar' },
  { code: '36', name: 'Primer Molar Inferior Izquierdo', position: 19, quadrant: 3, type: 'molar' },
  { code: '35', name: 'Segundo Premolar Inferior Izquierdo', position: 20, quadrant: 3, type: 'premolar' },
  { code: '34', name: 'Primer Premolar Inferior Izquierdo', position: 21, quadrant: 3, type: 'premolar' },
  { code: '33', name: 'Canino Inferior Izquierdo', position: 22, quadrant: 3, type: 'canino' },
  { code: '32', name: 'Incisivo Lateral Inferior Izquierdo', position: 23, quadrant: 3, type: 'incisivo' },
  { code: '31', name: 'Incisivo Central Inferior Izquierdo', position: 24, quadrant: 3, type: 'incisivo' },
  
  // Cuadrante 4 - Inferior Derecho (de adelante hacia atrás)
  { code: '41', name: 'Incisivo Central Inferior Derecho', position: 25, quadrant: 4, type: 'incisivo' },
  { code: '42', name: 'Incisivo Lateral Inferior Derecho', position: 26, quadrant: 4, type: 'incisivo' },
  { code: '43', name: 'Canino Inferior Derecho', position: 27, quadrant: 4, type: 'canino' },
  { code: '44', name: 'Primer Premolar Inferior Derecho', position: 28, quadrant: 4, type: 'premolar' },
  { code: '45', name: 'Segundo Premolar Inferior Derecho', position: 29, quadrant: 4, type: 'premolar' },
  { code: '46', name: 'Primer Molar Inferior Derecho', position: 30, quadrant: 4, type: 'molar' },
  { code: '47', name: 'Segundo Molar Inferior Derecho', position: 31, quadrant: 4, type: 'molar' },
  { code: '48', name: 'Tercer Molar Inferior Derecho', position: 32, quadrant: 4, type: 'molar' },
];

const proceduresData = [
  { code: 'BRK-MET', name: 'Colocación de Brackets Metálicos', description: 'Instalación de brackets metálicos convencionales', category: 'brackets' },
  { code: 'BRK-CER', name: 'Colocación de Brackets Cerámicos', description: 'Instalación de brackets cerámicos estéticos', category: 'brackets' },
  { code: 'BRK-REM', name: 'Retiro de Brackets', description: 'Desinstalación de brackets', category: 'brackets' },
  { code: 'ARC-CAM', name: 'Cambio de Arco', description: 'Reemplazo del arco de alambre', category: 'alambres' },
  { code: 'ARC-INS', name: 'Inserción de Arco Inicial', description: 'Colocación del primer arco de alineación', category: 'alambres' },
  { code: 'ELAS-POW', name: 'Colocación de Power Chain', description: 'Instalación de cadena elástica', category: 'elásticos' },
  { code: 'ELAS-LIG', name: 'Cambio de Ligaduras', description: 'Reemplazo de ligaduras elásticas', category: 'elásticos' },
  { code: 'ELAS-INT', name: 'Colocación de Intermaxilares', description: 'Instalación de elásticos intermaxilares', category: 'elásticos' },
  { code: 'SEP', name: 'Colocación de Separadores', description: 'Instalación de separadores elastoméricos', category: 'preparación' },
  { code: 'BAND-INS', name: 'Cementación de Bandas', description: 'Colocación de bandas en molares', category: 'bandas' },
  { code: 'BAND-REM', name: 'Retiro de Bandas', description: 'Desinstalación de bandas molares', category: 'bandas' },
  { code: 'SPR-RETR', name: 'Colocación de Resorte Retráctil', description: 'Instalación de resorte para retracción', category: 'resortes' },
  { code: 'SPR-EXPA', name: 'Colocación de Resorte Expansivo', description: 'Instalación de resorte para expansión', category: 'resortes' },
  { code: 'RET-INS', name: 'Colocación de Retenedor Fijo', description: 'Instalación de retenedor lingual fijo', category: 'retención' },
  { code: 'RET-REM', name: 'Retiro de Retenedor Fijo', description: 'Desinstalación de retenedor lingual', category: 'retención' },
  { code: 'IPR', name: 'IPR (Desgaste Interproximal)', description: 'Reducción de esmalte interproximal', category: 'preparación' },
  { code: 'DIST', name: 'Movimiento Distalización', description: 'Tratamiento de distalización dental', category: 'movimiento' },
  { code: 'MES', name: 'Movimiento Mesialización', description: 'Tratamiento de mesialización dental', category: 'movimiento' },
  { code: 'INTR', name: 'Intrusión Dental', description: 'Movimiento de intrusión del diente', category: 'movimiento' },
  { code: 'EXTR', name: 'Extrusión Dental', description: 'Movimiento de extrusión del diente', category: 'movimiento' },
  { code: 'TOR', name: 'Corrección de Torque', description: 'Ajuste de torque del diente', category: 'movimiento' },
  { code: 'ROT', name: 'Corrección de Rotación', description: 'Corrección de rotación dental', category: 'movimiento' },
  { code: 'DEB', name: 'Debonding Final', description: 'Retiro final de todos los aditamentos', category: 'finalización' },
  { code: 'CON', name: 'Control de Tratamiento', description: 'Revisión y ajuste general', category: 'control' },
];

async function main() {
  console.log('🌱 Iniciando semilla de datos...');

  // Crear dientes
  for (const tooth of teethData) {
    await prisma.tooth.upsert({
      where: { code: tooth.code },
      update: tooth,
      create: tooth,
    });
  }
  console.log(`✅ ${teethData.length} dientes creados`);

  // Crear procedimientos
  for (const procedure of proceduresData) {
    await prisma.procedure.upsert({
      where: { code: procedure.code },
      update: procedure,
      create: procedure,
    });
  }
  console.log(`✅ ${proceduresData.length} procedimientos creados`);

  console.log('🎉 Semilla completada');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
