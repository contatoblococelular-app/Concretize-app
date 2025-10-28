import { useCallback } from "react";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const useDeleteTrace = (calculatorState: ReturnType<typeof useCalculatorState>) => {
  const {
    userId,
    deleteTraceFromSupabase,
    fetchUserData,
  } = calculatorState;

  const deleteSavedTrace = useCallback(async (idToDelete: string) => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir traços.");
      return;
    }
    try {
      await deleteTraceFromSupabase(idToDelete);
      await fetchUserData();
      toast.success("Traço excluído com sucesso!");
    } catch (error: any) {
      console.error("Error deleting saved trace:", error.message);
      toast.error("Erro ao deletar traço.");
    }
  }, [userId, deleteTraceFromSupabase, fetchUserData]);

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
        await fetchUserData();
        toast.success("Todos os traços salvos foram excluídos.");
      } catch (error: any) {
        console.error("Erro ao excluir todos os traços:", error.message);
        toast.error("Erro ao excluir todos os traços.");
      }
    }
  }, [userId, fetchUserData]);

  return {
    deleteSavedTrace,
    clearAllSavedTraces,
  };
};