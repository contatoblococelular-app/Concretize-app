import { useCallback } from "react";
import { Material, CustomMaterial, MaterialPayload } from "@/types/materials"; // Import MaterialPayload
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { toast } from "sonner";
import { allDefaultMaterials } from "@/data/defaultMaterials"; // Import allDefaultMaterials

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
    updatedFields: Partial<MaterialPayload>, // Updated type to Partial<MaterialPayload>
    editingMaterialSource: 'active' | 'default' | 'deletedCustom' | null
  ) => {
    if (!userId) {
      toast.error("Você precisa estar logado para salvar materiais.");
      return;
    }
    if (!editingMaterial) return;

    const finalMaterial: MaterialPayload = {
      id: editingMaterial.id, // ID is always present for an existing material
      user_id: userId,
      name: updatedFields.name ?? editingMaterial.name,
      description: updatedFields.description ?? editingMaterial.description,
      functionDescriptions: updatedFields.functionDescriptions ?? editingMaterial.functionDescriptions,
      purchaseLinks: updatedFields.purchaseLinks ?? editingMaterial.purchaseLinks,
      traceQuantity: updatedFields.traceQuantity ?? editingMaterial.traceQuantity,
      traceUnit: updatedFields.traceUnit ?? editingMaterial.traceUnit,
      baseQuantity: updatedFields.baseQuantity ?? editingMaterial.baseQuantity,
      baseUnit: updatedFields.baseUnit ?? editingMaterial.baseUnit,
      fullPrice: updatedFields.fullPrice ?? editingMaterial.fullPrice,
      type: updatedFields.type ?? editingMaterial.type,
      isDefault: false, // User-edited material is never default
      is_deleted: false, // Editing implies it's active
      // created_at and updated_at will be handled by Supabase upsert defaults if not provided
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
      const updatedMaterial: MaterialPayload = { // Use MaterialPayload
        id: materialToUpdate.id,
        user_id: userId,
        name: materialToUpdate.name,
        description: materialToUpdate.description,
        functionDescriptions: materialToUpdate.functionDescriptions,
        purchaseLinks: materialToUpdate.purchaseLinks,
        traceQuantity: materialToUpdate.traceQuantity,
        traceUnit: materialToUpdate.traceUnit,
        baseQuantity: materialToUpdate.baseQuantity,
        baseUnit: materialToUpdate.baseUnit,
        fullPrice: materialToUpdate.fullPrice,
        type: materialToUpdate.type,
        isDefault: false, // It's now a user-managed "deleted" item
        is_deleted: true,
        created_at: materialToUpdate.created_at,
        updated_at: new Date().toISOString(),
      };
      await saveCustomMaterialToSupabase(updatedMaterial);
      // No need to update local allUserCustomMaterials here, fetchUserData will handle it
    } else if (isDefaultMaterial) { // It's a default material not yet customized
      const defaultMat = allDefaultMaterials.find(m => m.id === materialId);
      if (defaultMat) {
        const tombstone: MaterialPayload = { // Use MaterialPayload
          id: defaultMat.id,
          user_id: userId,
          name: defaultMat.name,
          description: defaultMat.description,
          functionDescriptions: defaultMat.functionDescriptions,
          purchaseLinks: defaultMat.purchaseLinks,
          traceQuantity: defaultMat.traceQuantity,
          traceUnit: defaultMat.traceUnit,
          baseQuantity: defaultMat.baseQuantity,
          baseUnit: defaultMat.baseUnit,
          fullPrice: defaultMat.fullPrice,
          type: defaultMat.type,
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
  };
};