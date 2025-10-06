import { useCallback } from "react";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { toast } from "sonner";

export const useFormActions = (calculatorState: ReturnType<typeof useCalculatorState>) => {
  const {
    setProjectName,
    setProjectDate,
    setFormSize,
    setObservations,
    setBasicMaterials,
    setAggregates,
    setAdditives,
  } = calculatorState;

  const resetForm = useCallback(() => {
    console.log("[useFormActions] 🔄 Resetting form...");
    setProjectName("");
    setProjectDate(new Date().toISOString().split("T")[0]);
    setFormSize(21);
    setObservations("");
    setBasicMaterials([]);
    setAggregates([]);
    setAdditives([]);
    toast.info("Formulário resetado.");
    console.log("[useFormActions] ✅ Form reset complete.");
  }, [setProjectName, setProjectDate, setFormSize, setObservations, setBasicMaterials, setAggregates, setAdditives]);

  return {
    resetForm,
  };
};