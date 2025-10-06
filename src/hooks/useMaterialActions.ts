import { useCalculatorState } from "@/contexts/CalculatorContext";
import { supabase } from "@/integrations/supabase/client";
import { Material } from "@/types/materials";
import { toast } from "sonner";

export const useMaterialActions = (calculatorState: ReturnType<typeof useCalculatorState>) => {
  const {
    setAllUserCustomMaterials,
    userId,
    deleteCustomMaterialFromSupabase,
    activeBasicMaterials, setActiveBasicMaterials,
    activeAggregates, setActiveAggregates,
    activeAdditives, setActiveAdditives,
  } = calculatorState;

  const toggleMaterialInActiveList = (material: Material) => {
    const categorySetter =
      material.type === 'materiaisBasicos' ? setActiveBasicMaterials :
      material.type === 'agregados' ? setActiveAggregates :
      setActiveAdditives;

    const currentActiveList =
      material.type === 'materiaisBasicos' ? activeBasicMaterials :
      material.type === 'agregados' ? activeAggregates :
      activeAdditives;

    if (currentActiveList.some(m => m.id === material.id)) {
      // Remove from active list
      categorySetter(prev => prev.filter(m => m.id !== material.id));
      toast.info(`"${material.name}" removido do traço.`);
    } else {
      // Add to active list
      categorySetter(prev => [...prev, { ...material, traceQuantity: material.traceQuantity || 0 }]);
      toast.success(`"${material.name}" adicionado ao traço.`);
    }
  };

  const handleMaterialValueChange = (type: Material['type'], id: string, newValue: number) => {
    const setter =
      type === 'materiaisBasicos' ? setActiveBasicMaterials :
      type === 'agregados' ? setActiveAggregates :
      setActiveAdditives;

    setter(prev =>
      prev.map(item =>
        item.id === id ? { ...item, traceQuantity: newValue } : item
      )
    );
  };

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
      
      // Remove from active calculator lists if present
      setActiveBasicMaterials(prev => prev.filter(m => m.id !== material.id));
      setActiveAggregates(prev => prev.filter(m => m.id !== material.id));
      setActiveAdditives(prev => prev.filter(m => m.id !== material.id));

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
      // Also remove from active calculator lists if present
      setActiveBasicMaterials(prev => prev.filter(m => m.id !== material.id));
      setActiveAggregates(prev => prev.filter(m => m.id !== material.id));
      setActiveAdditives(prev => prev.filter(m => m.id !== material.id));

      toast.success("Material excluído permanentemente!");
    } catch (err: any) {
      console.error("Erro inesperado ao excluir permanentemente material:", err);
      toast.error(`Ocorreu um erro inesperado ao excluir o material: ${err.message || 'Erro desconhecido'}`);
    }
  };

  const handleDeselectAllMaterials = () => {
    setActiveBasicMaterials([]);
    setActiveAggregates([]);
    setActiveAdditives([]);
    toast.info("Todos os materiais foram desmarcados da calculadora.");
  };

  return {
    toggleMaterialInActiveList,
    handleMaterialValueChange,
    softDeleteAndRemoveActiveItem,
    restoreMaterial,
    permanentlyDeleteItem,
    handleDeselectAllMaterials,
  };
};