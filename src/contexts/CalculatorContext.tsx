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
  saveTraceToSupabase: (trace: Omit<SavedTrace, 'id' | 'created_at'>) => Promise<SavedTrace | null>;
  deleteTraceFromSupabase: (traceId: string) => Promise<void>;
  fetchUserData: () => Promise<void>; // Expose fetchUserData to allow manual refresh
}

const CalculatorContext = createContext<CalculatorContextType | undefined>(undefined);

// Helper function to get initial materials from the default list
const getInitialMaterials = (type: Material['type']) =>
  allDefaultMaterials.filter(m => m.type === type).map(m => ({ ...m, calculatedCost: 0 }));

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

  // Calculated Totals
  const [massaBaseTotal, setMassaBaseTotal] = useState<number>(0);
  const [resumoPropAreia, setResumoPropAreia] = useState<string>("0.00");
  const [resumoPropGesso, setResumoPropGesso] = useState<string>("0.00");
  const [resumoPropFilito, setResumoPropFilito] = useState<string>("0.00");
  const [totalTraceCost, setTotalTraceCost] = useState<number>(0);

  // State for available functions (for modals)
  const [availableFunctions, setAvailableFunctions] = useState<string[]>(Object.keys(functionIconMap));

  // Loading state for data from Supabase
  const [dataLoading, setDataLoading] = useState<boolean>(true);

  // Active material IDs for the MaterialWall to know which are already added
  const activeMaterialIds = useMemo(() => {
    const ids = new Set<string>();
    if (Array.isArray(basicMaterials)) {
      basicMaterials.forEach(m => ids.add(m.id));
    }
    if (Array.isArray(aggregates)) {
      aggregates.forEach(m => ids.add(m.id));
    }
    if (Array.isArray(additives)) {
      additives.forEach(m => ids.add(m.id));
    }
    console.log("[CalculatorContext] 🆔 activeMaterialIds re-evaluated:", Array.from(ids));
    return ids;
  }, [basicMaterials, aggregates, additives]);

  // --- Supabase Data Fetching ---
  const fetchUserData = useCallback(async () => {
    setDataLoading(true);

    // Always start with default materials
    const defaultBasic = getInitialMaterials('materiaisBasicos');
    const defaultAggregates = getInitialMaterials('agregados');
    const defaultAdditives = getInitialMaterials('aditivos');

    let activeCustomMaterials: CustomMaterial[] = [];
    let userSavedTraces: SavedTrace[] = [];

    if (userId) {
      try {
        // Fetch custom materials (including soft-deleted ones)
        const { data: customMaterialsData, error: customMaterialsError } = await supabase
          .from('custom_materials')
          .select('*')
          .eq('user_id', userId);

        if (customMaterialsError) {
          console.error("Erro ao carregar materiais personalizados:", customMaterialsError.message);
          throw customMaterialsError;
        }
        console.log("[CalculatorContext] 📥 Fetched custom materials from Supabase:", customMaterialsData);
        setAllUserCustomMaterials(customMaterialsData || []);
        activeCustomMaterials = (customMaterialsData || []).filter(m => !m.is_deleted);

        // Fetch saved traces
        const { data: tracesData, error: tracesError } = await supabase
          .from('traces')
          .select('*')
          .eq('user_id', userId);

        if (tracesError) {
          console.error("Erro ao carregar traços salvos:", tracesError.message);
          throw tracesError;
        }
        console.log("[CalculatorContext] 📥 Fetched saved traces from Supabase:", tracesData);
        userSavedTraces = tracesData || [];

        toast.success("Dados da calculadora carregados com sucesso!");

      } catch (error: any) {
        console.error("Erro ao carregar dados do usuário:", error.message);
        toast.error("Erro ao carregar dados da calculadora.");
      }
    } else {
      // If no user, ensure custom materials and traces are empty
      setAllUserCustomMaterials([]);
      setSavedTraces([]);
      console.log("[CalculatorContext] 🚫 No user ID, using only default materials.");
    }

    // Combine default and active custom materials for the active lists
    setBasicMaterials([
      ...defaultBasic,
      ...activeCustomMaterials.filter(m => m.type === 'materiaisBasicos')
    ]);
    setAggregates([
      ...defaultAggregates,
      ...activeCustomMaterials.filter(m => m.type === 'agregados')
    ]);
    setAdditives([
      ...defaultAdditives,
      ...activeCustomMaterials.filter(m => m.type === 'aditivos')
    ]);

    setSavedTraces(userSavedTraces); // Set saved traces (empty if not logged in)

    // Reset project info to default on load
    setProjectName("");
    setProjectDate(new Date().toISOString().split("T")[0]);
    setFormSize(21);
    setAvailableFunctions(Object.keys(functionIconMap)); // Always set available functions

    setDataLoading(false);
  }, [userId]);

  useEffect(() => {
    if (!authLoading) {
      fetchUserData();
    }
  }, [authLoading, fetchUserData]);

  // Log allUserCustomMaterials whenever it changes
  useEffect(() => {
    console.log("[CalculatorContext] 🔄 allUserCustomMaterials updated:", allUserCustomMaterials);
  }, [allUserCustomMaterials]);


  // --- Supabase Data Saving (for custom materials and traces) ---

  // Save custom materials to Supabase
  const saveCustomMaterialToSupabase = useCallback(async (material: CustomMaterial) => {
    if (!userId) return;
    console.log("[CalculatorContext] ⬆️ Saving custom material to Supabase:", material);
    const { error } = await supabase
      .from('custom_materials')
      .upsert({ ...material, user_id: userId }, { onConflict: 'id' });
    if (error) {
      console.error("Erro ao salvar material personalizado:", error.message);
      toast.error("Erro ao salvar material personalizado.");
    } else {
      console.log("[CalculatorContext] ✅ Custom material saved successfully.");
    }
  }, [userId]);

  // Delete custom material from Supabase
  const deleteCustomMaterialFromSupabase = useCallback(async (materialId: string) => {
    if (!userId) return;
    console.log("[CalculatorContext] 🗑️ Deleting custom material from Supabase (permanently):", materialId);
    const { error } = await supabase
      .from('custom_materials')
      .delete()
      .eq('id', materialId)
      .eq('user_id', userId);
    if (error) {
      console.error("Erro ao deletar material personalizado permanentemente:", error.message);
      toast.error("Erro ao deletar material personalizado permanentemente.");
    } else {
      console.log("[CalculatorContext] ✅ Custom material permanently deleted successfully.");
    }
  }, [userId]);

  // Save trace to Supabase
  const saveTraceToSupabase = useCallback(async (trace: Omit<SavedTrace, 'id' | 'created_at'>) => { // Omit id and created_at
    if (!userId) {
      toast.error("Você precisa estar logado para salvar um traço.");
      return null;
    }
    console.log("[CalculatorContext] ⬆️ Saving trace to Supabase:", trace);
    const { data, error } = await supabase
      .from('traces')
      .insert({ ...trace, user_id: userId })
      .select(); // Select the newly inserted row to get the generated ID

    if (error) {
      console.error("Erro ao salvar traço:", error.message);
      toast.error("Erro ao salvar traço.");
      return null;
    } else {
      toast.success(`Traço "${trace.project_name}" salvo com sucesso!`);
      console.log("[CalculatorContext] ✅ Trace saved successfully:", data ? data[0] : null);
      return data ? data[0] : null; // Return the inserted trace with its new ID
    }
  }, [userId]);

  // Delete trace from Supabase
  const deleteTraceFromSupabase = useCallback(async (traceId: string) => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir traços.");
      return;
    }
    console.log("[CalculatorContext] 🗑️ Deleting trace from Supabase:", traceId);
    const { error } = await supabase
      .from('traces')
      .delete()
      .eq('id', traceId)
      .eq('user_id', userId);
    if (error) {
      console.error("Erro ao deletar traço:", error.message);
      toast.error("Erro ao deletar traço.");
    } else {
      toast.success("Traço salvo excluído com sucesso!");
      console.log("[CalculatorContext] ✅ Trace deleted successfully.");
    }
  }, [userId]);

  // Refactored pure calculation function
  const calculateTracePure = useCallback((
    currentBasicMaterials: Material[],
    currentAggregates: Material[],
    currentAdditives: Material[],
    currentFormSize: number
  ) => {
    const formSizeVal = currentFormSize;
    const cimentoVal = currentBasicMaterials.find(item => item.id === 'cimento')?.traceQuantity || 0;

    let currentMassaBase = 0;
    for (const item of currentBasicMaterials) {
      currentMassaBase += item.traceQuantity;
    }

    let currentTotalCost = 0;

    const updatedBasicMaterials = currentBasicMaterials.map(item => {
      const propPercent = currentMassaBase !== 0 ? (item.traceQuantity / currentMassaBase * 100).toFixed(2) + '%' : '0.00%';
      const cost = item.baseQuantity > 0 ? (item.traceQuantity / item.baseQuantity) * item.fullPrice : 0;
      currentTotalCost += cost;
      return { ...item, proportion: propPercent, calculatedCost: cost };
    });

    const updatedAggregates = currentAggregates.map(item => {
      let propText = '';
      if (item.traceUnit === 'L') {
        propText = formSizeVal !== 0 ? (item.traceQuantity / formSizeVal * 100).toFixed(2) + '%' : '0.00%';
      } else if (item.traceUnit === 'g') {
        propText = cimentoVal !== 0 ? (item.traceQuantity / cimentoVal).toFixed(2) + ' g/kg' : '0.00 g/kg';
      } else if (item.traceUnit === 'ml') {
        propText = cimentoVal !== 0 ? (item.traceQuantity / cimentoVal).toFixed(2) + ' ml/kg' : '0.00 ml/kg';
      } else {
        propText = currentMassaBase !== 0 ? (item.traceQuantity / currentMassaBase * 100).toFixed(2) + '%' : '0.00%';
      }
      const cost = item.baseQuantity > 0 ? (item.traceQuantity / item.baseQuantity) * item.fullPrice : 0;
      currentTotalCost += cost;
      return { ...item, proportion: propText, calculatedCost: cost };
    });

    const updatedAdditives = currentAdditives.map(item => {
      let propText = '';
      if (item.traceUnit === 'g') {
        propText = cimentoVal !== 0 ? (item.traceQuantity / cimentoVal).toFixed(2) + ' g/kg' : '0.00 g/kg';
      } else if (item.traceUnit === 'ml') {
        propText = cimentoVal !== 0 ? (item.traceQuantity / cimentoVal).toFixed(2) + ' ml/kg' : '0.00 ml/kg';
      } else if (item.traceUnit === 'L') {
        propText = currentMassaBase !== 0 ? (item.traceQuantity / currentMassaBase).toFixed(2) + ' L/kg' : '0.00 L/kg';
      } else {
        propText = currentMassaBase !== 0 ? (item.traceQuantity / currentMassaBase * 100).toFixed(2) + '%' : '0.00%';
      }
      const cost = item.baseQuantity > 0 ? (item.traceQuantity / item.baseQuantity) * item.fullPrice : 0;
      currentTotalCost += cost;
      return { ...item, proportion: propText, calculatedCost: cost };
    });

    const cimentoForRatio = currentBasicMaterials.find(item => item.id === 'cimento')?.traceQuantity || 0;
    const areiaForRatio = currentBasicMaterials.find(item => item.id === 'areia')?.traceQuantity || 0;
    const gessoForRatio = currentBasicMaterials.find(item => item.id === 'gesso')?.traceQuantity || 0;
    const filitoForRatio = currentBasicMaterials.find(item => item.id === 'filito')?.traceQuantity || 0;

    const resumoPropAreiaVal = cimentoForRatio !== 0 ? (areiaForRatio / cimentoForRatio).toFixed(2) : '0.00';
    const resumoPropGessoVal = cimentoForRatio !== 0 ? (gessoForRatio / cimentoForRatio).toFixed(2) : '0.00';
    const resumoPropFilitoVal = cimentoForRatio !== 0 ? (filitoForRatio / cimentoForRatio).toFixed(2) : '0.00';

    return {
      updatedBasicMaterials,
      updatedAggregates,
      updatedAdditives,
      massaBaseTotal: currentMassaBase,
      resumoPropAreia: resumoPropAreiaVal,
      resumoPropGesso: resumoPropGessoVal,
      resumoPropFilito: resumoPropFilitoVal,
      totalTraceCost: currentTotalCost,
    };
  }, []); // No dependencies for this pure function, as all inputs are arguments

  // Effect to run the calculation and update state
  useEffect(() => {
    const {
      updatedBasicMaterials,
      updatedAggregates,
      updatedAdditives,
      massaBaseTotal: newMassaBaseTotal,
      resumoPropAreia: newResumoPropAreia,
      resumoPropGesso: newResumoPropGesso,
      resumoPropFilito: newResumoPropFilito,
      totalTraceCost: newTotalTraceCost,
    } = calculateTracePure(basicMaterials, aggregates, additives, formSize);

    setBasicMaterials(updatedBasicMaterials);
    setAggregates(updatedAggregates);
    setAdditives(updatedAdditives);
    setMassaBaseTotal(newMassaBaseTotal);
    setResumoPropAreia(newResumoPropAreia);
    setResumoPropGesso(newResumoPropGesso);
    setResumoPropFilito(newResumoPropFilito);
    setTotalTraceCost(newTotalTraceCost);
  }, [
    basicMaterials,
    aggregates,
    additives,
    formSize,
    calculateTracePure, // This is stable because it has no dependencies
    setBasicMaterials,
    setAggregates,
    setAdditives,
    setMassaBaseTotal,
    setResumoPropAreia,
    setResumoPropGesso,
    setResumoPropFilito,
    setTotalTraceCost,
  ]);

  const contextValue = useMemo(() => ({
    projectName, setProjectName,
    projectDate, setProjectDate,
    formSize, setFormSize,
    basicMaterials, setBasicMaterials,
    aggregates, setAggregates,
    additives, setAdditives,
    allUserCustomMaterials, setAllUserCustomMaterials,
    savedTraces, setSavedTraces,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
    availableFunctions, setAvailableFunctions,
    activeMaterialIds,
    calculateTrace: calculateTracePure,
    dataLoading,
    userId,
    saveCustomMaterialToSupabase,
    deleteCustomMaterialFromSupabase,
    saveTraceToSupabase,
    deleteTraceFromSupabase,
    fetchUserData, // Expose fetchUserData
  }), [
    projectName, setProjectName,
    projectDate, setProjectDate,
    formSize, setFormSize,
    basicMaterials, setBasicMaterials,
    aggregates, setAggregates,
    additives, setAdditives,
    allUserCustomMaterials, setAllUserCustomMaterials,
    savedTraces, setSavedTraces,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
    availableFunctions, setAvailableFunctions,
    activeMaterialIds,
    calculateTracePure,
    dataLoading,
    userId,
    saveCustomMaterialToSupabase,
    deleteCustomMaterialFromSupabase,
    saveTraceToSupabase,
    deleteTraceFromSupabase,
    fetchUserData,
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