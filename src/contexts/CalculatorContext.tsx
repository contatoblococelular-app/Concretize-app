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
    // Este efeito deve ser executado apenas quando os dados são carregados e NÃO estamos carregando ativamente um traço.
    // Quando isLoadingTrace é true, useLoadTrace é responsável por definir os materiais.
    if (!dataLoading && !isLoadingTrace) {
      console.log("[CalculatorContext] useEffect: Re-avaliando listas de materiais ativos.");

      const materialsMap = new Map<string, Material>();
      // Adiciona todos os materiais padrão ao mapa
      allDefaultMaterials.forEach(m => materialsMap.set(m.id, { ...m, calculatedCost: 0, proportion: '0.00%' }));
      // Sobrescreve com os materiais personalizados do usuário (apenas os não excluídos)
      allUserCustomMaterials
        .filter(m => !m.is_deleted)
        .forEach(m => materialsMap.set(m.id, { ...m, calculatedCost: 0, proportion: '0.00%', isDefault: false }));

      const synchronizeActiveList = (prevList: Material[]) => {
        const newList: Material[] = [];
        prevList.forEach(activeMaterial => {
          const latestLibraryDefinition = materialsMap.get(activeMaterial.id);
          if (latestLibraryDefinition) {
            // Se o material ativo ainda existe na biblioteca, atualiza suas propriedades
            // mas PRESERVA sua traceQuantity e traceUnit.
            newList.push({
              ...latestLibraryDefinition, // Pega a definição mais recente da biblioteca para todos os campos
              traceQuantity: activeMaterial.traceQuantity, // Preserva a quantidade atual do traço
              traceUnit: activeMaterial.traceUnit,       // Preserva a unidade atual do traço
              calculatedCost: 0, // Será recalculado por useCalculatorCalculations
              proportion: '0.00%', // Será recalculado por useCalculatorCalculations
            });
          }
          // Se latestLibraryDefinition for null/undefined, significa que o material foi excluído da biblioteca.
          // Neste caso, ele é implicitamente removido da lista ativa por não ser adicionado a newList.
        });
        return newList;
      };

      setBasicMaterials(prev => synchronizeActiveList(prev));
      setAggregates(prev => synchronizeActiveList(prev));
      setAdditives(prev => synchronizeActiveList(prev));
    }
  }, [allUserCustomMaterials, dataLoading, isLoadingTrace]); // Dependências: re-executa se materiais personalizados ou estados de carregamento mudarem.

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