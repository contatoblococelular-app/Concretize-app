import { useCallback } from "react";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { MaterialPayload, SavedTrace, CustomMaterial } from "@/types/materials";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useTraceData } from "../data/useTraceData"; // Importar useTraceData

export const useDefaultTraceActions = (calculatorState: ReturnType<typeof useCalculatorState>) => {
  const {
    userId,
    basicMaterials,
    aggregates,
    additives,
  } = calculatorState;

  const { fetchSavedTraces } = useTraceData(userId); // Usar useTraceData

  const setTraceAsDefault = useCallback(async (trace: SavedTrace) => {
    if (!userId) {
      toast.error("Você precisa estar logado para definir padrões.");
      return;
    }
    if (!window.confirm(`Deseja usar as quantidades do traço "${trace.project_name}" como os novos padrões para estes materiais?`)) {
      return;
    }

    const loadingToast = toast.loading("Atualizando seus padrões...");

    const allMaterialsFromTrace = [
      ...trace.basic_materials,
      ...trace.aggregates,
      ...trace.additives,
    ];

    const materialsToUpsert: MaterialPayload[] = allMaterialsFromTrace.map(material => ({
      ...material,
      user_id: userId,
      isDefault: false, // Custom materials are not default in the global library sense
      is_deleted: false,
      updated_at: new Date().toISOString(),
      created_at: material.created_at || new Date().toISOString(), // Usar o created_at existente ou gerar um novo
      functionDescriptions: material.functionDescriptions || [],
      purchaseLinks: material.purchaseLinks || [],
    }));

    try {
      await supabase.from('custom_materials').upsert(materialsToUpsert, { onConflict: 'id, user_id' });
      toast.dismiss(loadingToast);
      toast.success("Suas quantidades padrão foram atualizadas com sucesso!");
      await fetchSavedTraces(); // Atualiza a lista de traços salvos
    } catch (error: any) {
      toast.dismiss(loadingToast);
      console.error("Erro ao definir traço como padrão:", error.message);
      toast.error("Falha ao atualizar os padrões.");
    }
  }, [userId, fetchSavedTraces]);

  const saveCurrentTraceAsDefault = useCallback(async () => {
    if (!userId) {
      toast.error("Você precisa estar logado para salvar um traço padrão.");
      return;
    }
    const allCurrentMaterials = [...basicMaterials, ...aggregates, ...additives];
    if (allCurrentMaterials.length === 0) {
      toast.info("Adicione pelo menos um material ao cálculo para salvar como padrão.");
      return;
    }
    if (!window.confirm("Deseja salvar as quantidades atuais como seus novos padrões para os materiais listados?")) {
      return;
    }

    const loadingToast = toast.loading("Salvando seu traço padrão...");

    const materialsToUpsert: MaterialPayload[] = allCurrentMaterials.map(material => ({
      ...material,
      user_id: userId,
      isDefault: false, // Custom materials are not default in the global library sense
      is_deleted: false,
      updated_at: new Date().toISOString(),
      created_at: material.created_at || new Date().toISOString(), // Usar o created_at existente ou gerar um novo
      functionDescriptions: material.functionDescriptions || [],
      purchaseLinks: material.purchaseLinks || [],
    }));

    try {
      await supabase.from('custom_materials').upsert(materialsToUpsert, { onConflict: 'id, user_id' });
      toast.dismiss(loadingToast);
      toast.success("Seu traço padrão foi salvo com sucesso!");
      await fetchSavedTraces(); // Atualiza a lista de traços salvos
    } catch (error: any) {
      toast.dismiss(loadingToast);
      console.error("Erro ao salvar traço padrão:", error.message);
      toast.error("Falha ao salvar o traço padrão.");
    }
  }, [userId, basicMaterials, aggregates, additives, fetchSavedTraces]);

  return {
    setTraceAsDefault,
    saveCurrentTraceAsDefault,
  };
};