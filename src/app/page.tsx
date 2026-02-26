'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Mic, MicOff, Plus, Trash2, User, FileText, 
  Activity, Clock, ChevronRight, Check, X
} from 'lucide-react';
import { cn } from '@/lib/utils';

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

// Nombres de dientes para matching por voz
const toothKeywords: Record<string, string[]> = {
  '11': ['once', 'incisivo central superior derecho', 'central derecho', 'once once'],
  '12': ['doce', 'incisivo lateral superior derecho', 'lateral derecho'],
  '13': ['trece', 'canino superior derecho', 'canino derecho'],
  '14': ['catorce', 'primer premolar superior derecho'],
  '15': ['quince', 'segundo premolar superior derecho'],
  '16': ['dieciséis', 'dieciseis', 'primer molar superior derecho', 'molar superior derecho'],
  '17': ['diecisiete', 'segundo molar superior derecho'],
  '18': ['dieciocho', 'tercer molar superior derecho', 'muela del juicio superior derecho', 'cordal superior derecho'],
  '21': ['veintiuno', 'veintiúno', 'incisivo central superior izquierdo', 'central izquierdo'],
  '22': ['veintidós', 'veintidos', 'incisivo lateral superior izquierdo', 'lateral izquierdo'],
  '23': ['veintitrés', 'veintitres', 'canino superior izquierdo', 'canino izquierdo'],
  '24': ['veinticuatro', 'primer premolar superior izquierdo'],
  '25': ['veinticinco', 'segundo premolar superior izquierdo'],
  '26': ['veintiséis', 'veintiseis', 'primer molar superior izquierdo', 'molar superior izquierdo'],
  '27': ['veintisiete', 'segundo molar superior izquierdo'],
  '28': ['veintiocho', 'tercer molar superior izquierdo', 'muela del juicio superior izquierdo', 'cordal superior izquierdo'],
  '31': ['treinta y uno', 'treintiuno', 'incisivo central inferior izquierdo'],
  '32': ['treinta y dos', 'treintidos', 'incisivo lateral inferior izquierdo'],
  '33': ['treinta y tres', 'treintitres', 'canino inferior izquierdo'],
  '34': ['treinta y cuatro', 'treinticuatro', 'primer premolar inferior izquierdo'],
  '35': ['treinta y cinco', 'treinticinco', 'segundo premolar inferior izquierdo'],
  '36': ['treinta y seis', 'treintiseis', 'primer molar inferior izquierdo'],
  '37': ['treinta y siete', 'treintisiete', 'segundo molar inferior izquierdo'],
  '38': ['treinta y ocho', 'treintiocho', 'tercer molar inferior izquierdo', 'muela del juicio inferior izquierdo'],
  '41': ['cuarenta y uno', 'cuarentiuno', 'incisivo central inferior derecho'],
  '42': ['cuarenta y dos', 'cuarentidos', 'incisivo lateral inferior derecho'],
  '43': ['cuarenta y tres', 'cuarentitres', 'canino inferior derecho'],
  '44': ['cuarenta y cuatro', 'cuarenticuatro', 'primer premolar inferior derecho'],
  '45': ['cuarenta y cinco', 'cuarenticinco', 'segundo premolar inferior derecho'],
  '46': ['cuarenta y seis', 'cuarentiseis', 'primer molar inferior derecho'],
  '47': ['cuarenta y siete', 'cuarentisiete', 'segundo molar inferior derecho'],
  '48': ['cuarenta y ocho', 'cuarentiocho', 'tercer molar inferior derecho', 'muela del juicio inferior derecho'],
};

// Keywords de procedimientos
const procedureKeywords: Record<string, string[]> = {
  'BRK-MET': ['bracket metálico', 'bracket metalico', 'brackets metálicos', 'brackets metalicos', 'colocar bracket metálico', 'poner bracket metálico'],
  'BRK-CER': ['bracket cerámico', 'bracket ceramico', 'brackets cerámicos', 'brackets ceramicos', 'colocar bracket cerámico'],
  'BRK-REM': ['retirar bracket', 'quitar bracket', 'remover bracket', 'retiro de brackets'],
  'ARC-CAM': ['cambio de arco', 'cambiar arco', 'nuevo arco', 'reemplazo de arco'],
  'ARC-INS': ['insertar arco', 'poner arco', 'colocar arco', 'arco inicial'],
  'ELAS-POW': ['power chain', 'cadena elástica', 'cadena elastica', 'cadena de poder'],
  'ELAS-LIG': ['ligaduras', 'cambio de ligaduras', 'nuevas ligaduras', 'elásticos de ligadura'],
  'ELAS-INT': ['intermaxilares', 'elásticos intermaxilares', 'gomas intermaxilares', 'elásticos de corrección'],
  'SEP': ['separadores', 'colocar separadores', 'poner separadores', 'separaciones'],
  'BAND-INS': ['banda', 'colocar banda', 'cementar banda', 'bandas molares'],
  'BAND-REM': ['quitar banda', 'retirar banda', 'remover banda'],
  'SPR-RETR': ['resorte retráctil', 'resorte retractil', 'resorte de retracción', 'resorte retraccion'],
  'SPR-EXPA': ['resorte expansivo', 'resorte de expansión', 'expansor'],
  'RET-INS': ['retenedor fijo', 'colocar retenedor', 'poner retenedor fijo'],
  'RET-REM': ['quitar retenedor', 'retirar retenedor', 'remover retenedor'],
  'IPR': ['ipr', 'desgaste interproximal', 'desgaste', 'reducción interproximal'],
  'DIST': ['distalización', 'distalizacion', 'distalizar', 'mover hacia atrás'],
  'MES': ['mesialización', 'mesializacion', 'mesializar', 'mover hacia adelante'],
  'INTR': ['intrusión', 'intrusión dental', 'intruir', 'meter el diente'],
  'EXTR': ['extrusión', 'extrusión dental', 'extruir', 'sacar el diente'],
  'TOR': ['torque', 'corrección de torque', 'ajuste de torque'],
  'ROT': ['rotación', 'rotacion', 'corrección de rotación', 'desrotar', 'desrotación'],
  'DEB': ['debonding', 'retiro final', 'quitar todo', 'finalizar tratamiento'],
  'CON': ['control', 'revisión', 'chequeo', 'control de tratamiento'],
};

export default function OrthodonticsApp() {
  // Estados
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [teeth, setTeeth] = useState<Tooth[]>([]);
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [selectedTooth, setSelectedTooth] = useState<Tooth | null>(null);
  const [selectedProcedure, setSelectedProcedure] = useState<Procedure | null>(null);
  const [newPatientName, setNewPatientName] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('patient');
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Funciones de fetch
  const fetchPatients = async () => {
    const res = await fetch('/api/patients');
    const data = await res.json();
    setPatients(data);
  };

  const fetchTeeth = async () => {
    const res = await fetch('/api/teeth');
    const data = await res.json();
    setTeeth(data);
  };

  const fetchProcedures = async () => {
    const res = await fetch('/api/procedures');
    const data = await res.json();
    setProcedures(data);
  };

  // Cargar datos iniciales
  useEffect(() => {
    fetchPatients();
    fetchTeeth();
    fetchProcedures();
  // eslint-disable-next-line react-hooks/exhaustive-deps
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
  };

  const deletePatient = async (id: string) => {
    await fetch(`/api/patients/${id}`, { method: 'DELETE' });
    setPatients(patients.filter(p => p.id !== id));
    if (selectedPatient?.id === id) {
      setSelectedPatient(null);
    }
  };

  const addRecord = async () => {
    if (!selectedPatient || !selectedTooth || !selectedProcedure) return;
    
    await fetch('/api/records', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        patientId: selectedPatient.id,
        toothId: selectedTooth.id,
        procedureId: selectedProcedure.id,
        notes: transcription || null,
      }),
    });
    
    fetchPatients();
    setSelectedTooth(null);
    setSelectedProcedure(null);
    setTranscription('');
  };

  const deleteRecord = async (id: string) => {
    await fetch(`/api/records?id=${id}`, { method: 'DELETE' });
    fetchPatients();
  };

  // Función para parsear la transcripción y encontrar diente y procedimiento
  const parseTranscription = useCallback((text: string) => {
    const lowerText = text.toLowerCase();
    let foundTooth: Tooth | null = null;
    let foundProcedure: Procedure | null = null;

    // Buscar diente
    for (const [code, keywords] of Object.entries(toothKeywords)) {
      for (const keyword of keywords) {
        if (lowerText.includes(keyword.toLowerCase())) {
          foundTooth = teeth.find(t => t.code === code) || null;
          break;
        }
      }
      if (foundTooth) break;
    }

    // Buscar procedimiento
    for (const [code, keywords] of Object.entries(procedureKeywords)) {
      for (const keyword of keywords) {
        if (lowerText.includes(keyword.toLowerCase())) {
          foundProcedure = procedures.find(p => p.code === code) || null;
          break;
        }
      }
      if (foundProcedure) break;
    }

    return { foundTooth, foundProcedure };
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
              setTranscription(data.transcription);
              const { foundTooth, foundProcedure } = parseTranscription(data.transcription);
              if (foundTooth) setSelectedTooth(foundTooth);
              if (foundProcedure) setSelectedProcedure(foundProcedure);
            }
          } catch (error) {
            console.error('Error transcribing:', error);
          }
          setIsProcessing(false);
        };
        
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('No se pudo acceder al micrófono. Por favor, permite el acceso.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Agrupar procedimientos por categoría
  const proceduresByCategory = procedures.reduce((acc, proc) => {
    if (!acc[proc.category]) acc[proc.category] = [];
    acc[proc.category].push(proc);
    return acc;
  }, {} as Record<string, Procedure[]>);

  // Organizar dientes por cuadrante para el diagrama
  const quadrants = {
    upperRight: teeth.filter(t => t.quadrant === 1),
    upperLeft: teeth.filter(t => t.quadrant === 2),
    lowerLeft: teeth.filter(t => t.quadrant === 3),
    lowerRight: teeth.filter(t => t.quadrant === 4),
  };

  // Verificar si un diente tiene registros
  const getToothRecords = (toothId: string) => {
    if (!selectedPatient) return [];
    return selectedPatient.records.filter(r => r.toothId === toothId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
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
                {/* Columna 1: Diagrama Dental */}
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        Diagrama Odontológico
                        {selectedTooth && (
                          <Badge className="bg-emerald-500">
                            Diente {selectedTooth.code} seleccionado
                          </Badge>
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4">
                        {/* Arcada Superior */}
                        <div className="mb-4">
                          <p className="text-xs text-slate-500 mb-2 text-center font-medium">
                            ARCADA SUPERIOR
                          </p>
                          <div className="grid grid-cols-8 gap-1">
                            {/* Cuadrante 1 (Derecho) */}
                            {quadrants.upperRight.map((tooth) => {
                              const records = getToothRecords(tooth.id);
                              const hasRecords = records.length > 0;
                              return (
                                <button
                                  key={tooth.id}
                                  onClick={() => setSelectedTooth(tooth)}
                                  className={cn(
                                    "aspect-square rounded-lg border-2 flex flex-col items-center justify-center text-xs font-bold transition-all",
                                    selectedTooth?.id === tooth.id
                                      ? "border-emerald-500 bg-emerald-100 dark:bg-emerald-900/30 scale-105"
                                      : hasRecords
                                      ? "border-amber-400 bg-amber-50 dark:bg-amber-900/20 hover:scale-105"
                                      : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 hover:border-emerald-300 hover:scale-105"
                                  )}
                                >
                                  <span className="text-slate-700 dark:text-slate-200">{tooth.code}</span>
                                  {hasRecords && (
                                    <span className="text-[10px] text-amber-600 dark:text-amber-400">
                                      {records.length}
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                            {/* Cuadrante 2 (Izquierdo) */}
                            {quadrants.upperLeft.map((tooth) => {
                              const records = getToothRecords(tooth.id);
                              const hasRecords = records.length > 0;
                              return (
                                <button
                                  key={tooth.id}
                                  onClick={() => setSelectedTooth(tooth)}
                                  className={cn(
                                    "aspect-square rounded-lg border-2 flex flex-col items-center justify-center text-xs font-bold transition-all",
                                    selectedTooth?.id === tooth.id
                                      ? "border-emerald-500 bg-emerald-100 dark:bg-emerald-900/30 scale-105"
                                      : hasRecords
                                      ? "border-amber-400 bg-amber-50 dark:bg-amber-900/20 hover:scale-105"
                                      : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 hover:border-emerald-300 hover:scale-105"
                                  )}
                                >
                                  <span className="text-slate-700 dark:text-slate-200">{tooth.code}</span>
                                  {hasRecords && (
                                    <span className="text-[10px] text-amber-600 dark:text-amber-400">
                                      {records.length}
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Separador visual */}
                        <div className="flex items-center gap-2 my-4">
                          <div className="flex-1 h-px bg-slate-300 dark:bg-slate-600" />
                          <span className="text-xs text-slate-400 font-medium">LÍNEA MEDIA</span>
                          <div className="flex-1 h-px bg-slate-300 dark:bg-slate-600" />
                        </div>

                        {/* Arcada Inferior */}
                        <div>
                          <p className="text-xs text-slate-500 mb-2 text-center font-medium">
                            ARCADA INFERIOR
                          </p>
                          <div className="grid grid-cols-8 gap-1">
                            {/* Cuadrante 4 (Derecho) */}
                            {quadrants.lowerRight.map((tooth) => {
                              const records = getToothRecords(tooth.id);
                              const hasRecords = records.length > 0;
                              return (
                                <button
                                  key={tooth.id}
                                  onClick={() => setSelectedTooth(tooth)}
                                  className={cn(
                                    "aspect-square rounded-lg border-2 flex flex-col items-center justify-center text-xs font-bold transition-all",
                                    selectedTooth?.id === tooth.id
                                      ? "border-emerald-500 bg-emerald-100 dark:bg-emerald-900/30 scale-105"
                                      : hasRecords
                                      ? "border-amber-400 bg-amber-50 dark:bg-amber-900/20 hover:scale-105"
                                      : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 hover:border-emerald-300 hover:scale-105"
                                  )}
                                >
                                  <span className="text-slate-700 dark:text-slate-200">{tooth.code}</span>
                                  {hasRecords && (
                                    <span className="text-[10px] text-amber-600 dark:text-amber-400">
                                      {records.length}
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                            {/* Cuadrante 3 (Izquierdo) */}
                            {quadrants.lowerLeft.map((tooth) => {
                              const records = getToothRecords(tooth.id);
                              const hasRecords = records.length > 0;
                              return (
                                <button
                                  key={tooth.id}
                                  onClick={() => setSelectedTooth(tooth)}
                                  className={cn(
                                    "aspect-square rounded-lg border-2 flex flex-col items-center justify-center text-xs font-bold transition-all",
                                    selectedTooth?.id === tooth.id
                                      ? "border-emerald-500 bg-emerald-100 dark:bg-emerald-900/30 scale-105"
                                      : hasRecords
                                      ? "border-amber-400 bg-amber-50 dark:bg-amber-900/20 hover:scale-105"
                                      : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 hover:border-emerald-300 hover:scale-105"
                                  )}
                                >
                                  <span className="text-slate-700 dark:text-slate-200">{tooth.code}</span>
                                  {hasRecords && (
                                    <span className="text-[10px] text-amber-600 dark:text-amber-400">
                                      {records.length}
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Info del diente seleccionado */}
                      {selectedTooth && (
                        <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
                          <p className="font-medium text-emerald-800 dark:text-emerald-200">
                            {selectedTooth.name}
                          </p>
                          <p className="text-sm text-emerald-600 dark:text-emerald-400">
                            Código: {selectedTooth.code} | Tipo: {selectedTooth.type}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Columna 2: Procedimientos y Grabación */}
                <div className="space-y-4">
                  {/* Control de Voz */}
                  <Card className="border-2 border-dashed border-slate-300 dark:border-slate-600">
                    <CardContent className="pt-6">
                      <div className="flex flex-col items-center">
                        <Button
                          size="lg"
                          variant={isRecording ? "destructive" : "default"}
                          className={cn(
                            "w-20 h-20 rounded-full",
                            !isRecording && "bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
                          )}
                          onClick={isRecording ? stopRecording : startRecording}
                          disabled={isProcessing}
                        >
                          {isProcessing ? (
                            <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : isRecording ? (
                            <MicOff className="w-8 h-8" />
                          ) : (
                            <Mic className="w-8 h-8" />
                          )}
                        </Button>
                        <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-300">
                          {isProcessing 
                            ? "Procesando..." 
                            : isRecording 
                            ? "Grabando... Click para detener" 
                            : "Click para grabar"}
                        </p>
                        
                        {transcription && (
                          <div className="mt-4 w-full p-3 bg-slate-100 dark:bg-slate-700 rounded-lg">
                            <p className="text-xs text-slate-500 mb-1">Transcripción:</p>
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

                  {/* Botón Guardar */}
                  <Button
                    size="lg"
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
                    disabled={!selectedTooth || !selectedProcedure}
                    onClick={addRecord}
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Guardar Registro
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
