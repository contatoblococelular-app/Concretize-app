import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { toSnakeCaseKeys, isUUID } from "@/lib/utils";
import { CustomMaterial, MaterialPayload } from "@/types/materials";

export const useMaterialData = (userId: string | null) => {
  const [allUserCustomMaterials, setAllUserCustomMaterials] = useState<CustomMaterial[]>([]);

  const batchUpsertCustomMaterialsToSupabase = useCallback(async (materials: MaterialPayload[]) => {
    if (!userId || materials.length === 0) return;

    const materialsToUpsert = materials.map(material => {
      if (material === null || material === undefined) {
        console.warn("[batchUpsertCustomMaterialsToSupabase] Skipping null/undefined material in batch upsert.");
        return null;
      }

      const materialWithUserId: MaterialPayload = {
        ...material,
        user_id: userId,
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

      if (!material.id || !isUUID(material.id)) { 
        delete transformedMaterial.id;
      } else {
        transformedMaterial.id = material.id;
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

  const importDefaultMaterialsForUser = useCallback(async (currentUserId: string) => {
    console.log("[useMaterialData] Importing default materials for user:", currentUserId);
    const materialsToImport: MaterialPayload[] = allDefaultMaterials.map(material => ({
      id: material.id,
      user_id: currentUserId,
      name: material.name,
      description: material.description,
      functionDescriptions: material.functionDescriptions,
      traceQuantity: material.traceQuantity,
      traceUnit: material.traceUnit,
      baseQuantity: material.baseQuantity,
      baseUnit: material.baseUnit,
      fullPrice: material.fullPrice,
      type: material.type,
      isDefault: true,
      is_deleted: false,
      purchaseLinks: material.purchaseLinks,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));

    try {
      await batchUpsertCustomMaterialsToSupabase(materialsToImport);
      console.log("[useMaterialData] Default materials imported successfully for user:", currentUserId);
    } catch (error: any) {
      console.error("[useMaterialData] Error importing default materials:", error.message);
      toast.error("Erro ao importar materiais padrão.");
      throw error;
    }
  }, [batchUpsertCustomMaterialsToSupabase]);

  const fetchCustomMaterials = useCallback(async () => {
    if (!userId) {
      setAllUserCustomMaterials([]);
      console.log("[useMaterialData] User not logged in, allUserCustomMaterials reset.");
      return [];
    }

    try {
      let { data: customMaterialsData, error: customMaterialsError } = await supabase
        .from('custom_materials')
        .select('*')
        .eq('user_id', userId);
      if (customMaterialsError) throw customMaterialsError;
      
      if (!customMaterialsData || customMaterialsData.length === 0) {
        console.log("[useMaterialData] No custom materials found for user. Importing defaults...");
        await importDefaultMaterialsForUser(userId);
        const { data: refetchedCustomMaterialsData, error: refetchError } = await supabase
          .from('custom_materials')
          .select('*')
          .eq('user_id', userId);
        if (refetchError) throw refetchError;
        customMaterialsData = refetchedCustomMaterialsData;
      }

      const materials = (customMaterialsData || []).map(m => ({
        id: m.id,
        user_id: m.user_id,
        name: m.name || '',
        description: m.description || '',
        functionDescriptions: m.function_descriptions || [],
        purchaseLinks: m.purchase_links || [],
        traceQuantity: m.trace_quantity ?? 0,
        traceUnit: m.trace_unit || 'kg',
        baseQuantity: m.base_quantity ?? 0,
        baseUnit: m.base_unit || 'kg',
        fullPrice: m.full_price ?? 0,
        calculatedCost: 0, // Adicionado
        proportion: '0.00%', // Adicionado
        type: m.type || 'materiaisBasicos',
        isDefault: m.is_default ?? false,
        is_deleted: m.is_deleted ?? false,
        created_at: m.created_at || new Date().toISOString(),
        updated_at: m.updated_at || new Date().toISOString(),
      })) as CustomMaterial[];
      
      console.log("[useMaterialData] Fetched custom materials from Supabase:", materials);
      setAllUserCustomMaterials(materials);
      return materials;
    } catch (error: any) {
      console.error("[useMaterialData] Erro ao carregar materiais do usuário:", error.message);
      toast.error("Erro ao carregar materiais personalizados.");
      return [];
    }
  }, [userId, importDefaultMaterialsForUser]);

  const saveCustomMaterialToSupabase = useCallback(async (material: MaterialPayload) => {
    if (!userId) {
      console.warn("[saveCustomMaterialToSupabase] No userId, cannot save material.");
      throw new Error("User not authenticated.");
    }
    
    const isUpdating = material.id && isUUID(material.id);

    const cleanedMaterial: MaterialPayload = {
      ...material,
      user_id: userId,
      created_at: material.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    let snakeCaseMaterial = toSnakeCaseKeys(cleanedMaterial);

    let query;
    if (isUpdating) {
      snakeCaseMaterial.id = material.id;
      query = supabase.from('custom_materials').upsert(snakeCaseMaterial, { onConflict: 'id' });
      console.log("[saveCustomMaterialToSupabase] Preparing to UPDATE material with ID:", material.id);
    } else {
      delete snakeCaseMaterial.id;
      query = supabase.from('custom_materials').insert(snakeCaseMaterial);
      console.log("[saveCustomMaterialToSupabase] Preparing to INSERT new material (ID will be generated).");
    }

    console.log("[saveCustomMaterialToSupabase] Final payload before Supabase call:", JSON.stringify(snakeCaseMaterial, null, 2));

    const { data, error } = await query.select();

    if (error) {
      toast.error("Erro ao salvar material personalizado.");
      console.error("[saveCustomMaterialToSupabase] Supabase save custom material error:", error.message, error.details, error.hint, "Payload sent:", JSON.stringify(snakeCaseMaterial, null, 2));
      throw new Error(error.message);
    } else if (data && data.length > 0) {
      console.log("[saveCustomMaterialToSupabase] Material saved successfully (Supabase response data):", data);
    } else {
      console.warn("[saveCustomMaterialToSupabase] No data returned or no rows affected by save operation. This might indicate an issue with the ID or data. Payload:", JSON.stringify(snakeCaseMaterial, null, 2));
      toast.error("Falha ao salvar material: Nenhuma alteração aplicada ou ID inválido.");
      throw new Error("No rows affected by save operation or invalid ID.");
    }
  }, [userId]);

  const deleteCustomMaterialFromSupabase = useCallback(async (materialId: string) => {
    if (!userId) {
      console.warn("[deleteCustomMaterialFromSupabase] No userId, cannot delete material.");
      throw new Error("User not authenticated.");
    }
    console.log("[deleteCustomMaterialFromSupabase] Deleting custom material from Supabase:", materialId);
    const { error } = await supabase.from('custom_materials').delete().eq('id', materialId).eq('user_id', userId);
    if (error) {
      toast.error("Erro ao deletar material personalizado.");
      console.error("[deleteCustomMaterialFromSupabase] Supabase delete custom material error:", error.message);
      throw new Error(error.message);
    } else {
      console.log("[deleteCustomMaterialFromSupabase] Custom material deleted successfully:", materialId);
    }
  }, [userId]);

  const resetMaterialLibrary = useCallback(async () => {
    if (!userId) {
      toast.error("Você precisa estar logado para resetar a biblioteca.");
      return;
    }
    const { error } = await supabase.from('custom_materials').delete().eq('user_id', userId);
    if (error) {
      toast.error("Erro ao resetar a biblioteca de materiais.");
      console.error("[useMaterialData] Reset error:", error.message);
    } else {
      toast.success("Biblioteca de materiais resetada para os padrões.");
      await fetchCustomMaterials(); // Re-fetch after reset
    }
  }, [userId, fetchCustomMaterials]);

  return {
    allUserCustomMaterials,
    setAllUserCustomMaterials,
    fetchCustomMaterials,
    saveCustomMaterialToSupabase,
    batchUpsertCustomMaterialsToSupabase,
    deleteCustomMaterialFromSupabase,
    resetMaterialLibrary,
  };
};