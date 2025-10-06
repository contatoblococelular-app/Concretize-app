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
    resumoPropFilito: number;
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
  setIsLoadingTrace: React.Dispatch<React.SetStateAction<boolean>>; // Adicionado
}

const CalculatorContext = createContext<CalculatorContextType | undefined>(undefined);

export const CalculatorProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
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
  } = useCalculatorData();

  const [projectName, setProjectName] = useState<string>("");
  const [projectDate, setProjectDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [formSize, setFormSize] = useState<number>(21);
  const [observations, setObservations] = useState<string>("");

  const [basicMaterials, setBasicMaterials] = useState<Material[]>([]);
  const [aggregates, setAggregates] = useState<Material[]>([]);
  const [additives, setAdditives] = useState<Material[]>([]);
  const [isLoadingTrace, setIsLoadingTrace] = useState<boolean>(false); // Novo estado

  useEffect(() => {
    // Este useEffect só deve ser executado se os dados não estiverem carregando E se não estivermos carregando um traço
    if (!dataLoading && !isLoadingTrace) { 
      const materialsMap = new Map<string, Material>();

      allDefaultMaterials.forEach(m => materialsMap.set(m.id, { ...m, calculatedCost: 0, proportion: '0.00%' }));

      allUserCustomMaterials.forEach(m => materialsMap.set(m.id, { ...m, calculatedCost: 0, proportion: '0.00%', isDefault: false }));

      const updateActiveList = (prevList: Material[]) => {
        console.log("[CalculatorContext] updateActiveList - Previous list (before processing):", prevList.map(m => ({ id: m.id, name: m.name, traceQuantity: m.traceQuantity, traceUnit: m.traceUnit })));
        const newList = prevList
          .map(activeMaterial => {
            const updatedMaterial = materialsMap.get(activeMaterial.id);
            if (updatedMaterial && !updatedMaterial.is_deleted) {
              console.log(`[CalculatorContext] updateActiveList - Processing ${activeMaterial.name}. Preserving traceQuantity: ${activeMaterial.traceQuantity}, traceUnit: ${activeMaterial.traceUnit}`);
              return { 
                ...updatedMaterial, 
                traceQuantity: activeMaterial.traceQuantity, 
                traceUnit: activeMaterial.traceUnit 
              };
            }
            console.log(`[CalculatorContext] updateActiveList - Removing or skipping material ${activeMaterial.name} (not found or deleted).`);
            return null;
          })
          .filter((m): m is Material => m !== null);
        console.log("[CalculatorContext] updateActiveList - New list (after processing):", newList.map(m => ({ id: m.id, name: m.name, traceQuantity: m.traceQuantity, traceUnit: m.traceUnit })));
        return newList;
      };

      setBasicMaterials(prev => updateActiveList(prev));
      setAggregates(prev => updateActiveList(prev));
      setAdditives(prev => updateActiveList(prev));
    }
  }, [allUserCustomMaterials, dataLoading, isLoadingTrace]); // Adicionado isLoadingTrace às dependências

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
    setIsLoadingTrace, // Adicionado ao contexto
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