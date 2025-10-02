import { useCallback } from "react";
import { Material, CustomMaterial, MaterialPayload } from "@/types/materials";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { toast } from "sonner";
import { allDefaultMaterials } from "@/data/defaultMaterials";

export const useMaterialActions = (state: ReturnType<typeof useCalculatorState>) => {
  const {
    userId,
    setBasicMaterials,
    setAggregates,
    setAdditives,
    setAllUserCustomMaterials,
    saveCustomMaterialToSupabase,
    deleteCustomMaterialFromSupabase,
    fetchUserData,
    allUserCustomMaterials,
  } = state;

  const toggleMaterialInActiveList = useCallback((material: Material) => {
    const toggleInList = (setter: React.Dispatch<React.SetStateAction<Material[]>>) => {
      setter(prevList => {
        const exists = prevList.some(item => item.id === material.id);
        if (exists) {
          toast.info(`"${material.name}" removido da lista de cálculo.`);
          return prevList.filter(item => item.id !== material.id);
        } else {
          toast.success(`"${material.name}" adicionado à lista de cálculo.`);
          return [...prevList, { ...material, calculatedCost: 0, proportion: '0.00%' }];
        }
      });
    };

    switch (material.type) {
      case 'materiaisBasicos':
        toggleInList(setBasicMaterials);
        break;
      case 'agregados':
        toggleInList(setAggregates);
        break;
      case 'aditivos':
        toggleInList(setAdditives);
        break;
    }
  }, [setBasicMaterials, setAggregates, setAdditives]);

  const handleMaterialValueChange = useCallback((type: Material['type'], id: string, newValue: number) => {
    const updateList = (prevList: Material[]) => prevList.map(item => item.id === id ? { ...item, traceQuantity: newValue } : item);
    if (type === 'materiaisBasicos') setBasicMaterials(updateList);
    else if (type === 'agregados') setAggregates(updateList);
    else if (type === 'aditivos') setAdditives(updateList);
  }, [setBasicMaterials, setAggregates, setAdditives]);

  const saveEditedMaterial = useCallback(async (
    editingMaterial: Material,
    updatedFields: Partial<MaterialPayload>,
    editingMaterialSource: 'active' | 'default' | 'deletedCustom' | null
  ) => {
    if (!userId) {
      toast.error("Você precisa estar logado para salvar materiais.");
      return;
    }
    if (!editingMaterial) return;

    const finalMaterial: MaterialPayload = {
      id: editingMaterial.id,
      user_id: userId,
      name: updatedFields.name ?? editingMaterial.name,
      description: updatedFields.description ?? editingMaterial.description,
      functionDescriptions: updatedFields.functionDescriptions ?? editingMaterial.functionDescriptions ?? [], // Garantido como array
      purchaseLinks: updatedFields.purchaseLinks ?? editingMaterial.purchaseLinks ?? [], // Garantido como array
      traceQuantity: updatedFields.traceQuantity ?? editingMaterial.traceQuantity,
      traceUnit: updatedFields.traceUnit ?? editingMaterial.traceUnit,
      baseQuantity: updatedFields.baseQuantity ?? editingMaterial.baseQuantity,
      baseUnit: updatedFields.baseUnit ?? editingMaterial.baseUnit,
      fullPrice: updatedFields.fullPrice ?? editingMaterial.fullPrice,
      type: updatedFields.type ?? editingMaterial.type,
      isDefault: false,
      is_deleted: false,
    };

    try {
      await saveCustomMaterialToSupabase(finalMaterial);
      await fetchUserData();
      toast.success(`Material "${finalMaterial.name}" atualizado com sucesso.`);
    } catch (error: any) {
      console.error("[useMaterialActions] saveEditedMaterial: Erro ao salvar material:", error.message || error);
      toast.error(`Erro ao salvar material: ${error.message || 'Erro desconhecido'}`);
    }
  }, [userId, fetchUserData, saveCustomMaterialToSupabase]);

  const softDeleteAndRemoveActiveItem = useCallback(async (materialId: string, materialType: Material['type']) => {
    if (!userId) {
      toast.error("Você precisa estar logado para gerenciar materiais.");
      return;
    }

    const materialToUpdate = allUserCustomMaterials.find(m => m.id === materialId);
    const isDefaultMaterial = allDefaultMaterials.some(m => m.id === materialId);

    try {
      if (materialToUpdate) {
        const updatedMaterial: MaterialPayload = {
          id: materialToUpdate.id,
          user_id: userId,
          name: materialToUpdate.name,
          description: materialToUpdate.description,
          functionDescriptions: materialToUpdate.functionDescriptions ?? [], // Garantido como array
          purchaseLinks: materialToUpdate.purchaseLinks ?? [], // Garantido como array
          traceQuantity: materialToUpdate.traceQuantity,
          traceUnit: materialToUpdate.traceUnit,
          baseQuantity: materialToUpdate.baseQuantity,
          baseUnit: materialToUpdate.baseUnit,
          fullPrice: materialToUpdate.fullPrice,
          type: materialToUpdate.type,
          isDefault: false,
          is_deleted: true,
          created_at: materialToUpdate.created_at,
          updated_at: new Date().toISOString(),
        };
        await saveCustomMaterialToSupabase(updatedMaterial);
      } else if (isDefaultMaterial) {
        const defaultMat = allDefaultMaterials.find(m => m.id === materialId);
        if (defaultMat) {
          const tombstone: MaterialPayload = {
            id: defaultMat.id,
            user_id: userId,
            name: defaultMat.name,
            description: defaultMat.description,
            functionDescriptions: defaultMat.functionDescriptions ?? [], // Garantido como array
            purchaseLinks: defaultMat.purchaseLinks ?? [], // Garantido como array
            traceQuantity: defaultMat.traceQuantity,
            traceUnit: defaultMat.traceUnit,
            baseQuantity: defaultMat.baseQuantity,
            baseUnit: defaultMat.baseUnit,
            fullPrice: defaultMat.fullPrice,
            type: defaultMat.type,
            isDefault: false,
            is_deleted: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          await saveCustomMaterialToSupabase(tombstone);
        }
      } else {
        toast.error("Material não encontrado para exclusão.");
        return;
      }

      await fetchUserData();
      toast.success(`Material desativado.`);
    } catch (error: any) {
      console.error("[useMaterialActions] softDeleteAndRemoveActiveItem: Erro ao desativar material:", error.message || error);
      toast.error(`Erro ao desativar material: ${error.message || 'Erro desconhecido'}`);
    }
  }, [userId, allUserCustomMaterials, saveCustomMaterialToSupabase, fetchUserData]);

  const permanentlyDeleteItem = useCallback(async (materialId: string, materialType: Material['type']) => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir materiais.");
      return;
    }
    const materialName = allUserCustomMaterials.find(m => m.id === materialId)?.name || 
                       allDefaultMaterials.find(m => m.id === materialId)?.name || 
                       "material";

    if (!window.confirm(`Tem certeza que deseja excluir "${materialName}" PERMANENTEMENTE? Esta ação não pode ser desfeita.`)) return;

    try {
      await deleteCustomMaterialFromSupabase(materialId);
      await fetchUserData();
      toast.success(`Material "${materialName}" excluído permanentemente.`);
    } catch (error: any) {
      console.error("[useMaterialActions] permanentlyDeleteItem: Erro ao excluir material permanentemente:", error.message || error);
      toast.error(`Erro ao excluir material permanentemente: ${error.message || 'Erro desconhecido'}`);
    }
  }, [userId, allUserCustomMaterials, deleteCustomMaterialFromSupabase, fetchUserData]);

  return {
    toggleMaterialInActiveList,
    handleMaterialValueChange,
    saveEditedMaterial,
    softDeleteAndRemoveActiveItem,
    permanentlyDeleteItem,
  };
};