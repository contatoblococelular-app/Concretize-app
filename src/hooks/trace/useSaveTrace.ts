import { useCallback } from "react";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { toast } from "sonner";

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
    savedTraces,
    saveTraceToSupabase,
    fetchUserData,
  } = calculatorState;

  const saveTrace = useCallback(async () => {
    if (!userId) {
      toast.error("Você precisa estar logado para salvar um traço.");
      return;
    }
    if (!projectName.trim()) {
      toast.error("Por favor, insira um nome para o projeto antes de salvar.");
      return;
    }

    const existingTrace = savedTraces.find(trace => trace.project_name.toLowerCase() === projectName.trim().toLowerCase());

    if (existingTrace) {
      if (!window.confirm(`Já existe um traço com o nome "${projectName}". Deseja sobrescrevê-lo?`)) {
        return;
      }
    }

    const traceData = {
      id: existingTrace?.id,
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
        await fetchUserData();
        resetForm();
      }
    } catch (error: any) {
      console.error("Error saving trace:", error.message);
      toast.error("Erro ao salvar traço.");
    }
  }, [userId, projectName, projectDate, formSize, observations, basicMaterials, aggregates, additives, savedTraces, saveTraceToSupabase, fetchUserData, resetForm]);

  return {
    saveTrace,
  };
};