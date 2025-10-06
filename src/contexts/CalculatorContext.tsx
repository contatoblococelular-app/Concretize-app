import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { Material, CustomMaterial } from '@/types/materials';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useCalculatorCalculations } from '@/hooks/useCalculatorCalculations'; // Importar o hook de cálculos
import { useCalculatorData } from '@/hooks/useCalculatorData'; // Importar o hook de dados

interface CalculatorState {
  // Propriedades ativas que o usuário seleciona
  activeBasicMaterials: Material[];
  setActiveBasicMaterials: React.Dispatch<React.SetStateAction<Material[]>>;
  activeAggregates: Material[];
  setActiveAggregates: React.Dispatch<React.SetStateAction<Material[]>>;
  activeAdditives: Material[];
  setActiveAdditives: React.Dispatch<React.SetStateAction<Material[]>>;
  
  // Informações do projeto
  projectName: string;
  setProjectName: React.Dispatch<React.SetStateAction<string>>;
  projectDate: string;
  setProjectDate: React.Dispatch<React.SetStateAction<string>>;
  formSize: number;
  setFormSize: React.Dispatch<React.SetStateAction<number>>;
  observations: string;
  setObservations: React.Dispatch<React.SetStateAction<string>>;

  // Dados do usuário e materiais
  userId: string | null;
  allUserCustomMaterials: CustomMaterial[];
  setAllUserCustomMaterials: React.Dispatch<React.SetStateAction<CustomMaterial[]>>;
  savedTraces: any[]; // Usar 'any' temporariamente ou definir interface SavedTrace
  setSavedTraces: React.Dispatch<React.SetStateAction<any[]>>;
  availableFunctions: string[];
  setAvailableFunctions: React.Dispatch<React.SetStateAction<string[]>>;
  dataLoading: boolean;
  fetchUserData: () => Promise<void>;
  resetMaterialLibrary: () => Promise<void>;
  saveCustomMaterialToSupabase: (material: any) => Promise<void>;
  batchUpsertCustomMaterialsToSupabase: (materials: any[]) => Promise<void>;
  deleteCustomMaterialFromSupabase: (materialId: string) => Promise<void>;
  saveTraceToSupabase: (trace: any) => Promise<any>;
  deleteTraceFromSupabase: (traceId: string) => Promise<void>;
  isLoadingTrace: boolean;
  setIsLoadingTrace: React.Dispatch<React.SetStateAction<boolean>>;
  importMaterialsFromCsv: (csvString: string) => Promise<void>;
  exportMaterialsToCsv: () => void;

  // Propriedades calculadas
  basicMaterials: Material[];
  aggregates: Material[];
  additives: Material[];
  massaBaseTotal: number;
  resumoPropAreia: string;
  resumoPropGesso: string;
  resumoPropFilito: string;
  totalTraceCost: number;
  calculateTrace: (basicMaterials: Material[], aggregates: Material[], additives: Material[], formSize: number) => { basicMaterials: Material[]; aggregates: Material[]; additives: Material[]; massaBaseTotal: number; resumoPropAreia: string; resumoPropGesso: string; resumoPropFilito: string; totalTraceCost: number; };
}

const CalculatorContext = createContext<CalculatorState | undefined>(undefined);

export const CalculatorProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Estados para as entradas do usuário
  const [projectName, setProjectName] = useState<string>("");
  const [projectDate, setProjectDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [formSize, setFormSize] = useState<number>(21);
  const [observations, setObservations] = useState<string>("");

  // Estados para os materiais ativos na calculadora
  const [activeBasicMaterials, setActiveBasicMaterials] = useState<Material[]>([]);
  const [activeAggregates, setActiveAggregates] = useState<Material[]>([]);
  const [activeAdditives, setActiveAdditives] = useState<Material[]>([]);
  const [isLoadingTrace, setIsLoadingTrace] = useState<boolean>(false);

  // Hook para gerenciar dados do Supabase
  const {
    userId,
    allUserCustomMaterials,
    setAllUserCustomMaterials,
    savedTraces,
    setSavedTraces,
    availableFunctions,
    setAvailableFunctions,
    dataLoading,
    fetchUserData,
    resetMaterialLibrary,
    saveCustomMaterialToSupabase,
    batchUpsertCustomMaterialsToSupabase,
    deleteCustomMaterialFromSupabase,
    saveTraceToSupabase,
    deleteTraceFromSupabase,
    importMaterialsFromCsv,
    exportMaterialsToCsv,
  } = useCalculatorData({ isLoadingTrace, setIsLoadingTrace });

  // Hook para realizar os cálculos
  const {
    updatedBasicMaterials,
    updatedAggregates,
    updatedAdditives,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
    calculateTrace,
  } = useCalculatorCalculations({
    basicMaterials: activeBasicMaterials,
    aggregates: activeAggregates,
    additives: activeAdditives,
    formSize,
  });

  const calculatorState: CalculatorState = useMemo(() => ({
    // Entradas do usuário
    projectName,
    setProjectName,
    projectDate,
    setProjectDate,
    formSize,
    setFormSize,
    observations,
    setObservations,

    // Materiais ativos
    activeBasicMaterials,
    setActiveBasicMaterials,
    activeAggregates,
    setActiveAggregates,
    activeAdditives,
    setActiveAdditives,
    isLoadingTrace,
    setIsLoadingTrace,

    // Dados do usuário e materiais
    userId,
    allUserCustomMaterials,
    setAllUserCustomMaterials,
    savedTraces,
    setSavedTraces,
    availableFunctions,
    setAvailableFunctions,
    dataLoading,
    fetchUserData,
    resetMaterialLibrary,
    saveCustomMaterialToSupabase,
    batchUpsertCustomMaterialsToSupabase,
    deleteCustomMaterialFromSupabase,
    saveTraceToSupabase,
    deleteTraceFromSupabase,
    importMaterialsFromCsv,
    exportMaterialsToCsv,

    // Propriedades calculadas
    basicMaterials: updatedBasicMaterials,
    aggregates: updatedAggregates,
    additives: updatedAdditives,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
    calculateTrace,
  }), [
    projectName, setProjectName,
    projectDate, setProjectDate,
    formSize, setFormSize,
    observations, setObservations,
    activeBasicMaterials, setActiveBasicMaterials,
    activeAggregates, setActiveAggregates,
    activeAdditives, setActiveAdditives,
    isLoadingTrace, setIsLoadingTrace,
    userId,
    allUserCustomMaterials, setAllUserCustomMaterials,
    savedTraces, setSavedTraces,
    availableFunctions, setAvailableFunctions,
    dataLoading,
    fetchUserData,
    resetMaterialLibrary,
    saveCustomMaterialToSupabase,
    batchUpsertCustomMaterialsToSupabase,
    deleteCustomMaterialFromSupabase,
    saveTraceToSupabase,
    deleteTraceFromSupabase,
    importMaterialsFromCsv,
    exportMaterialsToCsv,
    updatedBasicMaterials,
    updatedAggregates,
    updatedAdditives,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
    calculateTrace,
  ]);

  return (
    <CalculatorContext.Provider value={calculatorState}>
      {children}
    </CalculatorContext.Provider>
  );
};

export const useCalculatorState = () => {
  const context = useContext(CalculatorContext);
  if (context === undefined) {
    throw new Error('useCalculatorState must be used within a CalculatorProvider');
  }
  return context;
};