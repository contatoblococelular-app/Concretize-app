import { useCallback } from "react";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useTraceData } from "../data/useTraceData"; // Importar useTraceData

export const useDeleteTrace = (calculatorState: ReturnType<typeof useCalculatorState>) => {
  const {
    userId,
  } = calculatorState;

  const { deleteTraceFromSupabase, fetchSavedTraces } = useTraceData(userId); // Usar useTraceData

  const deleteSavedTrace = useCallback(async (idToDelete: string) => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir traços.");
      return;
    }
    try {
      await deleteTraceFromSupabase(idToDelete);
      await fetchSavedTraces(); // Atualiza a lista de traços salvos
      toast.success("Traço excluído com sucesso!");
    } catch (error: any) {
      console.error("Error deleting saved trace:", error.message);
      toast.error("Erro ao deletar traço.");
    }
  }, [userId, deleteTraceFromSupabase, fetchSavedTraces]);

  const clearAllSavedTraces = useCallback(async () => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir todos os traços.");
      return;
    }
    if (window.confirm("Tem certeza que deseja excluir TODOS os traços salvos? Esta ação é irreversível.")) {
      try {
        const { error } = await supabase
          .from('traces')
          .delete()
          .eq('user_id', userId);

        if (error) {
          throw error;
        }
        await fetchSavedTraces(); // Atualiza a lista de traços salvos
        toast.success("Todos os traços salvos foram excluídos.");
      } catch (error: any) {
        console.error("Erro ao excluir todos os traços:", error.message);
        toast.error("Erro ao excluir todos os traços.");
      }
    }
  }, [userId, fetchSavedTraces]);

  return {
    deleteSavedTrace,
    clearAllSavedTraces,
  };
};