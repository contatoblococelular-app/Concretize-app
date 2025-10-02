import { useCallback } from "react";
import { Material, CustomMaterial } from "@/types/materials";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { toast } from "sonner";
import { allDefaultMaterials } from "@/data/defaultMaterials"; // Import allDefaultMaterials

// Helper to generate unique IDs for brand new materials
const generateId = (name: string) => {
  const baseId = name.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '');
  return `${baseId}-${Date.now()}`; // Append timestamp for uniqueness
};

export const useMaterialActions = (state: ReturnType<typeof useCalculatorState>) => {
  const {
    userId,
    setBasicMaterials,
    setAggregates,
    setAdditives,
    setAllUserCustomMaterials,
    saveCustomMaterialToSupabase,
    deleteCustomMaterialFromSupabase,
    fetchUserData, // Import fetchUserData
    allUserCustomMaterials, // Also need this for softDeleteAndRemoveActiveItem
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
    updatedFields: Partial<Material>,
    editingMaterialSource: 'active' | 'default' | 'deletedCustom' | null // Keep this parameter
  ) => {
    if (!userId) {
      toast.error("Você precisa estar logado para salvar materiais.");
      return;
    }
    if (!editingMaterial) return;

    const finalMaterial: CustomMaterial = {
      ...editingMaterial,
      ...updatedFields,
      id: editingMaterial.id,
      user_id: userId,
      isDefault: false,
      is_deleted: false,
      created_at: (editingMaterial as CustomMaterial).created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await saveCustomMaterialToSupabase(finalMaterial);
    await fetchUserData(); // Refetch all data to ensure consistency

    toast.success(`Material "${finalMaterial.name}" atualizado com sucesso.`);

  }, [userId, fetchUserData, saveCustomMaterialToSupabase]);

  const softDeleteAndRemoveActiveItem = useCallback(async (materialId: string, materialType: Material['type']) => {
    if (!userId) {
      toast.error("Você precisa estar logado para gerenciar materiais.");
      return;
    }

    const materialToUpdate = allUserCustomMaterials.find(m => m.id === materialId);
    const isDefaultMaterial = allDefaultMaterials.some(m => m.id === materialId);

    if (materialToUpdate) { // It's a custom material (or a default material that was customized)
      const updatedMaterial: CustomMaterial = {
        ...materialToUpdate,
        is_deleted: true,
        updated_at: new Date().toISOString(),
      };
      await saveCustomMaterialToSupabase(updatedMaterial);
      // No need to update local allUserCustomMaterials here, fetchUserData will handle it
    } else if (isDefaultMaterial) { // It's a default material not yet customized
      const defaultMat = allDefaultMaterials.find(m => m.id === materialId);
      if (defaultMat) {
        const tombstone: CustomMaterial = {
          ...defaultMat,
          user_id: userId,
          isDefault: false, // It's now a user-managed "deleted" item
          is_deleted: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        await saveCustomMaterialToSupabase(tombstone);
        // No need to update local allUserCustomMaterials here, fetchUserData will handle it
      }
    } else {
      toast.error("Material não encontrado para exclusão.");
      return;
    }

    // After soft-deleting or creating tombstone, refetch all data
    await fetchUserData();
    toast.success(`Material desativado.`);
  }, [userId, allUserCustomMaterials, saveCustomMaterialToSupabase, fetchUserData]);

  const permanentlyDeleteItem = useCallback(async (materialId: string, materialType: Material['type']) => { // Changed signature
    if (!userId) {
      toast.error("Você precisa estar logado para excluir materiais.");
      return;
    }
    // Find the material name for the confirmation and toast
    const materialName = allUserCustomMaterials.find(m => m.id === materialId)?.name || 
                         allDefaultMaterials.find(m => m.id === materialId)?.name || 
                         "material";

    if (!window.confirm(`Tem certeza que deseja excluir "${materialName}" PERMANENTEMENTE? Esta ação não pode ser desfeita.`)) return;

    await deleteCustomMaterialFromSupabase(materialId); // Pass ID directly
    await fetchUserData(); // Refetch all data to ensure consistency

    toast.success(`Material "${materialName}" excluído permanentemente.`);
  }, [userId, allUserCustomMaterials, deleteCustomMaterialFromSupabase, fetchUserData]);

  return {
    toggleMaterialInActiveList, // Renamed
    handleMaterialValueChange,
    saveEditedMaterial,
    softDeleteAndRemoveActiveItem,
    permanentlyDeleteItem,
    generateId,
  };
};