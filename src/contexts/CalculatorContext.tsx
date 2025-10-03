import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from "react";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { Material, SavedTrace, CustomMaterial, MaterialPayload } from "@/types/materials";
import { functionIconMap } from "@/utils/functionIcons";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { toSnakeCaseKeys } from "@/lib/utils"; // Importando a nova função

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

// Helper function to convert units to a base value (g for mass, ml for volume)
const convertToBaseUnitValue = (quantity: number, unit: string): number => {
  const lowerUnit = unit.toLowerCase();
  if (lowerUnit === 'kg') return quantity * 1000;
  if (lowerUnit === 'g') return quantity;
  if (lowerUnit === 'l') return quantity * 1000;
  if (lowerUnit === 'ml') return quantity;
  return quantity; // Return as is if unit is unknown
};

// Helper to convert any unit to KG, assuming 1kg/L for liquids
const convertToKg = (quantity: number, unit: string): number => {
  const lowerUnit = unit.toLowerCase();
  if (lowerUnit === 'kg') return quantity;
  if (lowerUnit === 'g') return quantity / 1000;
  if (lowerUnit === 'l') return quantity; // Assuming density of 1 kg/L
  if (lowerUnit === 'ml') return quantity / 1000; // Assuming density of 1 kg/L
  return quantity; // Fallback for unknown units
};


export const CalculatorProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;

  // Project Info State
  const [projectName, setProjectName] = useState<string>("");
  const [projectDate, setProjectDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [formSize, setFormSize] = useState<number>(21);
  const [observations, setObservations] = useState<string>("");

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
        console.log("[fetchUserData] Fetched custom materials from Supabase:", userCustomMaterials);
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

    // Filter active custom materials
    const activeCustomMaterials = userCustomMaterials.filter(m => !m.is_deleted);

    // Combine default materials with active custom materials, with custom materials overriding defaults
    const combinedMaterialsMap = new Map<string, Material>();

    // Add default materials first
    allDefaultMaterials.forEach(m => combinedMaterialsMap.set(m.id, { ...m, calculatedCost: 0, proportion: '0.00%' }));

    // Override with active custom materials
    activeCustomMaterials.forEach(m => combinedMaterialsMap.set(m.id, { ...m, calculatedCost: 0, proportion: '0.00%', isDefault: false }));

    // Filter by type for active lists
    setBasicMaterials(Array.from(combinedMaterialsMap.values()).filter(m => m.type === 'materiaisBasicos'));
    setAggregates(Array.from(combinedMaterialsMap.values()).filter(m => m.type === 'agregados'));
    setAdditives(Array.from(combinedMaterialsMap.values()).filter(m => m.type === 'aditivos'));

    setSavedTraces(userSavedTraces);
    setProjectName("");
    setProjectDate(new Date().toISOString().split("T")[0]);
    setFormSize(21);
    setObservations("");
    setAvailableFunctions(Object.keys(functionIconMap));
    setDataLoading(false);
  }, [userId, setAllUserCustomMaterials, setBasicMaterials, setAggregates, setAdditives, setSavedTraces, setProjectName, setProjectDate, setFormSize, setObservations, setAvailableFunctions]);

  useEffect(() => {
    if (user !== undefined) {
      fetchUserData();
    }
  }, [user, fetchUserData]);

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
      await fetchUserData();
    }
  }, [userId, fetchUserData]);

  const saveCustomMaterialToSupabase = useCallback(async (material: MaterialPayload) => {
    if (!userId) {
      console.warn("[saveCustomMaterialToSupabase] No userId, cannot save material.");
      return;
    }
    
    // Ensure all fields are explicitly initialized to non-undefined values
    const cleanedMaterial: MaterialPayload = {
      id: material.id || undefined, // Keep id as undefined if not present for new inserts
      user_id: userId,
      name: material.name || '',
      description: material.description || '',
      functionDescriptions: Array.isArray(material.functionDescriptions) ? material.functionDescriptions : [],
      purchaseLinks: Array.isArray(material.purchaseLinks) ? material.purchaseLinks : [],
      traceQuantity: material.traceQuantity ?? 0,
      traceUnit: material.traceUnit || 'kg',
      baseQuantity: material.baseQuantity ?? 0,
      baseUnit: material.baseUnit || 'kg',
      fullPrice: material.fullPrice ?? 0,
      type: material.type || 'materiaisBasicos', // Default type if missing
      isDefault: material.isDefault ?? false,
      is_deleted: material.is_deleted ?? false,
      created_at: material.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    console.log("[saveCustomMaterialToSupabase] Upserting material to Supabase:", cleanedMaterial);
    const snakeCaseMaterial = toSnakeCaseKeys(cleanedMaterial);
    const { data, error } = await supabase.from('custom_materials').upsert(snakeCaseMaterial, { onConflict: 'id' }).select();
    if (error) {
      toast.error("Erro ao salvar material personalizado.");
      console.error("Supabase save custom material error:", error.message);
      throw new Error(error.message);
    } else {
      console.log("[saveCustomMaterialToSupabase] Material saved successfully (Supabase response):", data);
    }
  }, [userId]);

  const batchUpsertCustomMaterialsToSupabase = useCallback(async (materials: MaterialPayload[]) => {
    if (!userId || materials.length === 0) return;

    const materialsToUpsert = materials.map(material => {
      // Adiciona uma verificação defensiva para 'material' em si
      if (material === null || material === undefined) {
        console.warn("[batchUpsertCustomMaterialsToSupabase] Ignorando material nulo/indefinido no upsert em lote.");
        return null;
      }

      // Garante que todos os campos são explicitamente inicializados para valores não-undefined
      const materialWithUserId: MaterialPayload = {
        id: material.id || undefined,
        user_id: userId,
        name: material.name || '',
        description: material.description || '',
        functionDescriptions: Array.isArray(material.functionDescriptions) ? material.functionDescriptions : [],
        purchaseLinks: Array.isArray(material.purchaseLinks) ? material.purchaseLinks : [],
        traceQuantity: material.traceQuantity ?? 0,
        traceUnit: material.traceUnit || 'kg',
        baseQuantity: material.baseQuantity ?? 0,
        baseUnit: material.baseUnit || 'kg',
        fullPrice: material.fullPrice ?? 0,
        type: material.type || 'materiaisBasicos',
        isDefault: material.isDefault ?? false,
        is_deleted: material.is_deleted ?? false,
        created_at: material.created_at || new Date().toISOString(),
        updated_at: material.updated_at || new Date().toISOString(), // Garante updated_at
      };
      
      let transformedMaterial: Record<string, any> = {};
      try {
        console.log("[batchUpsertCustomMaterialsToSupabase] Material antes de toSnakeCaseKeys:", JSON.stringify(materialWithUserId, null, 2)); // Log detalhado
        transformedMaterial = toSnakeCaseKeys(materialWithUserId);
      } catch (e: any) {
        console.error("[batchUpsertCustomMaterialsToSupabase] Erro durante a transformação toSnakeCaseKeys:", e.message || e, "para o material:", materialWithUserId);
        toast.error("Erro interno ao processar material para importação.");
        return null;
      }
      
      if (transformedMaterial === null || typeof transformedMaterial !== 'object' || Array.isArray(transformedMaterial)) {
        console.error("[batchUpsertCustomMaterialsToSupabase] ERRO CRÍTICO: toSnakeCaseKeys retornou não-objeto ou nulo:", transformedMaterial, "para o material:", materialWithUserId);
        return null;
      }
      return transformedMaterial;
    }).filter(m => m !== null); // Filtra quaisquer nulos de erros de transformação

    if (materialsToUpsert.length === 0) {
      console.warn("[batchUpsertCustomMaterialsToSupabase] Nenhum material válido para upsert após limpeza e transformação.");
      return;
    }

    console.log("[batchUpsertCustomMaterialsToSupabase] Materiais antes do upsert (lista final filtrada):", JSON.stringify(materialsToUpsert, null, 2));
    const { data, error } = await supabase.from('custom_materials').upsert(materialsToUpsert, { onConflict: 'id' }).select();
    if (error) {
      toast.error("Erro ao salvar materiais personalizados em lote.");
      console.error("Supabase batch upsert custom materials error:", error.message);
      throw new Error(error.message);
    } else {
      console.log("[batchUpsertCustomMaterialsToSupabase] Materiais em lote salvos com sucesso (resposta do Supabase):", data);
    }
  }, [userId]);

  const deleteCustomMaterialFromSupabase = useCallback(async (materialId: string) => {
    if (!userId) return;
    console.log("[deleteCustomMaterialFromSupabase] Deletando material do Supabase:", materialId);
    const { error } = await supabase.from('custom_materials').delete().eq('id', materialId).eq('user_id', userId);
    if (error) {
      toast.error("Erro ao deletar material personalizado permanentemente.");
      console.error("Supabase delete custom material error:", error.message);
      throw new Error(error.message);
    } else {
      console.log("[deleteCustomMaterialFromSupabase] Material deletado com sucesso:", materialId);
    }
  }, [userId]);

  const saveTraceToSupabase = useCallback(async (trace: Omit<SavedTrace, 'created_at'> & { id?: string }) => {
    if (!userId) {
      toast.error("Você precisa estar logado para salvar um traço.");
      return null;
    }
    
    // Garante que todos os campos são explicitamente inicializados para valores não-undefined
    const cleanedTrace = {
      id: trace.id || undefined,
      user_id: userId,
      project_name: trace.project_name || '',
      project_date: trace.project_date || new Date().toISOString().split("T")[0],
      form_size: trace.form_size ?? 0,
      observations: trace.observations || '',
      basic_materials: Array.isArray(trace.basic_materials) ? trace.basic_materials.map(m => ({
        id: m.id || '',
        name: m.name || '',
        description: m.description || '',
        traceQuantity: m.traceQuantity ?? 0,
        traceUnit: m.traceUnit || 'kg',
        baseQuantity: m.baseQuantity ?? 0,
        baseUnit: m.baseUnit || 'kg',
        fullPrice: m.fullPrice ?? 0,
        calculatedCost: m.calculatedCost ?? 0,
        type: m.type || 'materiaisBasicos',
        isDefault: m.isDefault ?? false,
        proportion: m.proportion || '0.00%',
        functionDescriptions: Array.isArray(m.functionDescriptions) ? m.functionDescriptions : [],
        purchaseLinks: Array.isArray(m.purchaseLinks) ? m.purchaseLinks : [],
        is_deleted: m.is_deleted ?? false,
      })) : [],
      aggregates: Array.isArray(trace.aggregates) ? trace.aggregates.map(m => ({
        id: m.id || '',
        name: m.name || '',
        description: m.description || '',
        traceQuantity: m.traceQuantity ?? 0,
        traceUnit: m.traceUnit || 'kg',
        baseQuantity: m.baseQuantity ?? 0,
        baseUnit: m.baseUnit || 'kg',
        fullPrice: m.fullPrice ?? 0,
        calculatedCost: m.calculatedCost ?? 0,
        type: m.type || 'agregados',
        isDefault: m.isDefault ?? false,
        proportion: m.proportion || '0.00%',
        functionDescriptions: Array.isArray(m.functionDescriptions) ? m.functionDescriptions : [],
        purchaseLinks: Array.isArray(m.purchaseLinks) ? m.purchaseLinks : [],
        is_deleted: m.is_deleted ?? false,
      })) : [],
      additives: Array.isArray(trace.additives) ? trace.additives.map(m => ({
        id: m.id || '',
        name: m.name || '',
        description: m.description || '',
        traceQuantity: m.traceQuantity ?? 0,
        traceUnit: m.traceUnit || 'kg',
        baseQuantity: m.baseQuantity ?? 0,
        baseUnit: m.baseUnit || 'kg',
        fullPrice: m.fullPrice ?? 0,
        calculatedCost: m.calculatedCost ?? 0,
        type: m.type || 'aditivos',
        isDefault: m.isDefault ?? false,
        proportion: m.proportion || '0.00%',
        functionDescriptions: Array.isArray(m.functionDescriptions) ? m.functionDescriptions : [],
        purchaseLinks: Array.isArray(m.purchaseLinks) ? m.purchaseLinks : [],
        is_deleted: m.is_deleted ?? false,
      })) : [],
    };

    console.log("[saveTraceToSupabase] Upserting trace to Supabase:", cleanedTrace);
    const snakeCaseTrace = toSnakeCaseKeys(cleanedTrace);
    const { data, error } = await supabase.from('traces').upsert(snakeCaseTrace, { onConflict: 'id' }).select();
    if (error) {
      toast.error("Erro ao salvar traço.");
      console.error("Supabase save trace error:", error.message);
      return null;
    }
    toast.success(`Traço "${trace.project_name}" salvo com sucesso!`);
    console.log("[saveTraceToSupabase] Trace saved successfully (Supabase response):", data);
    return data ? data[0] : null;
  }, [userId]);

  const deleteTraceFromSupabase = useCallback(async (traceId: string) => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir traços.");
      return;
    }
    console.log("[deleteTraceFromSupabase] Deletando traço do Supabase:", traceId);
    const { error } = await supabase.from('traces').delete().eq('id', traceId).eq('user_id', userId);
    if (error) {
      toast.error("Erro ao deletar traço.");
      console.error("Supabase delete trace error:", error.message);
      throw new Error(error.message);
    }
    else toast.success("Traço salvo excluído com sucesso!");
  }, [userId]);

  const calculateTracePure = useCallback((
    currentBasicMaterials: Material[],
    currentAggregates: Material[],
    currentAdditives: Material[],
    currentFormSize: number
  ) => {
    const formSizeVal = currentFormSize;

    const cimentoItem = currentBasicMaterials.find(item => item.id === 'cimento-cpii');
    const cimentoValInKg = cimentoItem ? convertToKg(cimentoItem.traceQuantity, cimentoItem.traceUnit) : 0;

    const currentMassaBase = currentBasicMaterials.reduce((sum, item) => {
      return sum + convertToKg(item.traceQuantity, item.traceUnit);
    }, 0);

    let currentTotalCost = 0;

    const calculateProperties = (materials: Material[], isAdditiveOrAggregate: boolean) => {
      return materials.map(item => {
        let propText = '0.00%';
        const itemMassInKg = convertToKg(item.traceQuantity, item.traceUnit);

        if (isAdditiveOrAggregate) {
          if (item.traceUnit === 'L') {
            propText = formSizeVal !== 0 ? `${(item.traceQuantity / formSizeVal * 100).toFixed(2)}%` : '0.00%';
          } else if (item.traceUnit === 'g') {
            propText = cimentoValInKg !== 0 ? `${(item.traceQuantity / cimentoValInKg).toFixed(2)} g/kg` : '0.00 g/kg';
          } else if (item.traceUnit === 'ml') {
            propText = cimentoValInKg !== 0 ? `${(item.traceQuantity / cimentoValInKg).toFixed(2)} ml/kg` : '0.00 ml/kg';
          } else { // 'kg'
            propText = currentMassaBase !== 0 ? `${(itemMassInKg / currentMassaBase * 100).toFixed(2)}%` : '0.00%';
          }
        } else { // Basic materials
          propText = currentMassaBase !== 0 ? `${(itemMassInKg / currentMassaBase * 100).toFixed(2)}%` : '0.00%';
        }
        
        const traceValueInBaseUnits = convertToBaseUnitValue(item.traceQuantity, item.traceUnit);
        const baseValueInBaseUnits = convertToBaseUnitValue(item.baseQuantity, item.baseUnit);
        
        const cost = baseValueInBaseUnits > 0 ? (traceValueInBaseUnits / baseValueInBaseUnits) * item.fullPrice : 0;
        currentTotalCost += cost;
        return { ...item, proportion: propText, calculatedCost: cost };
      });
    };

    const updatedBasicMaterials = calculateProperties(currentBasicMaterials, false);
    const updatedAggregates = calculateProperties(currentAggregates, true);
    const updatedAdditives = calculateProperties(currentAdditives, true);

    const getMaterialMassInKg = (materials: Material[], id: string) => {
        const material = materials.find(item => item.id === id);
        return material ? convertToKg(material.traceQuantity, material.traceUnit) : 0;
    };

    const cimentoForRatio = getMaterialMassInKg(updatedBasicMaterials, 'cimento-cpii');
    const areiaForRatio = getMaterialMassInKg(updatedBasicMaterials, 'areia-fina');
    const gessoForRatio = getMaterialMassInKg(updatedBasicMaterials, 'gesso');
    const filitoForRatio = getMaterialMassInKg(updatedBasicMaterials, 'filito');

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
    observations, setObservations,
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
    batchUpsertCustomMaterialsToSupabase,
  }), [
    projectName, projectDate, formSize, observations, allUserCustomMaterials, savedTraces, availableFunctions, activeMaterialIds, dataLoading, userId,
    setProjectName, setProjectDate, setFormSize, setObservations, setBasicMaterials, setAggregates, setAdditives, setAllUserCustomMaterials, setSavedTraces, setAvailableFunctions,
    calculationResults,
    calculateTracePure, saveCustomMaterialToSupabase, deleteCustomMaterialFromSupabase, saveTraceToSupabase, deleteTraceFromSupabase, fetchUserData, resetMaterialLibrary, batchUpsertCustomMaterialsToSupabase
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