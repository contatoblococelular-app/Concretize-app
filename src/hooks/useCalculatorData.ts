import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { functionIconMap } from "@/utils/functionIcons";
import { toSnakeCaseKeys, isUUID } from "@/lib/utils"; // Importar isUUID
import { Material, SavedTrace, CustomMaterial, MaterialPayload } from "@/types/materials";

export const useCalculatorData = () => {
  const { user } = useAuth();
  const userId = user?.id;

  const [allUserCustomMaterials, setAllUserCustomMaterials] = useState<CustomMaterial[]>([]);
  const [savedTraces, setSavedTraces] = useState<SavedTrace[]>([]);
  const [availableFunctions, setAvailableFunctions] = useState<string[]>(Object.keys(functionIconMap));
  const [dataLoading, setDataLoading] = useState<boolean>(true);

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
        console.log("[useCalculatorData] Fetched custom materials from Supabase:", userCustomMaterials);
        setAllUserCustomMaterials(userCustomMaterials);

        const { data: tracesData, error: tracesError } = await supabase
          .from('traces')
          .select('*')
          .eq('user_id', userId);
        if (tracesError) throw tracesError;
        userSavedTraces = tracesData || [];
        toast.success("Dados da calculadora carregados com sucesso!");
      } catch (error: any) {
        console.error("[useCalculatorData] Erro ao carregar dados do usuário:", error.message);
        toast.error("Erro ao carregar dados da calculadora.");
      }
    } else {
      setAllUserCustomMaterials([]);
    }

    setSavedTraces(userSavedTraces);
    setAvailableFunctions(Object.keys(functionIconMap));
    setDataLoading(false);
  }, [userId]);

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
      console.error("[useCalculatorData] Reset error:", error.message);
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
    
    // Determine if it's an update (material has a valid UUID ID) or an insert (no ID or non-UUID ID)
    const isUpdating = material.id && isUUID(material.id);

    const cleanedMaterial: MaterialPayload = {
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
      updated_at: new Date().toISOString(),
    };

    console.log("[saveCustomMaterialToSupabase] cleanedMaterial.functionDescriptions before snake_case:", cleanedMaterial.functionDescriptions);

    let snakeCaseMaterial = toSnakeCaseKeys(cleanedMaterial);

    // If it's an insert (new material or default being customized), remove 'id' so Supabase generates a new UUID.
    // If it's an update, ensure 'id' is present for the upsert to match.
    if (!isUpdating) {
      delete snakeCaseMaterial.id; 
      console.log("[saveCustomMaterialToSupabase] ID removed for new insert/customization. Supabase will generate.");
    } else {
      snakeCaseMaterial.id = material.id; // Ensure ID is explicitly set for existing materials
      console.log("[saveCustomMaterialToSupabase] ID preserved for update:", snakeCaseMaterial.id);
    }

    console.log("[saveCustomMaterialToSupabase] snakeCaseMaterial.function_descriptions before Supabase call:", snakeCaseMaterial.function_descriptions);
    console.log("[saveCustomMaterialToSupabase] Final payload before Supabase call:", JSON.stringify(snakeCaseMaterial, null, 2)); // Log final payload

    const { data, error } = await supabase
      .from('custom_materials')
      .upsert(snakeCaseMaterial, { onConflict: 'id' }) // Use upsert with onConflict: 'id'
      .select(); // Always select to get the affected rows

    if (error) {
      toast.error("Erro ao salvar material personalizado.");
      console.error("[saveCustomMaterialToSupabase] Supabase save custom material error:", error.message, error.details, error.hint, "Payload sent:", JSON.stringify(snakeCaseMaterial, null, 2));
      throw new Error(error.message);
    } else if (data && data.length > 0) {
      console.log("[saveCustomMaterialToSupabase] Material saved successfully (Supabase response):", data);
    } else {
      console.warn("[saveCustomMaterialToSupabase] No data returned or no rows affected by save operation. This might indicate an issue with the ID or data. Payload:", JSON.stringify(snakeCaseMaterial, null, 2));
      toast.error("Falha ao salvar material: Nenhuma alteração aplicada ou ID inválido.");
      throw new Error("No rows affected by save operation or invalid ID.");
    }
  }, [userId]);

  const batchUpsertCustomMaterialsToSupabase = useCallback(async (materials: MaterialPayload[]) => {
    if (!userId || materials.length === 0) return;

    const materialsToUpsert = materials.map(material => {
      if (material === null || material === undefined) {
        console.warn("[batchUpsertCustomMaterialsToSupabase] Skipping null/undefined material in batch upsert.");
        return null;
      }

      const materialWithUserId: MaterialPayload = {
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
        updated_at: new Date().toISOString(),
      };
      
      let transformedMaterial: Record<string, any> = {};
      try {
        transformedMaterial = toSnakeCaseKeys(materialWithUserId);
      } catch (e: any) {
        console.error("[batchUpsertCustomMaterialsToSupabase] Error during toSnakeCaseKeys transformation:", e.message || e, "for material:", materialWithUserId);
        toast.error("Erro interno ao processar material para importação.");
        return null;
      }
      
      if (transformedMaterial === null || typeof transformedMaterial !== 'object' || Array.isArray(transformedMaterial)) {
        console.error("[batchUpsertCustomMaterialsToSupabase] CRITICAL ERROR: toSnakeCaseKeys returned non-object or null:", transformedMaterial, "for material:", materialWithUserId);
        return null;
      }

      // If it's an insert (no ID or non-UUID ID), remove 'id' so Supabase generates a new UUID.
      // If it's an update, ensure 'id' is present for the upsert to match.
      if (!material.id || !isUUID(material.id)) { 
        delete transformedMaterial.id;
      } else {
        transformedMaterial.id = material.id; // Ensure ID is explicitly set for existing materials
      }

      return transformedMaterial;
    }).filter(m => m !== null);

    if (materialsToUpsert.length === 0) {
      console.warn("[batchUpsertCustomMaterialsToSupabase] No valid materials to upsert after cleaning and transformation.");
      return;
    }

    console.log("[batchUpsertCustomMaterialsToSupabase] Materials before upsert (final filtered list):", JSON.stringify(materialsToUpsert, null, 2));
    const { data, error } = await supabase.from('custom_materials').upsert(materialsToUpsert, { onConflict: 'id' }).select();
    if (error) {
      toast.error("Erro ao salvar materiais personalizados em lote.");
      console.error("[batchUpsertCustomMaterialsToSupabase] Supabase batch upsert custom materials error:", error.message, error.details, error.hint, "Payload:", materialsToUpsert);
      throw new Error(error.message);
    } else {
      console.log("[batchUpsertCustomMaterialsToSupabase] Materials batch saved successfully (Supabase response):", data);
    }
  }, [userId]);

  const deleteCustomMaterialFromSupabase = useCallback(async (materialId: string) => {
    if (!userId) return;
    console.log("[deleteCustomMaterialFromSupabase] Deleting material from Supabase:", materialId);
    const { error } = await supabase.from('custom_materials').delete().eq('id', materialId).eq('user_id', userId);
    if (error) {
      toast.error("Erro ao deletar material personalizado permanentemente.");
      console.error("[deleteCustomMaterialFromSupabase] Supabase delete custom material error:", error.message);
      throw new Error(error.message);
    } else {
      console.log("[deleteCustomMaterialFromSupabase] Material deleted successfully:", materialId);
    }
  }, [userId]);

  const deleteTraceFromSupabase = useCallback(async (traceId: string) => {
    if (!userId) return;
    console.log("[deleteTraceFromSupabase] Deleting trace from Supabase:", traceId);
    const { error } = await supabase.from('traces').delete().eq('id', traceId).eq('user_id', userId);
    if (error) {
      toast.error("Erro ao deletar traço salvo.");
      console.error("[deleteTraceFromSupabase] Supabase delete trace error:", error.message);
      throw new Error(error.message);
    } else {
      toast.success("Traço salvo excluído com sucesso!");
      console.log("[deleteTraceFromSupabase] Trace deleted successfully:", traceId);
    }
  }, [userId]);

  const saveTraceToSupabase = useCallback(async (trace: Omit<SavedTrace, 'created_at'> & { id?: string }) => {
    if (!userId) {
      toast.error("Você precisa estar logado para salvar um traço.");
      return null;
    }
    
    const cleanedTrace = {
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

    let snakeCaseTrace = toSnakeCaseKeys(cleanedTrace);

    let query;
    if (trace.id) {
      snakeCaseTrace.id = trace.id;
      query = supabase.from('traces').upsert(snakeCaseTrace, { onConflict: 'id' });
    } else {
      delete snakeCaseTrace.id;
      query = supabase.from('traces').insert(snakeCaseTrace);
    }

    console.log("[saveTraceToSupabase] Upserting trace to Supabase:", cleanedTrace, "Transformed:", snakeCaseTrace);
    const { data, error } = await query.select();
    if (error) {
      toast.error("Erro ao salvar traço.");
      console.error("[saveTraceToSupabase] Supabase save trace error:", error.message, error.details, error.hint, "Payload:", snakeCaseTrace);
      return null;
    }
    toast.success(`Traço "${trace.project_name}" salvo com sucesso!`);
    console.log("[saveTraceToSupabase] Trace saved successfully (Supabase response):", data);
    return data ? data[0] : null;
  }, [userId]);

  return {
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
  };
};