import { useCallback } from "react";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { toast } from "sonner";

export const useFormActions = (calculatorState: ReturnType<typeof useCalculatorState>) => {
  const {
    setProjectId, // Adicionado
    setProjectName,
    setProjectDate,
    setFormSize,
    setObservations,
    setActiveBasicMaterials,
    setActiveAggregates,
    setActiveAdditives,
  } = calculatorState;

  const resetForm = useCallback(() => {
    console.log("[useFormActions] 🔄 Resetting form...");
    setProjectId(null); // Resetar o ID do projeto
    setProjectName("");
    setProjectDate(new Date().toISOString().split("T")[0]);
    setFormSize(21);
    setObservations("");
    setActiveBasicMaterials([]);
    setActiveAggregates([]);
    setActiveAdditives([]);
    toast.info("Formulário resetado.");
    console.log("[useFormActions] ✅ Form reset complete.");
  }, [setProjectId, setProjectName, setProjectDate, setFormSize, setObservations, setActiveBasicMaterials, setActiveAggregates, setActiveAdditives]);

  return {
    resetForm,
  };
};