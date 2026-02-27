'use client';

import { useRef, useState } from 'react';
import { Canvas, useFrame, ThreeEvent } from '@react-three/fiber';
import { OrbitControls, Environment, Text, Html } from '@react-three/drei';
import * as THREE from 'three';

interface Tooth {
  id: string;
  code: string;
  name: string;
  position: number;
  quadrant: number;
  type: string;
}

interface Record {
  id: string;
  toothId: string;
  procedure: { name: string };
}

interface DentalChart3DProps {
  teeth: Tooth[];
  selectedTeeth: Tooth[];
  onSelectTeeth: (teeth: Tooth[]) => void;
  records: Record[];
}

// Componente de un diente individual
function Tooth3D({ 
  tooth, 
  position, 
  rotation,
  isSelected, 
  hasRecords, 
  procedures,
  isUpper,
  onClick 
}: { 
  tooth: Tooth;
  position: [number, number, number];
  rotation: [number, number, number];
  isSelected: boolean;
  hasRecords: boolean;
  procedures: string[];
  isUpper: boolean;
  onClick: () => void;
}) {
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  
  const getToothSize = () => {
    switch (tooth.type) {
      case 'molar': return { width: 0.22, height: 0.32, depth: 0.24 };
      case 'premolar': return { width: 0.18, height: 0.28, depth: 0.18 };
      case 'canino': return { width: 0.16, height: 0.35, depth: 0.16 };
      case 'incisivo': return { width: 0.18, height: 0.26, depth: 0.12 };
      default: return { width: 0.2, height: 0.3, depth: 0.2 };
    }
  };

  const size = getToothSize();
  
  const getColor = () => {
    if (isSelected) return '#10b981';
    if (hovered) return '#6ee7b7';
    if (hasRecords) return '#fbbf24';
    return '#f5f5f4';
  };

  useFrame((state) => {
    if (meshRef.current) {
      // Solo añadir animación de flotación, no sobrescribir la posición base
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.5 + tooth.position * 0.3) * 0.015;
    }
  });

  const renderToothShape = () => {
    const { width, height, depth } = size;
    const crownHeight = height * 0.55;
    const rootHeight = height * 0.45;
    
    const toothMaterial = (
      <meshStandardMaterial 
        color={getColor()} 
        roughness={0.25} 
        metalness={0.05}
        emissive={isSelected ? '#10b981' : '#000000'}
        emissiveIntensity={isSelected ? 0.3 : 0}
      />
    );

    if (tooth.type === 'molar') {
      return (
        <group>
          <mesh position={[0, crownHeight/2, 0]} castShadow receiveShadow>
            <boxGeometry args={[width, crownHeight, depth]} />
            {toothMaterial}
          </mesh>
          <mesh position={[width*0.2, crownHeight, depth*0.2]} castShadow>
            <sphereGeometry args={[width*0.15, 8, 8]} />
            {toothMaterial}
          </mesh>
          <mesh position={[-width*0.2, crownHeight, depth*0.2]} castShadow>
            <sphereGeometry args={[width*0.15, 8, 8]} />
            {toothMaterial}
          </mesh>
          <mesh position={[width*0.2, crownHeight, -depth*0.2]} castShadow>
            <sphereGeometry args={[width*0.15, 8, 8]} />
            {toothMaterial}
          </mesh>
          <mesh position={[-width*0.2, crownHeight, -depth*0.2]} castShadow>
            <sphereGeometry args={[width*0.15, 8, 8]} />
            {toothMaterial}
          </mesh>
          <mesh position={[0, -rootHeight/2, 0]}>
            <cylinderGeometry args={[width*0.35, width*0.25, rootHeight, 8]} />
            <meshStandardMaterial color={getColor()} roughness={0.4} />
          </mesh>
        </group>
      );
    } else if (tooth.type === 'canino') {
      return (
        <group>
          <mesh position={[0, crownHeight/2, 0]} castShadow receiveShadow>
            <coneGeometry args={[width*0.6, crownHeight, 8]} />
            {toothMaterial}
          </mesh>
          <mesh position={[0, crownHeight + 0.02, 0]} castShadow>
            <coneGeometry args={[width*0.15, 0.08, 8]} />
            {toothMaterial}
          </mesh>
          <mesh position={[0, -rootHeight/2 - 0.05, 0]}>
            <cylinderGeometry args={[width*0.35, width*0.2, rootHeight + 0.1, 8]} />
            <meshStandardMaterial color={getColor()} roughness={0.4} />
          </mesh>
        </group>
      );
    } else if (tooth.type === 'incisivo') {
      return (
        <group>
          <mesh position={[0, crownHeight/2, 0]} castShadow receiveShadow>
            <boxGeometry args={[width, crownHeight, depth]} />
            {toothMaterial}
          </mesh>
          <mesh position={[0, crownHeight, 0]} castShadow>
            <boxGeometry args={[width, 0.04, depth*0.8]} />
            {toothMaterial}
          </mesh>
          <mesh position={[0, -rootHeight/2, 0]}>
            <cylinderGeometry args={[width*0.4, width*0.25, rootHeight, 8]} />
            <meshStandardMaterial color={getColor()} roughness={0.4} />
          </mesh>
        </group>
      );
    } else {
      return (
        <group>
          <mesh position={[0, crownHeight/2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[width*0.55, width*0.6, crownHeight, 8]} />
            {toothMaterial}
          </mesh>
          <mesh position={[0, crownHeight, 0]} castShadow>
            <sphereGeometry args={[width*0.25, 8, 8]} />
            {toothMaterial}
          </mesh>
          <mesh position={[0, -rootHeight/2, 0]}>
            <cylinderGeometry args={[width*0.35, width*0.22, rootHeight, 8]} />
            <meshStandardMaterial color={getColor()} roughness={0.4} />
          </mesh>
        </group>
      );
    }
  };

  return (
    <group position={position} rotation={rotation}>
      <group
        ref={meshRef}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'default';
        }}
        scale={hovered ? 1.2 : isSelected ? 1.15 : 1}
      >
        {renderToothShape()}
      </group>
      
      {/* Número del diente - compensar rotación para dientes superiores */}
      <Text
        position={[0, isUpper ? -0.65 : -0.55, 0]}
        fontSize={0.1}
        color={isSelected ? '#10b981' : '#64748b'}
        anchorX="center"
        anchorY="middle"
        fontWeight="bold"
        rotation={[0, 0, isUpper ? Math.PI : 0]}
      >
        {tooth.code}
      </Text>

      {hasRecords && (
        <mesh position={[0, isUpper ? -0.45 : 0.45, 0.15]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.6} />
        </mesh>
      )}

      {(hovered || isSelected) && (
        <Html
          position={[0, 0.7, 0.2]}
          center
          style={{ pointerEvents: 'none' }}
        >
          <div className="bg-slate-900/95 text-white px-3 py-2 rounded-lg text-xs shadow-xl border border-slate-700 min-w-40">
            <p className="font-bold text-sm text-center">{tooth.code}</p>
            <p className="text-slate-300 text-center mt-1 text-xs">{tooth.name}</p>
            {hasRecords && (
              <div className="mt-2 pt-2 border-t border-slate-600">
                <p className="text-amber-400 font-semibold mb-1">Procedimientos ({procedures.length}):</p>
                <ul className="space-y-0.5 max-h-32 overflow-y-auto">
                  {procedures.map((proc, index) => (
                    <li key={index} className="flex items-center gap-1 text-slate-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                      <span className="text-xs">{proc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}

// Componente del arco gingival
function GingivaArc({ positionY }: { positionY: number }) {
  return (
    <group position={[0, positionY, 0]}>
      {/* Arco principal - mismo radio que los dientes (2.0) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <torusGeometry args={[2.0, 0.06, 8, 32, Math.PI]} />
        <meshStandardMaterial 
          color="#ef4444" 
          roughness={0.7}
          transparent
          opacity={0.6}
        />
      </mesh>
      {/* Base de la encía - alineada con el centro */}
      <mesh position={[0, 0, -1.0]}>
        <boxGeometry args={[4.5, 0.08, 0.8]} />
        <meshStandardMaterial 
          color="#fca5a5" 
          roughness={0.8}
          transparent
          opacity={0.4}
        />
      </mesh>
    </group>
  );
}

// Guías visuales
function Guides() {
  return (
    <group>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 1.3, 8]} />
        <meshStandardMaterial color="#94a3b8" transparent opacity={0.4} />
      </mesh>
      
      <Text position={[0, 0.75, -1.2]} fontSize={0.14} color="#10b981" fontWeight="bold">
        ARCADA SUPERIOR
      </Text>
      <Text position={[0, -0.75, -1.2]} fontSize={0.14} color="#10b981" fontWeight="bold">
        ARCADA INFERIOR
      </Text>
      
      <Text position={[2.5, 0.6, 0.5]} fontSize={0.12} color="#64748b">
        Cuadrante 1
      </Text>
      <Text position={[-2.5, 0.6, 0.5]} fontSize={0.12} color="#64748b">
        Cuadrante 2
      </Text>
      <Text position={[-2.5, -0.6, 0.5]} fontSize={0.12} color="#64748b">
        Cuadrante 3
      </Text>
      <Text position={[2.5, -0.6, 0.5]} fontSize={0.12} color="#64748b">
        Cuadrante 4
      </Text>
    </group>
  );
}

// Escena principal
function Scene({ teeth, selectedTeeth, onSelectTeeth, records }: DentalChart3DProps) {
  const getToothPosition = (tooth: Tooth): { pos: [number, number, number]; rot: [number, number, number] } => {
    const isUpper = tooth.quadrant === 1 || tooth.quadrant === 2;
    const isRightSide = tooth.quadrant === 1 || tooth.quadrant === 4;
    
    let indexInQuadrant: number;
    if (tooth.quadrant === 1) indexInQuadrant = tooth.position - 1;
    else if (tooth.quadrant === 2) indexInQuadrant = 7 - (tooth.position - 9);
    else if (tooth.quadrant === 3) indexInQuadrant = 7 - (tooth.position - 17);
    else indexInQuadrant = tooth.position - 25;
    
    // Mismo cálculo de ángulo para ambas arcadas
    let angle: number;
    const totalAngle = Math.PI;
    const startAngle = isRightSide ? 0 : Math.PI;
    
    if (isRightSide) {
      angle = startAngle + (indexInQuadrant / 7) * (totalAngle / 2);
    } else {
      angle = startAngle - (indexInQuadrant / 7) * (totalAngle / 2);
    }
    
    const radius = 2.0;
    
    const x = Math.cos(angle) * radius;
    // Dientes superiores en Y=0.4, inferiores en Y=-0.4
    const y = isUpper ? 0.4 : -0.4;
    // Misma posición Z que las encías - sin offset ni escala adicional
    const z = Math.sin(angle) * radius;
    
    // Orientación: arcada superior rotada 180° en Z
    const rotY = -angle + Math.PI / 2;
    const rotX = 0;
    const rotZ = isUpper ? Math.PI : 0;
    
    return { 
      pos: [x, y, z], 
      rot: [rotX, rotY, rotZ] 
    };
  };

  const getToothRecords = (toothId: string) => {
    return records.filter(r => r.toothId === toothId);
  };

  const handleToothClick = (tooth: Tooth, isMultiSelect: boolean) => {
    if (isMultiSelect) {
      // Toggle selection with multi-select
      const isSelected = selectedTeeth.some(t => t.id === tooth.id);
      if (isSelected) {
        onSelectTeeth(selectedTeeth.filter(t => t.id !== tooth.id));
      } else {
        onSelectTeeth([...selectedTeeth, tooth]);
      }
    } else {
      // Single selection
      onSelectTeeth([tooth]);
    }
  };

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight 
        position={[5, 10, 5]} 
        intensity={1.2} 
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <directionalLight position={[-5, 8, -5]} intensity={0.4} />
      <pointLight position={[0, 0, 4]} intensity={0.6} color="#e0f2fe" />
      <pointLight position={[0, 5, 0]} intensity={0.3} color="#fef3c7" />

      <GingivaArc positionY={0.5} />
      <GingivaArc positionY={-0.5} />

      <Guides />

      {/* Ejes de referencia X, Y, Z */}
      <group position={[3.5, 0, 0]}>
        <axesHelper args={[2.5]} />
        <Text position={[2.8, 0, 0]} fontSize={0.15} color="#ef4444" fontWeight="bold">X</Text>
        <Text position={[0, 2.8, 0]} fontSize={0.15} color="#22c55e" fontWeight="bold">Y</Text>
        <Text position={[0, 0, 2.8]} fontSize={0.15} color="#3b82f6" fontWeight="bold">Z</Text>
      </group>

      {teeth.map((tooth) => {
        const { pos, rot } = getToothPosition(tooth);
        const toothRecords = getToothRecords(tooth.id);
        const isSelected = selectedTeeth.some(t => t.id === tooth.id);
        const procedureNames = toothRecords.map(r => r.procedure.name);
        const isUpper = tooth.quadrant === 1 || tooth.quadrant === 2;
        
        return (
          <Tooth3D
            key={tooth.id}
            tooth={tooth}
            position={pos}
            rotation={rot}
            isSelected={isSelected}
            hasRecords={toothRecords.length > 0}
            procedures={procedureNames}
            isUpper={isUpper}
            onClick={() => handleToothClick(tooth, false)}
          />
        );
      })}

      <OrbitControls 
        enablePan={false}
        minDistance={3}
        maxDistance={10}
        minPolarAngle={Math.PI / 8}
        maxPolarAngle={Math.PI / 1.8}
      />

      <Environment preset="studio" />
    </>
  );
}

export default function DentalChart3D({ teeth, selectedTeeth, onSelectTeeth, records }: DentalChart3DProps) {
  return (
    <div className="relative w-full h-[550px] rounded-xl overflow-hidden bg-gradient-to-b from-slate-100 via-slate-50 to-slate-100 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800">
      <Canvas
        shadows
        camera={{ position: [0, 0, 6], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Scene 
          teeth={teeth} 
          selectedTeeth={selectedTeeth} 
          onSelectTeeth={onSelectTeeth}
          records={records}
        />
      </Canvas>
      
      <div className="absolute top-4 left-4 flex flex-col gap-2">
        <div className="flex items-center gap-2 text-xs bg-white/80 dark:bg-slate-800/80 px-2 py-1 rounded-lg">
          <div className="w-3 h-3 rounded-full bg-emerald-500" />
          <span className="text-slate-600 dark:text-slate-300">Seleccionado</span>
        </div>
        <div className="flex items-center gap-2 text-xs bg-white/80 dark:bg-slate-800/80 px-2 py-1 rounded-lg">
          <div className="w-3 h-3 rounded-full bg-amber-400" />
          <span className="text-slate-600 dark:text-slate-300">Con procedimientos</span>
        </div>
      </div>
      
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 bg-white/60 dark:bg-slate-800/60 px-4 py-2 rounded-full">
        <span>🖱️ Arrastra para rotar</span>
        <span className="w-px h-4 bg-slate-300 dark:bg-slate-600" />
        <span>🔍 Scroll para zoom</span>
        <span className="w-px h-4 bg-slate-300 dark:bg-slate-600" />
        <span>👆 Click en diente</span>
      </div>
    </div>
  );
}
