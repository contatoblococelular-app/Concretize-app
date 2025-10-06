import { useCalculatorState } from "@/contexts/CalculatorContext";
import { supabase } from "@/integrations/supabase/client";
import { Material } from "@/types/materials";
import { toast } from "sonner";

export const useMaterialActions = (calculatorState: ReturnType<typeof useCalculatorState>) => {
  const { setAllUserCustomMaterials, userId, deleteCustomMaterialFromSupabase } = calculatorState;

  const softDeleteAndRemoveActiveItem = async (material: Material) => {
    if (!userId) {
      toast.error("Erro: Usuário não autenticado. Por favor, faça login novamente.");
      return;
    }

    try {
      // Realiza a operação de 'soft delete' (marcar como excluído)
      const { error } = await supabase
        .from('custom_materials')
        .update({ is_deleted: true, updated_at: new Date().toISOString() })
        .eq('id', material.id)
        .eq('user_id', userId); // Essencial para a segurança de linha (RLS)

      if (error) {
        console.error("Erro ao desativar material no Supabase:", error);
        toast.error(`Falha ao desativar material: ${error.message}`);
        return;
      }

      // Atualiza o estado local para refletir a mudança
      setAllUserCustomMaterials(prev =>
        prev.map(m => (m.id === material.id ? { ...m, is_deleted: true } : m))
      );
      toast.success("Material desativado com sucesso!");
    } catch (err) {
      console.error("Erro inesperado ao desativar material:", err);
      toast.error("Ocorreu um erro inesperado ao desativar o material.");
    }
  };

  const restoreMaterial = async (material: Material) => {
    if (!userId) {
      toast.error("Erro: Usuário não autenticado. Por favor, faça login novamente.");
      return;
    }

    try {
      const { error } = await supabase
        .from('custom_materials')
        .update({ is_deleted: false, updated_at: new Date().toISOString() })
        .eq('id', material.id)
        .eq('user_id', userId); // Essencial para a segurança de linha (RLS)

      if (error) {
        console.error("Erro ao restaurar material no Supabase:", error);
        toast.error(`Falha ao restaurar material: ${error.message}`);
        return;
      }

      setAllUserCustomMaterials(prev =>
        prev.map(m => (m.id === material.id ? { ...m, is_deleted: false } : m))
      );
      toast.success("Material restaurado com sucesso!");
    } catch (err) {
      console.error("Erro inesperado ao restaurar material:", err);
      toast.error("Ocorreu um erro inesperado ao restaurar o material.");
    }
  };

  const permanentlyDeleteItem = async (material: Material) => {
    if (!userId) {
      toast.error("Erro: Usuário não autenticado. Por favor, faça login novamente.");
      return;
    }

    if (!window.confirm(`Tem certeza que deseja EXCLUIR PERMANENTEMENTE o material "${material.name}"? Esta ação é irreversível.`)) {
      return;
    }

    try {
      await deleteCustomMaterialFromSupabase(material.id);

      setAllUserCustomMaterials(prev => prev.filter(m => m.id !== material.id));
      toast.success("Material excluído permanentemente!");
    } catch (err: any) {
      console.error("Erro inesperado ao excluir permanentemente material:", err);
      toast.error(`Ocorreu um erro inesperado ao excluir o material: ${err.message || 'Erro desconhecido'}`);
    }
  };

  return {
    softDeleteAndRemoveActiveItem,
    restoreMaterial,
    permanentlyDeleteItem,
  };
};