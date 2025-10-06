import { useCallback } from "react";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { toast } from "sonner";
import { useTraceData } from "../data/useTraceData"; // Importar useTraceData

export const useSaveTrace = (calculatorState: ReturnType<typeof useCalculatorState>, resetForm: () => void) => {
  const {
    userId,
    projectName,
    projectDate,
    formSize,
    observations,
    basicMaterials,
    aggregates,
    additives,
    projectId, // Usar projectId do contexto
  } = calculatorState;

  const { savedTraces, saveTraceToSupabase, fetchSavedTraces } = useTraceData(userId); // Usar useTraceData

  const saveTrace = useCallback(async () => {
    if (!userId) {
      toast.error("Você precisa estar logado para salvar um traço.");
      return;
    }
    if (!projectName.trim()) {
      toast.error("Por favor, insira um nome para o projeto antes de salvar.");
      return;
    }

    const existingTrace = savedTraces.find(trace =>
      trace.project_name.toLowerCase() === projectName.trim().toLowerCase() &&
      trace.id !== projectId // Excluir o próprio projeto se estiver sendo atualizado
    );

    if (existingTrace) {
      if (!window.confirm(`Já existe um traço com o nome "${projectName}". Deseja sobrescrevê-lo?`)) {
        return;
      }
    }

    const traceData = {
      id: projectId, // Usar projectId do contexto para update
      user_id: userId,
      project_name: projectName.trim(),
      project_date: projectDate,
      form_size: formSize,
      basic_materials: basicMaterials,
      aggregates: aggregates,
      additives: additives,
      observations: observations.trim(),
    };

    try {
      const savedTrace = await saveTraceToSupabase(traceData);
      if (savedTrace) {
        await fetchSavedTraces(); // Atualiza a lista de traços salvos
        resetForm();
      }
    } catch (error: any) {
      console.error("Error saving trace:", error.message);
      toast.error("Erro ao salvar traço.");
    }
  }, [userId, projectName, projectDate, formSize, observations, basicMaterials, aggregates, additives, projectId, savedTraces, saveTraceToSupabase, fetchSavedTraces, resetForm]);

  return {
    saveTrace,
  };
};