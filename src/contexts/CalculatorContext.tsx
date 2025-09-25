import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from "react";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { Material, SavedTrace, CustomMaterial } from "@/types/materials";
import { functionIconMap } from "@/utils/functionIcons";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

// Define the type for the context value
interface CalculatorContextType {
  projectName: string;
  setProjectName: (name: string) => void;
  projectDate: string;
  setProjectDate: (date: string) => void;
  formSize: number;
  setFormSize: (size: number) => void;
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
  saveCustomMaterialToSupabase: (material: CustomMaterial) => Promise<void>;
  deleteCustomMaterialFromSupabase: (materialId: string) => Promise<void>;
  saveTraceToSupabase: (trace: Omit<SavedTrace, 'created_at'> & { id?: string }) => Promise<SavedTrace | null>;
  deleteTraceFromSupabase: (traceId: string) => Promise<void>;
  fetchUserData: () => Promise<void>;
  resetMaterialLibrary: () => Promise<void>; // New function
}

const CalculatorContext = createContext<CalculatorContextType | undefined>(undefined);

// Helper function to get initial materials from the default list
const getInitialMaterials = (type: Material['type'], customMaterials: CustomMaterial[] = []) => {
  const customMaterialMap = new Map(customMaterials.map(m => [m.id, m]));
  const deletedIds = new Set(customMaterials.filter(m => m.is_deleted).map(m => m.id));

  let materials = allDefaultMaterials
    .filter(m => m.type === type && !deletedIds.has(m.id)) // Exclude deleted defaults
    .map(defaultMaterial => {
      // If user has a custom version, use it, otherwise use default
      return customMaterialMap.has(defaultMaterial.id) && !customMaterialMap.get(defaultMaterial.id)!.is_deleted
        ? { ...customMaterialMap.get(defaultMaterial.id)!, isDefault: false }
        : defaultMaterial;
    });

  // Add custom materials that are not overrides of defaults
  const newCustomMaterials = customMaterials.filter(m => !m.is_deleted && !allDefaultMaterials.some(dm => dm.id === m.id));
  
  // Filter out Filito from the initial active list for basic materials
  if (type === 'materiaisBasicos') {
    materials = materials.filter(m => m.id !== 'filito');
  }

  return [...materials, ...newCustomMaterials].map(m => ({ ...m, calculatedCost: 0 }));
};

export const CalculatorProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;

  // Project Info State
  const [projectName, setProjectName] = useState<string>("");
  const [projectDate, setProjectDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [formSize, setFormSize] = useState<number>(21);

  // Material States (these will only hold ACTIVE materials)
  const [basicMaterials, setBasicMaterials] = useState<Material[]>([]);
  const [aggregates, setAggregates] = useState<Material[]>([]);
  const [additives, setAdditives] = useState<Material[]>([]);

  // All Custom Materials (including soft-deleted ones)
  const [allUserCustomMaterials, setAllUserCustomMaterials] = useState<CustomMaterial[]>([]);

  // Saved Traces State
  const [savedTraces, setSavedTraces] = useState<SavedTrace[]>([]);

  // State for available functions (for modals)
  const [availableFunctions, setAvailableFunctions] = useState<string[]>(Object.keys(functionIconMap));

  // Loading state for data from Supabase
  const [dataLoading, setDataLoading] = useState<boolean>(true);

  const activeMaterialIds = useMemo(() => {
    const ids = new Set<string>();
    if (Array.isArray(basicMaterials)) basicMaterials.forEach(m => ids.add(m.id));
    if (Array.isArray(aggregates)) aggregates.forEach(m => ids.add(m.id));
    if (Array.isArray(additives)) additives.forEach(m => ids.add(m.id));
    return ids;
  }, [basicMaterials, aggregates, additives]);

  const fetchUserData = useCallback(async () => {
    setDataLoading(true);
    let userCustomMaterials: CustomMaterial[] = [];
    let userSavedTraces: SavedTrace[] = [];

    if (userId) {
      try {
        const { data: customMaterialsData, error: customMaterialsError } = await supabase
          .from('custom_materials')
          .select('*')
          .eq('user_id', userId);
        if (customMaterialsError) throw customMaterialsError;
        userCustomMaterials = customMaterialsData || [];
        setAllUserCustomMaterials(userCustomMaterials);

        const { data: tracesData, error: tracesError } = await supabase
          .from('traces')
          .select('*')
          .eq('user_id', userId);
        if (tracesError) throw tracesError;
        userSavedTraces = tracesData || [];
        toast.success("Dados da calculadora carregados com sucesso!");
      } catch (error: any) {
        console.error("Erro ao carregar dados do usuário:", error.message);
        toast.error("Erro ao carregar dados da calculadora.");
      }
    } else {
      setAllUserCustomMaterials([]);
    }

    setBasicMaterials(getInitialMaterials('materiaisBasicos', userCustomMaterials));
    setAggregates(getInitialMaterials('agregados', userCustomMaterials));
    setAdditives(getInitialMaterials('aditivos', userCustomMaterials));
    setSavedTraces(userSavedTraces);
    setProjectName("");
    setProjectDate(new Date().toISOString().split("T")[0]);
    setFormSize(21);
    setAvailableFunctions(Object.keys(functionIconMap));
    setDataLoading(false);
  }, [userId]);

  useEffect(() => {
    if (!authLoading) {
      fetchUserData();
    }
  }, [authLoading, fetchUserData]);

  const resetMaterialLibrary = useCallback(async () => {
    if (!userId) {
      toast.error("Você precisa estar logado para resetar a biblioteca.");
      return;
    }
    const { error } = await supabase.from('custom_materials').delete().eq('user_id', userId);
    if (error) {
      toast.error("Erro ao resetar a biblioteca de materiais.");
      console.error("Reset error:", error.message);
    } else {
      toast.success("Biblioteca de materiais resetada para os padrões.");
      await fetchUserData(); // Refetch all data to restore defaults
    }
  }, [userId, fetchUserData]);

  const saveCustomMaterialToSupabase = useCallback(async (material: CustomMaterial) => {
    if (!userId) return;
    const { error } = await supabase.from('custom_materials').upsert({ ...material, user_id: userId }, { onConflict: 'id, user_id' });
    if (error) toast.error("Erro ao salvar material personalizado.");
  }, [userId]);

  const deleteCustomMaterialFromSupabase = useCallback(async (materialId: string) => {
    if (!userId) return;
    const { error } = await supabase.from('custom_materials').delete().eq('id', materialId).eq('user_id', userId);
    if (error) toast.error("Erro ao deletar material personalizado permanentemente.");
  }, [userId]);

  const saveTraceToSupabase = useCallback(async (trace: Omit<SavedTrace, 'created_at'> & { id?: string }) => {
    if (!userId) {
      toast.error("Você precisa estar logado para salvar um traço.");
      return null;
    }
    const { data, error } = await supabase.from('traces').upsert({ ...trace, user_id: userId }).select();
    if (error) {
      toast.error("Erro ao salvar traço.");
      return null;
    }
    toast.success(`Traço "${trace.project_name}" salvo com sucesso!`);
    return data ? data[0] : null;
  }, [userId]);

  const deleteTraceFromSupabase = useCallback(async (traceId: string) => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir traços.");
      return;
    }
    const { error } = await supabase.from('traces').delete().eq('id', traceId).eq('user_id', userId);
    if (error) toast.error("Erro ao deletar traço.");
    else toast.success("Traço salvo excluído com sucesso!");
  }, [userId]);

  const calculateTracePure = useCallback((
    currentBasicMaterials: Material[],
    currentAggregates: Material[],
    currentAdditives: Material[],
    currentFormSize: number
  ) => {
    const formSizeVal = currentFormSize;
    const cimentoVal = currentBasicMaterials.find(item => item.id === 'cimento')?.traceQuantity || 0;
    let currentMassaBase = currentBasicMaterials.reduce((sum, item) => sum + item.traceQuantity, 0);
    let currentTotalCost = 0;

    const calculateProperties = (materials: Material[], isAdditiveOrAggregate: boolean) => {
      return materials.map(item => {
        let propText = '0.00%';
        if (isAdditiveOrAggregate) {
          if (item.traceUnit === 'L') propText = formSizeVal !== 0 ? `${(item.traceQuantity / formSizeVal * 100).toFixed(2)}%` : '0.00%';
          else if (item.traceUnit === 'g') propText = cimentoVal !== 0 ? `${(item.traceQuantity / cimentoVal).toFixed(2)} g/kg` : '0.00 g/kg';
          else if (item.traceUnit === 'ml') propText = cimentoVal !== 0 ? `${(item.traceQuantity / cimentoVal).toFixed(2)} ml/kg` : '0.00 ml/kg';
          else propText = currentMassaBase !== 0 ? `${(item.traceQuantity / currentMassaBase * 100).toFixed(2)}%` : '0.00%';
        } else {
          propText = currentMassaBase !== 0 ? `${(item.traceQuantity / currentMassaBase * 100).toFixed(2)}%` : '0.00%';
        }
        const cost = item.baseQuantity > 0 ? (item.traceQuantity / item.baseQuantity) * item.fullPrice : 0;
        currentTotalCost += cost;
        return { ...item, proportion: propText, calculatedCost: cost };
      });
    };

    const updatedBasicMaterials = calculateProperties(currentBasicMaterials, false);
    const updatedAggregates = calculateProperties(currentAggregates, true);
    const updatedAdditives = calculateProperties(currentAdditives, true);

    const cimentoForRatio = updatedBasicMaterials.find(item => item.id === 'cimento')?.traceQuantity || 0;
    const areiaForRatio = updatedBasicMaterials.find(item => item.id === 'areia')?.traceQuantity || 0;
    const gessoForRatio = updatedBasicMaterials.find(item => item.id === 'gesso')?.traceQuantity || 0;
    const filitoForRatio = updatedBasicMaterials.find(item => item.id === 'filito')?.traceQuantity || 0;

    return {
      updatedBasicMaterials,
      updatedAggregates,
      updatedAdditives,
      massaBaseTotal: currentMassaBase,
      resumoPropAreia: cimentoForRatio !== 0 ? (areiaForRatio / cimentoForRatio).toFixed(2) : '0.00',
      resumoPropGesso: cimentoForRatio !== 0 ? (gessoForRatio / cimentoForRatio).toFixed(2) : '0.00',
      resumoPropFilito: cimentoForRatio !== 0 ? (filitoForRatio / cimentoForRatio).toFixed(2) : '0.00',
      totalTraceCost: currentTotalCost,
    };
  }, []);

  const calculationResults = useMemo(() => {
    return calculateTracePure(basicMaterials, aggregates, additives, formSize);
  }, [basicMaterials, aggregates, additives, formSize, calculateTracePure]);

  const contextValue = useMemo(() => ({
    projectName, setProjectName,
    projectDate, setProjectDate,
    formSize, setFormSize,
    basicMaterials: calculationResults.updatedBasicMaterials,
    setBasicMaterials,
    aggregates: calculationResults.updatedAggregates,
    setAggregates,
    additives: calculationResults.updatedAdditives,
    setAdditives,
    allUserCustomMaterials, setAllUserCustomMaterials,
    savedTraces, setSavedTraces,
    massaBaseTotal: calculationResults.massaBaseTotal,
    resumoPropAreia: calculationResults.resumoPropAreia,
    resumoPropGesso: calculationResults.resumoPropGesso,
    resumoPropFilito: calculationResults.resumoPropFilito,
    totalTraceCost: calculationResults.totalTraceCost,
    availableFunctions, setAvailableFunctions,
    activeMaterialIds,
    calculateTrace: calculateTracePure,
    dataLoading,
    userId,
    saveCustomMaterialToSupabase,
    deleteCustomMaterialFromSupabase,
    saveTraceToSupabase,
    deleteTraceFromSupabase,
    fetchUserData,
    resetMaterialLibrary,
  }), [
    projectName, projectDate, formSize, allUserCustomMaterials, savedTraces, availableFunctions, activeMaterialIds, dataLoading, userId,
    setProjectName, setProjectDate, setFormSize, setBasicMaterials, setAggregates, setAdditives, setAllUserCustomMaterials, setSavedTraces, setAvailableFunctions,
    calculationResults,
    calculateTracePure, saveCustomMaterialToSupabase, deleteCustomMaterialFromSupabase, saveTraceToSupabase, deleteTraceFromSupabase, fetchUserData, resetMaterialLibrary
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