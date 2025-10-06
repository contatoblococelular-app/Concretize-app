import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { toSnakeCaseKeys, isUUID } from "@/lib/utils";
import { SavedTrace, MaterialPayload } from "@/types/materials";

export const useTraceData = (userId: string | null) => {
  const [savedTraces, setSavedTraces] = useState<SavedTrace[]>([]);

  const fetchSavedTraces = useCallback(async () => {
    if (!userId) {
      setSavedTraces([]);
      return [];
    }

    try {
      const { data: tracesData, error: tracesError } = await supabase
        .from('traces')
        .select('*')
        .eq('user_id', userId);
      if (tracesError) throw tracesError;
      
      const traces = (tracesData || []).map(trace => ({
        id: trace.id,
        user_id: trace.user_id,
        project_name: trace.project_name || '',
        project_date: trace.project_date || new Date().toISOString().split("T")[0],
        form_size: trace.form_size ?? 0,
        observations: trace.observations || '',
        created_at: trace.created_at || new Date().toISOString(),
        basic_materials: (trace.basic_materials || []).map((m: any) => ({
          id: m.id, user_id: m.user_id || userId, name: m.name || '', description: m.description || '',
          functionDescriptions: m.function_descriptions || [], purchaseLinks: m.purchase_links || [],
          traceQuantity: m.trace_quantity ?? 0, traceUnit: m.trace_unit || 'kg',
          baseQuantity: m.base_quantity ?? 0, baseUnit: m.base_unit || 'kg',
          fullPrice: m.full_price ?? 0, calculatedCost: 0, type: m.type || 'materiaisBasicos',
          isDefault: m.is_default ?? false, is_deleted: m.is_deleted ?? false,
          created_at: m.created_at || new Date().toISOString(), updated_at: m.updated_at || new Date().toISOString(),
        })),
        aggregates: (trace.aggregates || []).map((m: any) => ({
          id: m.id, user_id: m.user_id || userId, name: m.name || '', description: m.description || '',
          functionDescriptions: m.function_descriptions || [], purchaseLinks: m.purchase_links || [],
          traceQuantity: m.trace_quantity ?? 0, traceUnit: m.trace_unit || 'kg',
          baseQuantity: m.base_quantity ?? 0, baseUnit: m.base_unit || 'kg',
          fullPrice: m.full_price ?? 0, calculatedCost: 0, type: m.type || 'materiaisBasicos',
          isDefault: m.is_default ?? false, is_deleted: m.is_deleted ?? false,
          created_at: m.created_at || new Date().toISOString(), updated_at: m.updated_at || new Date().toISOString(),
        })),
        additives: (trace.additives || []).map((m: any) => ({
          id: m.id, user_id: m.user_id || userId, name: m.name || '', description: m.description || '',
          functionDescriptions: m.function_descriptions || [], purchaseLinks: m.purchase_links || [],
          traceQuantity: m.trace_quantity ?? 0, traceUnit: m.trace_unit || 'kg',
          baseQuantity: m.base_quantity ?? 0, baseUnit: m.base_unit || 'kg',
          fullPrice: m.full_price ?? 0, calculatedCost: 0, type: m.type || 'materiaisBasicos',
          isDefault: m.is_default ?? false, is_deleted: m.is_deleted ?? false,
          created_at: m.created_at || new Date().toISOString(), updated_at: m.updated_at || new Date().toISOString(),
        })),
      })) as SavedTrace[];

      setSavedTraces(traces);
      return traces;
    } catch (error: any) {
      console.error("[useTraceData] Erro ao carregar traços salvos do usuário:", error.message);
      toast.error("Erro ao carregar traços salvos.");
      return [];
    }
  }, [userId]);

  const saveTraceToSupabase = useCallback(async (trace: Omit<SavedTrace, 'created_at'> & { id?: string }) => {
    console.log("[saveTraceToSupabase] Attempting to save trace to Supabase:", trace);
    if (!userId) {
      console.warn("[saveTraceToSupabase] No userId, cannot save trace.");
      throw new Error("User not authenticated.");
    }

    const isUpdating = trace.id && isUUID(trace.id);

    // Explicitly define the type of tracePayload to include 'created_at' as optional
    const tracePayload: Omit<SavedTrace, 'created_at'> & { id?: string; created_at?: string } = {
      ...trace,
      user_id: userId,
      created_at: new Date().toISOString(), // Sempre define created_at com a data atual
      observations: trace.observations || '',
    };

    let snakeCaseTrace = toSnakeCaseKeys(tracePayload);

    if (!isUpdating) {
      delete snakeCaseTrace.id;
      console.log("[saveTraceToSupabase] ID removed for new trace insert. Supabase will generate.");
    } else {
      snakeCaseTrace.id = trace.id;
      console.log("[saveTraceToSupabase] ID preserved for trace update:", snakeCaseTrace.id);
    }

    console.log("[saveTraceToSupabase] Final trace payload before Supabase call:", JSON.stringify(snakeCaseTrace, null, 2));

    const { data, error } = await supabase
      .from('traces')
      .upsert(snakeCaseTrace, { onConflict: 'id' })
      .select();

    if (error) {
      toast.error("Erro ao salvar traço.");
      console.error("[saveTraceToSupabase] Supabase save trace error:", error.message, error.details, error.hint, "Payload sent:", JSON.stringify(snakeCaseTrace, null, 2));
      throw new Error(error.message);
    } else if (data && data.length > 0) {
      console.log("[saveTraceToSupabase] Trace saved successfully (Supabase response):", data);
      return data[0] as SavedTrace;
    } else {
      console.warn("[saveTraceToSupabase] No data returned or no rows affected by save trace operation. Payload:", JSON.stringify(snakeCaseTrace, null, 2));
      toast.error("Falha ao salvar traço: Nenhuma alteração aplicada ou ID inválido.");
      throw new Error("No rows affected by save trace operation or invalid ID.");
    }
  }, [userId]);

  const deleteTraceFromSupabase = useCallback(async (traceId: string) => {
    if (!userId) {
      console.warn("[deleteTraceFromSupabase] No userId, cannot delete trace.");
      throw new Error("User not authenticated.");
    }
    console.log("[deleteTraceFromSupabase] Deleting trace from Supabase:", traceId);
    const { error } = await supabase.from('traces').delete().eq('id', traceId).eq('user_id', userId);
    if (error) {
      toast.error("Erro ao deletar traço salvo.");
      console.error("[deleteTraceFromSupabase] Supabase delete trace error:", error.message);
      throw new Error(error.message);
    } else {
      console.log("[deleteTraceFromSupabase] Trace deleted successfully:", traceId);
    }
  }, [userId]);

  return {
    savedTraces,
    setSavedTraces,
    fetchSavedTraces,
    saveTraceToSupabase,
    deleteTraceFromSupabase,
  };
};