import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { Material, CustomMaterial, SavedTrace, MaterialPayload } from '@/types/materials'; // Importar SavedTrace e MaterialPayload
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useCalculatorCalculations } from '@/hooks/useCalculatorCalculations'; // Importar o hook de cálculos
import { useCalculatorData } from '@/hooks/useCalculatorData'; // Importar o hook de dados

interface CalculatorContextType {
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
  savedTraces: SavedTrace[]; // Usar interface SavedTrace
  setSavedTraces: React.Dispatch<React.SetStateAction<SavedTrace[]>>;
  availableFunctions: string[];
  setAvailableFunctions: React.Dispatch<React.SetStateAction<string[]>>;
  dataLoading: boolean;
  fetchUserData: () => Promise<void>;
  resetMaterialLibrary: () => Promise<void>;
  saveCustomMaterialToSupabase: (material: MaterialPayload) => Promise<void>; // Usar MaterialPayload
  batchUpsertCustomMaterialsToSupabase: (materials: MaterialPayload[]) => Promise<void>; // Usar MaterialPayload
  deleteCustomMaterialFromSupabase: (materialId: string) => Promise<void>;
  saveTraceToSupabase: (trace: Partial<SavedTrace> & { id?: string }) => Promise<SavedTrace | null>; // Usar Partial<SavedTrace>
  deleteTraceFromSupabase: (traceId: string) => Promise<void>;
  isLoadingTrace: boolean;
  setIsLoadingTrace: React.Dispatch<React.SetStateAction<boolean>>;
  importMaterialsFromCsv: (csvString: string) => Promise<void>; // Adicionado
  exportMaterialsToCsv: () => void; // Adicionado

  // Propriedades calculadas
  basicMaterials: Material[];
  aggregates: Material[];
  additives: Material[];
  massaBaseTotal: number;
  resumoPropAreia: string;
  resumoPropGesso: string;
  resumoPropFilito: string;
  totalTraceCost: number;
  // Updated calculateTrace return type to match useCalculatorCalculations
  calculateTrace: (
    basicMaterials: Material[],
    aggregates: Material[],
    additives: Material[],
    formSize: number
  ) => {
    updatedBasicMaterials: Material[];
    updatedAggregates: Material[];
    updatedAdditives: Material[];
    massaBaseTotal: number;
    resumoPropAreia: string;
    resumoPropGesso: string;
    resumoPropFilito: string;
    totalTraceCost: number;
  };
}

const CalculatorContext = createContext<CalculatorContextType | undefined>(undefined);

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

  // Efeito para atualizar os materiais ativos quando allUserCustomMaterials muda
  useEffect(() => {
    if (!dataLoading && !isLoadingTrace) {
      const materialsMap = new Map<string, Material>(); // Use Material here
      allUserCustomMaterials.forEach(m => materialsMap.set(m.id, m));

      const updateActiveList = (prevList: Material[]) => {
        return prevList
          .map(activeMaterial => {
            const updatedMaterial = materialsMap.get(activeMaterial.id);
            if (updatedMaterial && !updatedMaterial.is_deleted) {
              // Ensure the returned object conforms to Material interface
              return { 
                ...updatedMaterial, 
                traceQuantity: activeMaterial.traceQuantity, 
                calculatedCost: activeMaterial.calculatedCost, 
                proportion: activeMaterial.proportion 
              } as Material; // Explicitly cast to Material
            }
            return null;
          })
          .filter((m): m is Material => m !== null);
      };

      setActiveBasicMaterials(prev => updateActiveList(prev));
      setActiveAggregates(prev => updateActiveList(prev));
      setActiveAdditives(prev => updateActiveList(prev));
    }
  }, [allUserCustomMaterials, dataLoading, isLoadingTrace]);


  const calculatorStateValue: CalculatorContextType = useMemo(() => ({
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
    <CalculatorContext.Provider value={calculatorStateValue}>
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