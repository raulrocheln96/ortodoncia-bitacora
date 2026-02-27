'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { 
  Mic, MicOff, Plus, Trash2, User, FileText, 
  Activity, Clock, ChevronRight, Check, X, CheckCircle2, AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import dynamic from 'next/dynamic';

// Importar el componente 3D de forma dinámica (sin SSR)
const DentalChart3D = dynamic(() => import('@/components/DentalChart3D'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[500px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-500">Cargando modelo 3D...</p>
      </div>
    </div>
  ),
});

// Tipos
interface Tooth {
  id: string;
  code: string;
  name: string;
  position: number;
  quadrant: number;
  type: string;
}

interface Procedure {
  id: string;
  code: string;
  name: string;
  description: string | null;
  category: string;
}

interface Record {
  id: string;
  patientId: string;
  toothId: string;
  procedureId: string;
  notes: string | null;
  createdAt: string;
  tooth: Tooth;
  procedure: Procedure;
}

interface Patient {
  id: string;
  name: string;
  createdAt: string;
  records: Record[];
}

// Nombres de dientes para matching por voz - mejorado con más variantes
const toothKeywords: Record<string, string[]> = {
  '11': ['once', '11', 'uno uno', 'incisivo central superior derecho', 'central derecho superior', 'diente once'],
  '12': ['doce', '12', 'incisivo lateral superior derecho', 'lateral derecho superior', 'diente doce'],
  '13': ['trece', '13', 'canino superior derecho', 'canino derecho', 'diente trece'],
  '14': ['catorce', '14', 'primer premolar superior derecho', 'premolar superior derecho', 'diente catorce'],
  '15': ['quince', '15', 'segundo premolar superior derecho', 'diente quince'],
  '16': ['dieciséis', 'dieciseis', '16', 'primer molar superior derecho', 'molar superior derecho', 'diente dieciseis'],
  '17': ['diecisiete', '17', 'segundo molar superior derecho', 'diente diecisiete'],
  '18': ['dieciocho', '18', 'tercer molar superior derecho', 'muela del juicio superior derecho', 'cordal superior derecho', 'diente dieciocho'],
  '21': ['veintiuno', 'veintiúno', 'veinte uno', '21', 'incisivo central superior izquierdo', 'central izquierdo superior', 'diente veintiuno'],
  '22': ['veintidós', 'veintidos', 'veinte dos', '22', 'incisivo lateral superior izquierdo', 'lateral izquierdo superior', 'diente veintidos'],
  '23': ['veintitrés', 'veintitres', 'veinte tres', '23', 'canino superior izquierdo', 'canino izquierdo', 'diente veintitres'],
  '24': ['veinticuatro', 'veinte cuatro', '24', 'primer premolar superior izquierdo', 'diente veinticuatro'],
  '25': ['veinticinco', 'veinte cinco', '25', 'segundo premolar superior izquierdo', 'diente veinticinco'],
  '26': ['veintiséis', 'veintiseis', 'veinte seis', '26', 'primer molar superior izquierdo', 'molar superior izquierdo', 'diente veintiseis'],
  '27': ['veintisiete', 'veinte siete', '27', 'segundo molar superior izquierdo', 'diente veintisiete'],
  '28': ['veintiocho', 'veinte ocho', '28', 'tercer molar superior izquierdo', 'muela del juicio superior izquierdo', 'cordal superior izquierdo', 'diente veintiocho'],
  '31': ['treinta y uno', 'treintiuno', 'treinta uno', '31', 'incisivo central inferior izquierdo', 'central izquierdo inferior', 'diente treinta y uno'],
  '32': ['treinta y dos', 'treintidos', 'treinta dos', '32', 'incisivo lateral inferior izquierdo', 'lateral izquierdo inferior', 'diente treinta y dos'],
  '33': ['treinta y tres', 'treintitres', 'treinta tres', '33', 'canino inferior izquierdo', 'diente treinta y tres'],
  '34': ['treinta y cuatro', 'treinticuatro', 'treinta cuatro', '34', 'primer premolar inferior izquierdo', 'diente treinta y cuatro'],
  '35': ['treinta y cinco', 'treinticinco', 'treinta cinco', '35', 'segundo premolar inferior izquierdo', 'diente treinta y cinco'],
  '36': ['treinta y seis', 'treintiseis', 'treinta seis', '36', 'primer molar inferior izquierdo', 'molar inferior izquierdo', 'diente treinta y seis'],
  '37': ['treinta y siete', 'treintisiete', 'treinta siete', '37', 'segundo molar inferior izquierdo', 'diente treinta y siete'],
  '38': ['treinta y ocho', 'treintiocho', 'treinta ocho', '38', 'tercer molar inferior izquierdo', 'muela del juicio inferior izquierdo', 'cordal inferior izquierdo', 'diente treinta y ocho'],
  '41': ['cuarenta y uno', 'cuarentiuno', 'cuarenta uno', '41', 'incisivo central inferior derecho', 'central derecho inferior', 'diente cuarenta y uno'],
  '42': ['cuarenta y dos', 'cuarentidos', 'cuarenta dos', '42', 'incisivo lateral inferior derecho', 'lateral derecho inferior', 'diente cuarenta y dos'],
  '43': ['cuarenta y tres', 'cuarentitres', 'cuarenta tres', '43', 'canino inferior derecho', 'diente cuarenta y tres'],
  '44': ['cuarenta y cuatro', 'cuarenticuatro', 'cuarenta cuatro', '44', 'primer premolar inferior derecho', 'diente cuarenta y cuatro'],
  '45': ['cuarenta y cinco', 'cuarenticinco', 'cuarenta cinco', '45', 'segundo premolar inferior derecho', 'diente cuarenta y cinco'],
  '46': ['cuarenta y seis', 'cuarentiseis', 'cuarenta seis', '46', 'primer molar inferior derecho', 'molar inferior derecho', 'diente cuarenta y seis'],
  '47': ['cuarenta y siete', 'cuarentisiete', 'cuarenta siete', '47', 'segundo molar inferior derecho', 'diente cuarenta y siete'],
  '48': ['cuarenta y ocho', 'cuarentiocho', 'cuarenta ocho', '48', 'tercer molar inferior derecho', 'muela del juicio inferior derecho', 'cordal inferior derecho', 'diente cuarenta y ocho'],
};

// Keywords de procedimientos - mejorado con más variantes
const procedureKeywords: Record<string, string[]> = {
  'BRK-MET': ['bracket metálico', 'bracket metalico', 'brackets metálicos', 'brackets metalicos', 'colocar bracket metálico', 'poner bracket metálico', 'bracket de metal', 'brackets de metal'],
  'BRK-CER': ['bracket cerámico', 'bracket ceramico', 'brackets cerámicos', 'brackets ceramicos', 'colocar bracket cerámico', 'bracket de cerámica', 'brackets de cerámica'],
  'BRK-REM': ['retirar bracket', 'quitar bracket', 'remover bracket', 'retiro de brackets', 'quitar brackets', 'retirar brackets'],
  'ARC-CAM': ['cambio de arco', 'cambiar arco', 'nuevo arco', 'reemplazo de arco', 'cambiar el arco'],
  'ARC-INS': ['insertar arco', 'poner arco', 'colocar arco', 'arco inicial', 'poner el arco', 'colocar el arco'],
  'ELAS-POW': ['power chain', 'cadena elástica', 'cadena elastica', 'cadena de poder', 'cadena power', 'powerchain'],
  'ELAS-LIG': ['ligaduras', 'cambio de ligaduras', 'nuevas ligaduras', 'elásticos de ligadura', 'ligadura', 'cambiar ligaduras'],
  'ELAS-INT': ['intermaxilares', 'elásticos intermaxilares', 'gomas intermaxilares', 'elásticos de corrección', 'gomas', 'elasticos intermaxilares'],
  'SEP': ['separadores', 'colocar separadores', 'poner separadores', 'separaciones', 'separator', 'separador'],
  'BAND-INS': ['banda', 'colocar banda', 'cementar banda', 'bandas molares', 'poner banda', 'colocar banda molar'],
  'BAND-REM': ['quitar banda', 'retirar banda', 'remover banda', 'retirar bandas'],
  'SPR-RETR': ['resorte retráctil', 'resorte retractil', 'resorte de retracción', 'resorte retraccion', 'resorte'],
  'SPR-EXPA': ['resorte expansivo', 'resorte de expansión', 'expansor', 'resorte de expansion'],
  'RET-INS': ['retenedor fijo', 'colocar retenedor', 'poner retenedor fijo', 'retenedor'],
  'RET-REM': ['quitar retenedor', 'retirar retenedor', 'remover retenedor', 'retirar retenedor fijo'],
  'IPR': ['ipr', 'desgaste interproximal', 'desgaste', 'reducción interproximal', 'reduccion interproximal', 'desgaste proximal'],
  'DIST': ['distalización', 'distalizacion', 'distalizar', 'mover hacia atrás', 'distal', 'distalizacion'],
  'MES': ['mesialización', 'mesializacion', 'mesializar', 'mover hacia adelante', 'mesial', 'mesializacion'],
  'INTR': ['intrusión', 'intrusión dental', 'intruir', 'meter el diente', 'intrusion', 'intrusion dental'],
  'EXTR': ['extrusión', 'extrusión dental', 'extruir', 'sacar el diente', 'extrusion', 'extrusion dental'],
  'TOR': ['torque', 'corrección de torque', 'ajuste de torque', 'correccion de torque'],
  'ROT': ['rotación', 'rotacion', 'corrección de rotación', 'desrotar', 'desrotación', 'correccion de rotacion', 'desrotacion'],
  'DEB': ['debonding', 'retiro final', 'quitar todo', 'finalizar tratamiento', 'retiro de tratamiento'],
  'CON': ['control', 'revisión', 'chequeo', 'control de tratamiento', 'revisar', 'revision'],
};

export default function OrthodonticsApp() {
  // Estados
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [teeth, setTeeth] = useState<Tooth[]>([]);
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [selectedTeeth, setSelectedTeeth] = useState<Tooth[]>([]); // Cambiado a array
  const [selectedProcedure, setSelectedProcedure] = useState<Procedure | null>(null);
  const [newPatientName, setNewPatientName] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('patient');
  const [lastSavedRecord, setLastSavedRecord] = useState<{teeth: string[], procedure: string, count: number} | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Funciones de fetch
  const fetchPatients = useCallback(async () => {
    const res = await fetch('/api/patients');
    const data = await res.json();
    setPatients(data);
    // Actualizar el paciente seleccionado con los nuevos datos
    if (selectedPatient) {
      const updatedPatient = data.find((p: Patient) => p.id === selectedPatient.id);
      if (updatedPatient) {
        setSelectedPatient(updatedPatient);
      }
    }
  }, [selectedPatient]);

  // Cargar datos iniciales
  useEffect(() => {
    const loadInitialData = async () => {
      const [patientsRes, teethRes, proceduresRes] = await Promise.all([
        fetch('/api/patients'),
        fetch('/api/teeth'),
        fetch('/api/procedures')
      ]);
      
      const [patientsData, teethData, proceduresData] = await Promise.all([
        patientsRes.json(),
        teethRes.json(),
        proceduresRes.json()
      ]);
      
      setPatients(patientsData);
      setTeeth(teethData);
      setProcedures(proceduresData);
    };
    
    loadInitialData();
  }, []);

  const createPatient = async () => {
    if (!newPatientName.trim()) return;
    
    const res = await fetch('/api/patients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newPatientName }),
    });
    const patient = await res.json();
    setPatients([patient, ...patients]);
    setNewPatientName('');
    setSelectedPatient(patient);
    setActiveTab('records');
    toast.success(`Paciente "${patient.name}" creado exitosamente`);
  };

  const deletePatient = async (id: string) => {
    await fetch(`/api/patients/${id}`, { method: 'DELETE' });
    setPatients(patients.filter(p => p.id !== id));
    if (selectedPatient?.id === id) {
      setSelectedPatient(null);
    }
    toast.success('Paciente eliminado');
  };

  const addRecords = async () => {
    if (!selectedPatient || selectedTeeth.length === 0 || !selectedProcedure) return;
    
    // Crear un registro por cada diente seleccionado
    const promises = selectedTeeth.map(tooth => 
      fetch('/api/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: selectedPatient.id,
          toothId: tooth.id,
          procedureId: selectedProcedure.id,
          notes: transcription || null,
        }),
      })
    );
    
    await Promise.all(promises);
    
    fetchPatients();
    toast.success(`${selectedTeeth.length} registro(s) guardado(s): ${selectedProcedure.name} en dientes ${selectedTeeth.map(t => t.code).join(', ')}`);
    setSelectedTeeth([]);
    setSelectedProcedure(null);
    setTranscription('');
  };

  const deleteRecord = async (id: string) => {
    await fetch(`/api/records?id=${id}`, { method: 'DELETE' });
    fetchPatients();
    toast.success('Registro eliminado');
  };

  // Función para normalizar texto (quitar acentos y caracteres especiales)
  const normalizeText = (text: string) => {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Quitar acentos
      .replace(/[^a-z0-9\s]/g, ''); // Solo letras, números y espacios
  };

  // Función para parsear la transcripción y encontrar TODOS los dientes y el procedimiento
  const parseTranscription = useCallback((text: string) => {
    const normalizedText = normalizeText(text);
    const foundTeeth: Tooth[] = [];
    let foundProcedure: Procedure | null = null;

    // Buscar TODOS los dientes mencionados
    for (const [code, keywords] of Object.entries(toothKeywords)) {
      for (const keyword of keywords) {
        const normalizedKeyword = normalizeText(keyword);
        if (normalizedText.includes(normalizedKeyword)) {
          const tooth = teeth.find(t => t.code === code);
          if (tooth && !foundTeeth.some(t => t.id === tooth.id)) {
            foundTeeth.push(tooth);
          }
          break;
        }
      }
    }

    // Buscar procedimiento
    for (const [code, keywords] of Object.entries(procedureKeywords)) {
      for (const keyword of keywords) {
        const normalizedKeyword = normalizeText(keyword);
        if (normalizedText.includes(normalizedKeyword)) {
          foundProcedure = procedures.find(p => p.code === code) || null;
          break;
        }
      }
      if (foundProcedure) break;
    }

    return { foundTeeth, foundProcedure };
  }, [teeth, procedures]);

  // Grabación de voz
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          const base64Data = base64Audio.split(',')[1];
          
          setIsProcessing(true);
          try {
            const res = await fetch('/api/transcribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ audioBase64: base64Data }),
            });
            const data = await res.json();
            
            if (data.success) {
              const transcribedText = data.transcription;
              setTranscription(transcribedText);
              
              const { foundTeeth, foundProcedure } = parseTranscription(transcribedText);
              
              // Auto-guardar si se detectó al menos un diente y el procedimiento
              if (foundTeeth.length > 0 && foundProcedure && selectedPatient) {
                // Guardar un registro por cada diente detectado
                const promises = foundTeeth.map(tooth => 
                  fetch('/api/records', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      patientId: selectedPatient.id,
                      toothId: tooth.id,
                      procedureId: foundProcedure!.id,
                      notes: transcribedText || null,
                    }),
                  })
                );
                
                await Promise.all(promises);
                
                // Actualizar la lista de pacientes
                fetchPatients();
                
                // Mostrar notificación de éxito
                const teethCodes = foundTeeth.map(t => t.code);
                setLastSavedRecord({
                  teeth: teethCodes,
                  procedure: foundProcedure.name,
                  count: foundTeeth.length
                });
                
                toast.success(
                  `¡${foundTeeth.length} registro(s) guardado(s) automáticamente!`,
                  {
                    description: `${foundProcedure.name} en dientes: ${teethCodes.join(', ')}`,
                    duration: 5000,
                    icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
                  }
                );
                
                // Limpiar selección
                setSelectedTeeth([]);
                setSelectedProcedure(null);
                setTranscription('');
                
                // Limpiar el mensaje de guardado después de 4 segundos
                setTimeout(() => setLastSavedRecord(null), 4000);
              } else {
                // No se detectó completamente - mostrar qué faltó
                if (foundTeeth.length > 0) setSelectedTeeth(foundTeeth);
                if (foundProcedure) setSelectedProcedure(foundProcedure);
                
                if (foundTeeth.length === 0 && !foundProcedure) {
                  toast.warning(
                    'No se detectaron dientes ni procedimiento',
                    {
                      description: 'Por favor, intenta de nuevo mencionando los números de dientes y el procedimiento.',
                      duration: 5000,
                      icon: <AlertCircle className="w-5 h-5 text-amber-500" />,
                    }
                  );
                } else if (foundTeeth.length === 0) {
                  toast.warning(
                    'No se detectaron dientes',
                    {
                      description: `Se detectó el procedimiento "${foundProcedure?.name}", pero falta indicar los dientes.`,
                      duration: 5000,
                      icon: <AlertCircle className="w-5 h-5 text-amber-500" />,
                    }
                  );
                } else if (!foundProcedure) {
                  toast.warning(
                    'No se detectó el procedimiento',
                    {
                      description: `Se detectaron ${foundTeeth.length} diente(s), pero falta indicar el procedimiento.`,
                      duration: 5000,
                      icon: <AlertCircle className="w-5 h-5 text-amber-500" />,
                    }
                  );
                }
              }
            }
          } catch (error) {
            console.error('Error transcribing:', error);
            toast.error('Error al procesar el audio');
          }
          setIsProcessing(false);
        };
        
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      toast.info('Grabando...', { duration: 2000 });
    } catch (error) {
      console.error('Error starting recording:', error);
      toast.error('No se pudo acceder al micrófono. Por favor, permite el acceso.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Función para quitar un diente de la selección
  const removeToothFromSelection = (toothId: string) => {
    setSelectedTeeth(selectedTeeth.filter(t => t.id !== toothId));
  };

  // Agrupar procedimientos por categoría
  const proceduresByCategory = procedures.reduce((acc, proc) => {
    if (!acc[proc.category]) acc[proc.category] = [];
    acc[proc.category].push(proc);
    return acc;
  }, {} as Record<string, Procedure[]>);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <Toaster position="top-center" richColors />
      <div className="min-h-screen flex flex-col">
        {/* Header */}
        <header className="bg-white dark:bg-slate-900 shadow-sm border-b border-slate-200 dark:border-slate-700">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-800 dark:text-white">
                    Ortodoncia Bitácora
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Control de tratamiento por voz
                  </p>
                </div>
              </div>
              
              {selectedPatient && (
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-sm py-1.5 px-3">
                    <User className="w-4 h-4 mr-1" />
                    {selectedPatient.name}
                  </Badge>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setSelectedPatient(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="patient">
                <User className="w-4 h-4 mr-2" />
                Pacientes
              </TabsTrigger>
              <TabsTrigger value="records" disabled={!selectedPatient}>
                <FileText className="w-4 h-4 mr-2" />
                Nueva Entrada
              </TabsTrigger>
              <TabsTrigger value="history" disabled={!selectedPatient}>
                <Clock className="w-4 h-4 mr-2" />
                Historial
              </TabsTrigger>
            </TabsList>

            {/* Tab: Pacientes */}
            <TabsContent value="patient">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Nuevo Paciente */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Registrar Nuevo Paciente</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Nombre del paciente"
                        value={newPatientName}
                        onChange={(e) => setNewPatientName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && createPatient()}
                        className="flex-1"
                      />
                      <Button onClick={createPatient}>
                        <Plus className="w-4 h-4 mr-1" />
                        Crear
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Lista de Pacientes */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Pacientes Registrados</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-64">
                      {patients.length === 0 ? (
                        <p className="text-slate-500 text-center py-8">
                          No hay pacientes registrados
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {patients.map((patient) => (
                            <div
                              key={patient.id}
                              className={cn(
                                "flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all",
                                selectedPatient?.id === patient.id
                                  ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800"
                                  : "bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700"
                              )}
                              onClick={() => {
                                setSelectedPatient(patient);
                                setActiveTab('records');
                              }}
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-600 dark:to-slate-700 rounded-full flex items-center justify-center">
                                  <User className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                                </div>
                                <div>
                                  <p className="font-medium text-slate-800 dark:text-white">
                                    {patient.name}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    {patient.records.length} procedimientos
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <ChevronRight className="w-4 h-4 text-slate-400" />
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deletePatient(patient.id);
                                  }}
                                >
                                  <Trash2 className="w-4 h-4 text-red-500" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Tab: Nueva Entrada */}
            <TabsContent value="records">
              <div className="grid lg:grid-cols-3 gap-6">
                {/* Columna 1: Diagrama Dental 3D */}
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2 flex-wrap">
                        Diagrama Odontológico 3D
                        {selectedTeeth.length > 0 && (
                          <Badge className="bg-emerald-500">
                            {selectedTeeth.length} diente{selectedTeeth.length > 1 ? 's' : ''} seleccionado{selectedTeeth.length > 1 ? 's' : ''}
                          </Badge>
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <DentalChart3D 
                        teeth={teeth}
                        selectedTeeth={selectedTeeth}
                        onSelectTeeth={setSelectedTeeth}
                        records={selectedPatient?.records || []}
                      />

                      {/* Info de los dientes seleccionados */}
                      {selectedTeeth.length > 0 && (
                        <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
                          <p className="font-medium text-emerald-800 dark:text-emerald-200 mb-2">
                            Dientes seleccionados ({selectedTeeth.length}):
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {selectedTeeth.map((tooth) => (
                              <Badge 
                                key={tooth.id} 
                                variant="secondary"
                                className="bg-emerald-100 dark:bg-emerald-800 text-emerald-800 dark:text-emerald-100 pr-1"
                              >
                                {tooth.code} - {tooth.name.split(' ').slice(-2).join(' ')}
                                <button
                                  onClick={() => removeToothFromSelection(tooth.id)}
                                  className="ml-2 hover:bg-emerald-200 dark:hover:bg-emerald-700 rounded-full p-0.5"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Columna 2: Procedimientos y Grabación */}
                <div className="space-y-4">
                  {/* Mensaje de éxito */}
                  {lastSavedRecord && (
                    <div className="p-4 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg border border-emerald-200 dark:border-emerald-800">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        <p className="font-medium text-emerald-800 dark:text-emerald-200">
                          ¡{lastSavedRecord.count} registro(s) guardado(s)!
                        </p>
                      </div>
                      <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-1">
                        {lastSavedRecord.procedure}
                      </p>
                      <p className="text-xs text-emerald-500 dark:text-emerald-500 mt-1">
                        Dientes: {lastSavedRecord.teeth.join(', ')}
                      </p>
                    </div>
                  )}

                  {/* Control de Voz */}
                  <Card className={cn(
                    "border-2 transition-all",
                    isRecording 
                      ? "border-red-300 dark:border-red-700 bg-red-50/50 dark:bg-red-900/20" 
                      : "border-dashed border-slate-300 dark:border-slate-600"
                  )}>
                    <CardContent className="pt-6">
                      <div className="flex flex-col items-center">
                        <Button
                          size="lg"
                          variant={isRecording ? "destructive" : "default"}
                          className={cn(
                            "w-24 h-24 rounded-full transition-all",
                            isRecording && "animate-pulse",
                            !isRecording && "bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
                          )}
                          onClick={isRecording ? stopRecording : startRecording}
                          disabled={isProcessing}
                        >
                          {isProcessing ? (
                            <div className="w-8 h-8 border-3 border-white border-t-transparent rounded-full animate-spin" />
                          ) : isRecording ? (
                            <MicOff className="w-10 h-10" />
                          ) : (
                            <Mic className="w-10 h-10" />
                          )}
                        </Button>
                        <p className="mt-4 text-sm font-medium text-slate-600 dark:text-slate-300">
                          {isProcessing 
                            ? "Procesando audio..." 
                            : isRecording 
                            ? "🔴 Grabando... Click para detener" 
                            : "🎤 Click para grabar"}
                        </p>
                        <p className="mt-1 text-xs text-slate-400 dark:text-slate-500 text-center">
                          Ejemplo: "Bracket metálico en los dientes once, doce y trece"
                        </p>
                        
                        {transcription && (
                          <div className="mt-4 w-full p-3 bg-slate-100 dark:bg-slate-700 rounded-lg">
                            <p className="text-xs text-slate-500 mb-1">Última transcripción:</p>
                            <p className="text-sm text-slate-700 dark:text-slate-200">
                              {transcription}
                            </p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Procedimientos */}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">Procedimiento</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-48">
                        {Object.entries(proceduresByCategory).map(([category, procs]) => (
                          <div key={category} className="mb-3">
                            <p className="text-xs font-semibold text-slate-500 uppercase mb-1">
                              {category}
                            </p>
                            <div className="space-y-1">
                              {procs.map((proc) => (
                                <button
                                  key={proc.id}
                                  onClick={() => setSelectedProcedure(proc)}
                                  className={cn(
                                    "w-full text-left px-3 py-2 rounded-lg text-sm transition-all",
                                    selectedProcedure?.id === proc.id
                                      ? "bg-emerald-100 dark:bg-emerald-900/30 border border-emerald-300 dark:border-emerald-700"
                                      : "bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
                                  )}
                                >
                                  {proc.name}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </ScrollArea>
                    </CardContent>
                  </Card>

                  {/* Botón Guardar Manual */}
                  <Button
                    size="lg"
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
                    disabled={selectedTeeth.length === 0 || !selectedProcedure}
                    onClick={addRecords}
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Guardar {selectedTeeth.length > 0 ? `(${selectedTeeth.length} registro${selectedTeeth.length > 1 ? 's' : ''})` : ''}
                  </Button>
                </div>
              </div>
            </TabsContent>

            {/* Tab: Historial */}
            <TabsContent value="history">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">
                    Historial de Procedimientos - {selectedPatient?.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {selectedPatient && selectedPatient.records.length === 0 ? (
                    <p className="text-slate-500 text-center py-8">
                      No hay procedimientos registrados
                    </p>
                  ) : (
                    <ScrollArea className="h-96">
                      <div className="space-y-3">
                        {selectedPatient?.records.map((record) => (
                          <div
                            key={record.id}
                            className="flex items-start justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant="outline" className="font-mono">
                                  Diente {record.tooth.code}
                                </Badge>
                                <Badge className="bg-emerald-500">
                                  {record.procedure.name}
                                </Badge>
                              </div>
                              <p className="text-sm text-slate-600 dark:text-slate-400">
                                {record.tooth.name}
                              </p>
                              {record.notes && (
                                <p className="text-xs text-slate-500 mt-1 italic">
                                  "{record.notes}"
                                </p>
                              )}
                              <p className="text-xs text-slate-400 mt-2">
                                {new Date(record.createdAt).toLocaleString('es-ES', {
                                  dateStyle: 'medium',
                                  timeStyle: 'short',
                                })}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteRecord(record.id)}
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>

        {/* Footer */}
        <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 py-4 mt-auto">
          <div className="max-w-7xl mx-auto px-4 text-center text-sm text-slate-500">
            Sistema de Bitácora Ortodóntica con Reconocimiento de Voz
          </div>
        </footer>
      </div>
    </div>
  );
}
