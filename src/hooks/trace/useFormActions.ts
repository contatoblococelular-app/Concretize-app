import { useCallback } from "react";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { toast } from "sonner";

export const useFormActions = (calculatorState: ReturnType<typeof useCalculatorState>) => {
  const {
    setProjectName,
    setProjectDate,
    setFormSize,
    setObservations,
    setActiveBasicMaterials, // Corrigido para setActiveBasicMaterials
    setActiveAggregates,     // Corrigido para setActiveAggregates
    setActiveAdditives,      // Corrigido para setActiveAdditives
  } = calculatorState;

  const resetForm = useCallback(() => {
    console.log("[useFormActions] 🔄 Resetting form...");
    setProjectName("");
    setProjectDate(new Date().toISOString().split("T")[0]);
    setFormSize(21);
    setObservations("");
    setActiveBasicMaterials([]); // Corrigido
    setActiveAggregates([]);     // Corrigido
    setActiveAdditives([]);      // Corrigido
    toast.info("Formulário resetado.");
    console.log("[useFormActions] ✅ Form reset complete.");
  }, [setProjectName, setProjectDate, setFormSize, setObservations, setActiveBasicMaterials, setActiveAggregates, setActiveAdditives]);

  return {
    resetForm,
  };
};