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
  projectId: string | null; // Adicionado para rastrear o ID do projeto ativo
  setProjectId: React.Dispatch<React.SetStateAction<string | null>>; // Setter para o ID do projeto
  projectName: string;
  setProjectName: React.Dispatch<React.SetStateAction<string>>;
  projectDate: string;
  setProjectDate: React.Dispatch<React.SetStateAction<string>>;
  formSize: number;
  setFormSize: React.Dispatch<React.SetStateAction<number>>;
  observations: string;
  setObservations: React.Dispatch<React.SetStateAction<string>>;

  // Dados do usuário e materiais (agora sem savedTraces diretamente aqui)
  userId: string | null;
  allUserCustomMaterials: CustomMaterial[];
  setAllUserCustomMaterials: React.Dispatch<React.SetStateAction<CustomMaterial[]>>;
  availableFunctions: string[];
  setAvailableFunctions: React.Dispatch<React.SetStateAction<string[]>>;
  dataLoading: boolean;
  fetchUserData: () => Promise<void>;
  resetMaterialLibrary: () => Promise<void>;
  saveCustomMaterialToSupabase: (material: any) => Promise<void>;
  batchUpsertCustomMaterialsToSupabase: (materials: any[]) => Promise<void>;
  deleteCustomMaterialFromSupabase: (materialId: string) => Promise<void>;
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
  const [projectId, setProjectId] = useState<string | null>(null);

  // Estados para os materiais ativos na calculadora
  const [activeBasicMaterials, setActiveBasicMaterials] = useState<Material[]>([]);
  const [activeAggregates, setActiveAggregates] = useState<Material[]>([]);
  const [activeAdditives, setActiveAdditives] = useState<Material[]>([]);
  const [isLoadingTrace, setIsLoadingTrace] = useState<boolean>(false); // Mantido, mas seu uso pode ser ajustado

  // Hook para gerenciar dados do Supabase (agora sem savedTraces diretamente aqui)
  const {
    userId,
    allUserCustomMaterials,
    setAllUserCustomMaterials,
    availableFunctions,
    setAvailableFunctions,
    dataLoading,
    fetchUserData,
    resetMaterialLibrary,
    saveCustomMaterialToSupabase,
    batchUpsertCustomMaterialsToSupabase,
    deleteCustomMaterialFromSupabase,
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
    projectId,
    setProjectId,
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
    // setIsLoadingTrace, // Não expor setter diretamente, pois o ProjectTabs gerencia o carregamento

    // Dados do usuário e materiais
    userId,
    allUserCustomMaterials,
    setAllUserCustomMaterials,
    availableFunctions,
    setAvailableFunctions,
    dataLoading,
    fetchUserData,
    resetMaterialLibrary,
    saveCustomMaterialToSupabase,
    batchUpsertCustomMaterialsToSupabase,
    deleteCustomMaterialFromSupabase,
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
    projectId, setProjectId,
    projectName, setProjectName,
    projectDate, setProjectDate,
    formSize, setFormSize,
    observations, setObservations,
    activeBasicMaterials, setActiveBasicMaterials,
    activeAggregates, setActiveAggregates,
    activeAdditives, setActiveAdditives,
    isLoadingTrace,
    userId,
    allUserCustomMaterials, setAllUserCustomMaterials,
    availableFunctions, setAvailableFunctions,
    dataLoading,
    fetchUserData,
    resetMaterialLibrary,
    saveCustomMaterialToSupabase,
    batchUpsertCustomMaterialsToSupabase,
    deleteCustomMaterialFromSupabase,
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