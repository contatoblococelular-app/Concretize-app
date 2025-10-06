import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useFormActions } from "./trace/useFormActions";
import { useSaveTrace } from "./trace/useSaveTrace";
import { useLoadTrace } from "./trace/useLoadTrace";
import { useDeleteTrace } from "./trace/useDeleteTrace";
import { useDefaultTraceActions } from "./trace/useDefaultTraceActions";
import { usePdfGeneration } from "./trace/usePdfGeneration";

export const useTraceManagement = () => {
  const calculatorState = useCalculatorState();

  const { resetForm } = useFormActions(calculatorState);
  const { saveTrace } = useSaveTrace(calculatorState, resetForm);
  const { loadTrace } = useLoadTrace(calculatorState);
  const { deleteSavedTrace, clearAllSavedTraces } = useDeleteTrace(calculatorState);
  const { setTraceAsDefault, saveCurrentTraceAsDefault } = useDefaultTraceActions(calculatorState);
  const { generatePDF } = usePdfGeneration(calculatorState);

  return {
    resetForm,
    saveTrace,
    loadTrace,
    deleteSavedTrace,
    clearAllSavedTraces,
    generatePDF,
    setTraceAsDefault,
    saveCurrentTraceAsDefault,
  };
};