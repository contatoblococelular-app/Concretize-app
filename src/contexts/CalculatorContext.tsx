import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from "react";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { Material, SavedTrace, CustomMaterial, MaterialPayload } from "@/types/materials";
import { useCalculatorData } from "@/hooks/useCalculatorData";
import { useCalculatorCalculations } from "@/hooks/useCalculatorCalculations";

// Define the type for the context value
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
}

const CalculatorContext = createContext<CalculatorContextType | undefined>(undefined);

export const CalculatorProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Use useCalculatorData hook for Supabase interactions and core data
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

  // Project Info State
  const [projectName, setProjectName] = useState<string>("");
  const [projectDate, setProjectDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [formSize, setFormSize] = useState<number>(21);
  const [observations, setObservations] = useState<string>("");

  // Material States (these will only hold ACTIVE materials)
  const [basicMaterials, setBasicMaterials] = useState<Material[]>([]);
  const [aggregates, setAggregates] = useState<Material[]>([]);
  const [additives, setAdditives] = useState<Material[]>([]);

  // Effect to update active materials when allUserCustomMaterials or defaults change
  useEffect(() => {
    if (!dataLoading) {
      const materialsMap = new Map<string, Material>();

      // Add default materials first
      allDefaultMaterials.forEach(m => materialsMap.set(m.id, { ...m, calculatedCost: 0, proportion: '0.00%' }));

      // Override with active custom materials (including soft-deleted ones for reference, but filter them out later)
      allUserCustomMaterials.forEach(m => materialsMap.set(m.id, { ...m, calculatedCost: 0, proportion: '0.00%', isDefault: false }));

      // Function to update an active list, preserving traceQuantity
      const updateActiveList = (prevList: Material[]) => {
        return prevList
          .map(activeMaterial => {
            const updatedMaterial = materialsMap.get(activeMaterial.id);
            if (updatedMaterial && !updatedMaterial.is_deleted) {
              // If the material still exists and is not deleted, update its properties
              // but preserve its current traceQuantity
              return { ...updatedMaterial, traceQuantity: activeMaterial.traceQuantity };
            }
            // If material was deleted or no longer exists in the library, remove it
            return null;
          })
          .filter((m): m is Material => m !== null);
      };

      setBasicMaterials(prev => updateActiveList(prev));
      setAggregates(prev => updateActiveList(prev));
      setAdditives(prev => updateActiveList(prev));
    }
  }, [allUserCustomMaterials, dataLoading]); // Removed basicMaterials, aggregates, additives from dependency array to prevent infinite loops


  const activeMaterialIds = useMemo(() => {
    const ids = new Set<string>();
    if (Array.isArray(basicMaterials)) basicMaterials.forEach(m => ids.add(m.id));
    if (Array.isArray(aggregates)) aggregates.forEach(m => ids.add(m.id));
    if (Array.isArray(additives)) additives.forEach(m => ids.add(m.id));
    return ids;
  }, [basicMaterials, aggregates, additives]);

  // Use useCalculatorCalculations hook for calculation logic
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
  }), [
    projectName, projectDate, formSize, observations, allUserCustomMaterials, savedTraces, availableFunctions, activeMaterialIds, dataLoading, userId,
    setProjectName, setProjectDate, setFormSize, setObservations, setBasicMaterials, setAggregates, setAdditives, setAllUserCustomMaterials, setSavedTraces, setAvailableFunctions,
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