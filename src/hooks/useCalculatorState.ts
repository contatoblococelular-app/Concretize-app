import { useState, useEffect, useCallback, useMemo } from "react";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { Material, SavedTrace, CustomMaterial } from "@/types/materials";
import { functionIconMap } from "@/utils/functionIcons";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

// Helper function to get initial materials from the default list
const getInitialMaterials = (type: Material['type']) =>
  allDefaultMaterials.filter(m => m.type === type).map(m => ({ ...m, calculatedCost: 0 }));

export const useCalculatorState = () => {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;

  // Project Info State
  const [projectName, setProjectName] = useState<string>("");
  const [projectDate, setProjectDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [formSize, setFormSize] = useState<number>(21);

  // Material States
  const [basicMaterials, setBasicMaterials] = useState<Material[]>(getInitialMaterials('materiaisBasicos'));
  const [aggregates, setAggregates] = useState<Material[]>(getInitialMaterials('agregados'));
  const [additives, setAdditives] = useState<Material[]>(getInitialMaterials('aditivos'));

  // Custom Materials (active and deleted)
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

  // Derived state for deleted custom materials
  const deletedCustomMaterials = useMemo(() => {
    const filtered = allUserCustomMaterials.filter(m => m.is_deleted);
    console.log("[useCalculatorState] 🔍 deletedCustomMaterials re-evaluated:", filtered);
    return filtered;
  }, [allUserCustomMaterials]);

  // Active material IDs for the MaterialWall to know which are already added
  const activeMaterialIds = useMemo(() => {
    const ids = new Set<string>();
    // Add defensive checks here too, just in case
    if (Array.isArray(basicMaterials)) {
      basicMaterials.forEach(m => ids.add(m.id));
    }
    if (Array.isArray(aggregates)) {
      aggregates.forEach(m => ids.add(m.id));
    }
    if (Array.isArray(additives)) {
      additives.forEach(m => ids.add(m.id));
    }
    console.log("[useCalculatorState] 🆔 activeMaterialIds re-evaluated:", Array.from(ids));
    return ids;
  }, [basicMaterials, aggregates, additives]);

  // --- Supabase Data Fetching ---
  const fetchUserData = useCallback(async () => {
    if (!userId) {
      setDataLoading(false);
      // Reset to default if no user is logged in
      setProjectName("");
      setProjectDate(new Date().toISOString().split("T")[0]);
      setFormSize(21);
      setBasicMaterials(getInitialMaterials('materiaisBasicos'));
      setAggregates(getInitialMaterials('agregados'));
      setAdditives(getInitialMaterials('aditivos'));
      setAllUserCustomMaterials([]);
      setSavedTraces([]);
      setAvailableFunctions(Object.keys(functionIconMap));
      console.log("[useCalculatorState] 🚫 No user ID, resetting to default states.");
      return;
    }

    setDataLoading(true);
    try {
      // Fetch custom materials
      const { data: customMaterialsData, error: customMaterialsError } = await supabase
        .from('custom_materials')
        .select('*')
        .eq('user_id', userId);

      if (customMaterialsError) throw customMaterialsError;
      console.log("[useCalculatorState] 📥 Fetched custom materials from Supabase:", customMaterialsData);
      // Adicionado log para verificar o status is_deleted
      customMaterialsData?.forEach(m => console.log(`  - Material: ${m.name}, ID: ${m.id}, is_deleted: ${m.is_deleted}`));
      setAllUserCustomMaterials(customMaterialsData || []);

      // Fetch saved traces
      const { data: tracesData, error: tracesError } = await supabase
        .from('traces')
        .select('*')
        .eq('user_id', userId);

      if (tracesError) throw tracesError;
      setSavedTraces(tracesData || []);

      // For project info, we'll keep it local to the session for now,
      // or you could fetch the last saved project if desired.
      // For simplicity, we'll reset it to default on login.
      setProjectName("");
      setProjectDate(new Date().toISOString().split("T")[0]);
      setFormSize(21);
      setBasicMaterials(getInitialMaterials('materiaisBasicos'));
      setAggregates(getInitialMaterials('agregados'));
      setAdditives(getInitialMaterials('aditivos'));

      toast.success("Dados da calculadora carregados com sucesso!");

    } catch (error: any) {
      console.error("Erro ao carregar dados do usuário:", error.message);
      toast.error("Erro ao carregar dados da calculadora.");
    } finally {
      setDataLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!authLoading) {
      fetchUserData();
    }
  }, [authLoading, fetchUserData]);

  // Log allUserCustomMaterials whenever it changes
  useEffect(() => {
    console.log("[useCalculatorState] 🔄 allUserCustomMaterials updated:", allUserCustomMaterials);
  }, [allUserCustomMaterials]);


  // --- Supabase Data Saving (for custom materials and traces) ---

  // Save custom materials to Supabase
  const saveCustomMaterialToSupabase = useCallback(async (material: CustomMaterial) => {
    if (!userId) return;
    const { error } = await supabase
      .from('custom_materials')
      .upsert({ ...material, user_id: userId }, { onConflict: 'id' });
    if (error) {
      console.error("Erro ao salvar material personalizado:", error.message);
      toast.error("Erro ao salvar material personalizado.");
    }
  }, [userId]);

  // Delete custom material from Supabase
  const deleteCustomMaterialFromSupabase = useCallback(async (materialId: string) => {
    if (!userId) return;
    const { error } = await supabase
      .from('custom_materials')
      .delete()
      .eq('id', materialId)
      .eq('user_id', userId);
    if (error) {
      console.error("Erro ao deletar material personalizado:", error.message);
      toast.error("Erro ao deletar material personalizado.");
    }
  }, [userId]);

  // Save trace to Supabase
  const saveTraceToSupabase = useCallback(async (trace: Omit<SavedTrace, 'id' | 'created_at'>) => { // Omit id and created_at
    if (!userId) {
      toast.error("Você precisa estar logado para salvar um traço.");
      return null;
    }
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
      return data ? data[0] : null; // Return the inserted trace with its new ID
    }
  }, [userId]);

  // Delete trace from Supabase
  const deleteTraceFromSupabase = useCallback(async (traceId: string) => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir traços.");
      return;
    }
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
    }
  }, [userId]);

  // Main Calculation Function (remains mostly the same)
  const calculateTrace = useCallback(() => {
    const formSizeVal = formSize;
    // Ensure basicMaterials is an array before calling find
    const currentBasicMaterialsArray = Array.isArray(basicMaterials) ? basicMaterials : [];
    const cimentoVal = currentBasicMaterialsArray.find(item => item.id === 'cimento')?.traceQuantity || 0;

    let currentMassaBase = 0;
    // Using for...of loop for robustness against potential non-array iterables
    for (const item of currentBasicMaterialsArray) {
      currentMassaBase += item.traceQuantity;
    }

    setMassaBaseTotal(currentMassaBase);

    let currentTotalCost = 0;

    setBasicMaterials(prev => {
      const currentList = Array.isArray(prev) ? prev : []; // Ensure it's an array
      return currentList.map(item => {
        const propPercent = currentMassaBase !== 0 ? (item.traceQuantity / currentMassaBase * 100).toFixed(2) + '%' : '0.00%';
        const cost = item.baseQuantity > 0 ? (item.traceQuantity / item.baseQuantity) * item.fullPrice : 0;
        currentTotalCost += cost;
        return { ...item, proportion: propPercent, calculatedCost: cost };
      });
    });

    setAggregates(prev => {
      const currentList = Array.isArray(prev) ? prev : []; // Ensure it's an array
      return currentList.map(item => {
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
    });

    setAdditives(prev => {
      const currentList = Array.isArray(prev) ? prev : []; // Ensure it's an array
      return currentList.map(item => {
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
    });

    setTotalTraceCost(currentTotalCost);

    // Ensure basicMaterials is an array before calling find for ratios
    const cimentoForRatio = currentBasicMaterialsArray.find(item => item.id === 'cimento')?.traceQuantity || 0;
    const areiaForRatio = currentBasicMaterialsArray.find(item => item.id === 'areia')?.traceQuantity || 0;
    const gessoForRatio = currentBasicMaterialsArray.find(item => item.id === 'gesso')?.traceQuantity || 0;
    const filitoForRatio = currentBasicMaterialsArray.find(item => item.id === 'filito')?.traceQuantity || 0;

    setResumoPropAreia(cimentoForRatio !== 0 ? (areiaForRatio / cimentoForRatio).toFixed(2) : '0.00');
    setResumoPropGesso(cimentoForRatio !== 0 ? (gessoForRatio / cimentoForRatio).toFixed(2) : '0.00');
    setResumoPropFilito(cimentoForRatio !== 0 ? (filitoForRatio / cimentoForRatio).toFixed(2) : '0.00');
  }, [formSize, basicMaterials, aggregates, additives]);

  useEffect(() => {
    calculateTrace();
  }, [calculateTrace]);

  return {
    projectName, setProjectName,
    projectDate, setProjectDate,
    formSize, setFormSize,
    basicMaterials, setBasicMaterials,
    aggregates, setAggregates,
    additives, setAdditives,
    allUserCustomMaterials, setAllUserCustomMaterials,
    deletedCustomMaterials,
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
  };
};