import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from "react";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { Material, SavedTrace, CustomMaterial, MaterialPayload } from "@/types/materials";
import { useCalculatorData } from "@/hooks/useCalculatorData";
import { useCalculatorCalculations } from "@/hooks/useCalculatorCalculations";

interface CalculatorContextType {
  projectName: string;
  setProjectName: (name: string) => void;
  projectDate: string;
  setProjectDate: (date: string) => void;
  formSize: number;
  setFormSize: (size: number) => void;
  observations: string;
  setObservations: (obs: string) => void;
  basicMaterials: Material[];
  setBasicMaterials: React.Dispatch<React.SetStateAction<Material[]>>;
  aggregates: Material[];
  setAggregates: React.Dispatch<React.SetStateAction<Material[]>>;
  additives: Material[];
  setAdditives: React.Dispatch<React.SetStateAction<Material[]>>;
  allUserCustomMaterials: CustomMaterial[];
  setAllUserCustomMaterials: React.Dispatch<React.SetStateAction<CustomMaterial[]>>;
  savedTraces: SavedTrace[];
  setSavedTraces: React.Dispatch<React.SetStateAction<SavedTrace[]>>;
  massaBaseTotal: number;
  resumoPropAreia: string;
  resumoPropGesso: string;
  resumoPropFilito: string;
  totalTraceCost: number;
  availableFunctions: string[];
  setAvailableFunctions: React.Dispatch<React.SetStateAction<string[]>>;
  activeMaterialIds: Set<string>;
  calculateTrace: (
    currentBasicMaterials: Material[],
    currentAggregates: Material[],
    currentAdditives: Material[],
    currentFormSize: number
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
  dataLoading: boolean;
  userId: string | undefined;
  saveCustomMaterialToSupabase: (material: MaterialPayload) => Promise<void>;
  deleteCustomMaterialFromSupabase: (materialId: string) => Promise<void>;
  saveTraceToSupabase: (trace: Omit<SavedTrace, 'created_at'> & { id?: string }) => Promise<SavedTrace | null>;
  deleteTraceFromSupabase: (traceId: string) => Promise<void>;
  fetchUserData: () => Promise<void>;
  resetMaterialLibrary: () => Promise<void>;
  batchUpsertCustomMaterialsToSupabase: (materials: MaterialPayload[]) => Promise<void>;
  setIsLoadingTrace: React.Dispatch<React.SetStateAction<boolean>>;
}

const CalculatorContext = createContext<CalculatorContextType | undefined>(undefined);

export const CalculatorProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isLoadingTrace, setIsLoadingTrace] = useState<boolean>(false); // Definido aqui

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
  } = useCalculatorData({ isLoadingTrace, setIsLoadingTrace }); // Passado como prop

  const [projectName, setProjectName] = useState<string>("");
  const [projectDate, setProjectDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [formSize, setFormSize] = useState<number>(21);
  const [observations, setObservations] = useState<string>("");

  const [basicMaterials, setBasicMaterials] = useState<Material[]>([]);
  const [aggregates, setAggregates] = useState<Material[]>([]);
  const [additives, setAdditives] = useState<Material[]>([]);

  useEffect(() => {
    // Este efeito sincroniza os materiais ativos com as definições da biblioteca.
    // Ele NÃO deve ser executado enquanto um traço está sendo carregado ativamente,
    // pois loadTrace define os materiais diretamente.
    // Ele também não deve redefinir traceQuantity, traceUnit, calculatedCost, proportion.
    if (!dataLoading && !isLoadingTrace) { // Executa apenas se os dados estiverem carregados e não estiver carregando um traço
      console.log("[CalculatorContext] useEffect: Re-avaliando listas de materiais ativos.");

      const materialsMap = new Map<string, Material>();
      allDefaultMaterials.forEach(m => materialsMap.set(m.id, { ...m, calculatedCost: 0, proportion: '0.00%' }));
      allUserCustomMaterials
        .filter(m => !m.is_deleted)
        .forEach(m => materialsMap.set(m.id, { ...m, calculatedCost: 0, proportion: '0.00%', isDefault: false }));

      const synchronizeActiveList = (prevList: Material[]) => {
        const newList: Material[] = [];
        prevList.forEach(activeMaterial => {
          const latestLibraryDefinition = materialsMap.get(activeMaterial.id);
          if (latestLibraryDefinition) {
            newList.push({
              ...latestLibraryDefinition, // Pega nome, descrição, baseQuantity, fullPrice, tipo, funções, links, isDefault, is_deleted da biblioteca
              traceQuantity: activeMaterial.traceQuantity, // Preserva traceQuantity da lista ativa
              traceUnit: activeMaterial.traceUnit, // Preserva traceUnit da lista ativa
              calculatedCost: activeMaterial.calculatedCost, // Preserva calculatedCost da lista ativa
              proportion: activeMaterial.proportion, // Preserva proportion da lista ativa
            });
          }
        });
        return newList;
      };

      setBasicMaterials(prev => synchronizeActiveList(prev));
      setAggregates(prev => synchronizeActiveList(prev));
      setAdditives(prev => synchronizeActiveList(prev));
    }
  }, [allUserCustomMaterials, dataLoading, isLoadingTrace]); // Mantém isLoadingTrace aqui para evitar execução durante o carregamento do traço

  const activeMaterialIds = useMemo(() => {
    const ids = new Set<string>();
    if (Array.isArray(basicMaterials)) basicMaterials.forEach(m => ids.add(m.id));
    if (Array.isArray(aggregates)) aggregates.forEach(m => ids.add(m.id));
    if (Array.isArray(additives)) additives.forEach(m => ids.add(m.id));
    return ids;
  }, [basicMaterials, aggregates, additives]);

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
  } = useCalculatorCalculations({ basicMaterials, aggregates, additives, formSize });

  const contextValue = useMemo(() => ({
    projectName, setProjectName,
    projectDate, setProjectDate,
    formSize, setFormSize,
    observations, setObservations,
    basicMaterials: updatedBasicMaterials,
    setBasicMaterials,
    aggregates: updatedAggregates,
    setAggregates,
    additives: updatedAdditives,
    setAdditives,
    allUserCustomMaterials, setAllUserCustomMaterials,
    savedTraces, setSavedTraces,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
    availableFunctions, setAvailableFunctions,
    activeMaterialIds,
    calculateTrace,
    dataLoading,
    userId,
    saveCustomMaterialToSupabase,
    deleteCustomMaterialFromSupabase,
    saveTraceToSupabase,
    deleteTraceFromSupabase,
    fetchUserData,
    resetMaterialLibrary,
    batchUpsertCustomMaterialsToSupabase,
    setIsLoadingTrace,
  }), [
    projectName, projectDate, formSize, observations, allUserCustomMaterials, savedTraces, availableFunctions, activeMaterialIds, dataLoading, userId, isLoadingTrace,
    setProjectName, setProjectDate, setFormSize, setObservations, setBasicMaterials, setAggregates, setAdditives, setAllUserCustomMaterials, setSavedTraces, setAvailableFunctions, setIsLoadingTrace,
    updatedBasicMaterials, updatedAggregates, updatedAdditives, massaBaseTotal, resumoPropAreia, resumoPropGesso, resumoPropFilito, totalTraceCost, calculateTrace,
    saveCustomMaterialToSupabase, deleteCustomMaterialFromSupabase, saveTraceToSupabase, deleteTraceFromSupabase, fetchUserData, resetMaterialLibrary, batchUpsertCustomMaterialsToSupabase
  ]);

  return (
    <CalculatorContext.Provider value={contextValue}>
      {children}
    </CalculatorContext.Provider>
  );
};

export const useCalculatorState = () => {
  const context = useContext(CalculatorContext);
  if (context === undefined) {
    throw new Error("useCalculatorState must be used within a CalculatorProvider");
  }
  return context;
};