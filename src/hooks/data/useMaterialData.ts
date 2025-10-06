import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CustomMaterial, MaterialPayload } from "@/types/materials";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { isUUID } from "@/lib/utils";

export const useMaterialData = (userId: string | null) => {
  const [allUserCustomMaterials, setAllUserCustomMaterials] = useState<CustomMaterial[]>([]);

  const fetchCustomMaterials = useCallback(async () => {
    if (!userId) {
      setAllUserCustomMaterials([]);
      return [];
    }

    try {
      const { data, error } = await supabase
        .from('custom_materials')
        .select('*')
        .eq('user_id', userId);

      if (error) throw error;

      const fetchedMaterials: CustomMaterial[] = (data || []).map(m => ({
        id: m.id,
        user_id: m.user_id,
        name: m.name,
        description: m.description || '',
        functionDescriptions: m.function_descriptions || [],
        purchaseLinks: m.purchase_links || [],
        traceQuantity: m.trace_quantity ?? 0,
        traceUnit: m.trace_unit || 'kg',
        baseQuantity: m.base_quantity ?? 0,
        baseUnit: m.base_unit || 'kg',
        fullPrice: m.full_price ?? 0,
        type: m.type || 'materiaisBasicos',
        isDefault: m.is_default ?? false,
        is_deleted: m.is_deleted ?? false,
        created_at: m.created_at,
        updated_at: m.updated_at,
        calculatedCost: 0, // Client-side calculation
        proportion: '0.00%', // Client-side calculation
      }));

      // Merge default materials with user's custom materials
      // User's custom materials (even if they are customizations of defaults) take precedence
      const finalMaterialsMap = new Map<string, CustomMaterial>();

      // Add default materials first
      allDefaultMaterials.forEach(defaultMat => {
        finalMaterialsMap.set(defaultMat.id, {
          ...defaultMat,
          user_id: userId, // Assign to current user for consistency
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      });

      // Overlay with fetched custom materials
      fetchedMaterials.forEach(customMat => {
        finalMaterialsMap.set(customMat.id, customMat);
      });

      const finalMaterials = Array.from(finalMaterialsMap.values());
      setAllUserCustomMaterials(finalMaterials);
      return finalMaterials;

    } catch (error: any) {
      console.error("[useMaterialData] Erro ao carregar materiais personalizados do usuário:", error.message);
      toast.error("Erro ao carregar materiais personalizados.");
      return [];
    }
  }, [userId]);

  const saveCustomMaterialToSupabase = useCallback(async (material: MaterialPayload) => {
    if (!userId) {
      throw new Error("User not authenticated.");
    }

    const payload = {
      ...material,
      user_id: userId,
      function_descriptions: material.functionDescriptions,
      purchase_links: material.purchaseLinks,
      trace_quantity: material.traceQuantity,
      trace_unit: material.traceUnit,
      base_quantity: material.baseQuantity,
      base_unit: material.baseUnit,
      full_price: material.fullPrice,
      is_default: material.isDefault,
      is_deleted: material.is_deleted,
      created_at: material.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Remove camelCase properties that have snake_case equivalents
    delete payload.functionDescriptions;
    delete payload.purchaseLinks;
    delete payload.traceQuantity;
    delete payload.traceUnit;
    delete payload.baseQuantity;
    delete payload.baseUnit;
    delete payload.fullPrice;
    delete payload.isDefault;
    delete payload.is_deleted;

    const { data, error } = await supabase
      .from('custom_materials')
      .upsert(payload, { onConflict: 'id, user_id' })
      .select();

    if (error) {
      console.error("[saveCustomMaterialToSupabase] Supabase save error:", error.message, error.details, error.hint, "Payload sent:", JSON.stringify(payload, null, 2));
      throw new Error(error.message);
    } else if (data && data.length > 0) {
      console.log("[saveCustomMaterialToSupabase] Material saved successfully:", data[0]);
    } else {
      console.warn("[saveCustomMaterialToSupabase] No data returned or no rows affected by save operation. Payload:", JSON.stringify(payload, null, 2));
      throw new Error("No rows affected by save operation.");
    }
  }, [userId]);

  const batchUpsertCustomMaterialsToSupabase = useCallback(async (materials: MaterialPayload[]) => {
    if (!userId) {
      throw new Error("User not authenticated.");
    }

    const payloads = materials.map(material => {
      const payload = {
        ...material,
        user_id: userId,
        function_descriptions: material.functionDescriptions,
        purchase_links: material.purchaseLinks,
        trace_quantity: material.traceQuantity,
        trace_unit: material.traceUnit,
        base_quantity: material.baseQuantity,
        base_unit: material.baseUnit,
        full_price: material.fullPrice,
        is_default: material.isDefault,
        is_deleted: material.is_deleted,
        created_at: material.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      delete payload.functionDescriptions;
      delete payload.purchaseLinks;
      delete payload.traceQuantity;
      delete payload.traceUnit;
      delete payload.baseQuantity;
      delete payload.baseUnit;
      delete payload.fullPrice;
      delete payload.isDefault;
      delete payload.is_deleted;
      return payload;
    });

    const { data, error } = await supabase
      .from('custom_materials')
      .upsert(payloads, { onConflict: 'id, user_id' })
      .select();

    if (error) {
      console.error("[batchUpsertCustomMaterialsToSupabase] Supabase batch upsert error:", error.message, error.details, error.hint, "Payloads sent:", JSON.stringify(payloads, null, 2));
      throw new Error(error.message);
    } else if (data && data.length > 0) {
      console.log("[batchUpsertCustomMaterialsToSupabase] Materials batch upserted successfully:", data);
    } else {
      console.warn("[batchUpsertCustomMaterialsToSupabase] No data returned or no rows affected by batch upsert operation. Payloads:", JSON.stringify(payloads, null, 2));
      throw new Error("No rows affected by batch upsert operation.");
    }
  }, [userId]);

  const deleteCustomMaterialFromSupabase = useCallback(async (materialId: string) => {
    if (!userId) {
      throw new Error("User not authenticated.");
    }
    if (!isUUID(materialId)) {
      console.error("[deleteCustomMaterialFromSupabase] Invalid materialId for deletion:", materialId);
      throw new Error("Invalid material ID.");
    }
    const { error } = await supabase
      .from('custom_materials')
      .delete()
      .eq('id', materialId)
      .eq('user_id', userId);

    if (error) {
      console.error("[deleteCustomMaterialFromSupabase] Supabase delete error:", error.message);
      throw new Error(error.message);
    }
  }, [userId]);

  const resetMaterialLibrary = useCallback(async () => {
    if (!userId) {
      toast.error("Você precisa estar logado para resetar a biblioteca.");
      return;
    }
    if (!window.confirm("Tem certeza que deseja resetar sua biblioteca de materiais para os padrões? Isso excluirá todos os seus materiais personalizados e redefinirá os padrões.")) {
      return;
    }

    const loadingToast = toast.loading("Resetando biblioteca de materiais...");
    try {
      // 1. Delete all user's custom materials
      const { error: deleteError } = await supabase
        .from('custom_materials')
        .delete()
        .eq('user_id', userId);

      if (deleteError) throw deleteError;

      // 2. Re-insert default materials as user's custom materials
      const defaultMaterialsPayload: MaterialPayload[] = allDefaultMaterials.map(mat => ({
        ...mat,
        user_id: userId,
        isDefault: true, // Mark as default for the user's library
        is_deleted: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));

      await batchUpsertCustomMaterialsToSupabase(defaultMaterialsPayload);

      await fetchCustomMaterials(); // Refresh state
      toast.dismiss(loadingToast);
      toast.success("Biblioteca de materiais resetada para os padrões com sucesso!");
    } catch (error: any) {
      toast.dismiss(loadingToast);
      console.error("Erro ao resetar biblioteca de materiais:", error.message);
      toast.error("Erro ao resetar biblioteca de materiais.");
    }
  }, [userId, fetchCustomMaterials, batchUpsertCustomMaterialsToSupabase]);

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