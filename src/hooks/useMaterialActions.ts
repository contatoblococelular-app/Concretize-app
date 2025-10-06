import { useCallback } from "react";
import { Material, CustomMaterial, MaterialPayload } from "@/types/materials";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { toast } from "sonner";

const generateId = (name: string) => {
  const baseId = name.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '');
  return `${baseId}-${Date.now()}`;
};

export const useMaterialActions = (state: ReturnType<typeof useCalculatorState>) => {
  const {
    userId,
    setBasicMaterials,
    setAggregates,
    setAdditives,
    fetchUserData,
    saveCustomMaterialToSupabase,
    deleteCustomMaterialFromSupabase,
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
    updatedFields: Partial<Material>
  ) => {
    if (!userId) {
      toast.error("Você precisa estar logado para salvar materiais.");
      return;
    }
    if (!editingMaterial) {
      console.error("[saveEditedMaterial] editingMaterial is null or undefined. Aborting save.");
      toast.error("Erro: Material a ser editado não encontrado.");
      return;
    }

    const isNewCustomizationOfDefault = editingMaterial.isDefault && 
                                       !state.allUserCustomMaterials.some(m => 
                                           m.id === editingMaterial.id && 
                                           m.user_id === userId && 
                                           !m.is_deleted
                                       );

    const materialToSave: MaterialPayload = {
      user_id: userId, // Garantido que user_id está presente
      name: updatedFields.name ?? editingMaterial.name,
      description: updatedFields.description ?? editingMaterial.description,
      functionDescriptions: updatedFields.functionDescriptions ?? editingMaterial.functionDescriptions ?? [],
      purchaseLinks: updatedFields.purchaseLinks ?? editingMaterial.purchaseLinks ?? [],
      traceQuantity: updatedFields.traceQuantity ?? editingMaterial.traceQuantity,
      traceUnit: updatedFields.traceUnit ?? editingMaterial.traceUnit,
      baseQuantity: updatedFields.baseQuantity ?? editingMaterial.baseQuantity,
      baseUnit: updatedFields.baseUnit ?? editingMaterial.baseUnit,
      fullPrice: updatedFields.fullPrice ?? editingMaterial.fullPrice,
      type: updatedFields.type ?? editingMaterial.type,
      isDefault: updatedFields.isDefault ?? false, // Usar o valor de updatedFields
      is_deleted: updatedFields.is_deleted ?? false, // Usar o valor de updatedFields
      created_at: (editingMaterial as CustomMaterial).created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (isNewCustomizationOfDefault) {
      materialToSave.id = undefined;
    } else {
      materialToSave.id = editingMaterial.id;
    }

    console.log("[saveEditedMaterial] Material payload being sent to Supabase:", JSON.stringify(materialToSave, null, 2));

    try {
      await saveCustomMaterialToSupabase(materialToSave);
      await fetchUserData();
      
      const materialNameForToast = materialToSave.name || "Material";
      toast.success(`Material "${materialNameForToast}" atualizado com sucesso.`);
      
    } catch (error: any) {
      console.error("Error saving edited material:", error.message);
      toast.error("Erro ao salvar material editado.");
    }
  }, [userId, state.allUserCustomMaterials, fetchUserData, saveCustomMaterialToSupabase]);

  const softDeleteAndRemoveActiveItem = useCallback(async (material: MaterialPayload) => {
    if (!userId) {
      toast.error("Você precisa estar logado para gerenciar materiais.");
      return;
    }

    const materialToUpdate: MaterialPayload = {
      ...material,
      user_id: userId,
      isDefault: false,
      is_deleted: true,
      updated_at: new Date().toISOString(),
      created_at: material.created_at || new Date().toISOString(),
      functionDescriptions: material.functionDescriptions || [],
      purchaseLinks: material.purchaseLinks || [],
    };

    try {
      await saveCustomMaterialToSupabase(materialToUpdate);
      await fetchUserData();
      toast.success(`Material "${material.name}" desativado.`);
    } catch (error: any) {
      console.error("Error soft-deleting material:", error.message);
      toast.error("Erro ao desativar material.");
    }
  }, [userId, fetchUserData, saveCustomMaterialToSupabase]);

  const restoreMaterial = useCallback(async (material: CustomMaterial) => {
    if (!userId) {
      toast.error("Você precisa estar logado para restaurar materiais.");
      return;
    }
    const materialToRestore: MaterialPayload = {
      ...material,
      user_id: userId,
      is_deleted: false,
      updated_at: new Date().toISOString(),
    };
    try {
      await saveCustomMaterialToSupabase(materialToRestore);
      await fetchUserData();
      toast.success(`Material "${material.name}" restaurado com sucesso.`);
    } catch (error: any) {
      console.error("Error restoring material:", error.message);
      toast.error("Erro ao restaurar material.");
    }
  }, [userId, fetchUserData, saveCustomMaterialToSupabase]);

  const permanentlyDeleteItem = useCallback(async (material: MaterialPayload) => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir materiais.");
      return;
    }
    
    if (!window.confirm(`Tem certeza que deseja excluir "${material.name}" PERMANENTEMENTE? Esta ação não pode ser desfeita.`)) return;

    try {
      if (material.isDefault) {
        const tombstone: MaterialPayload = {
          ...material,
          id: material.id,
          user_id: userId,
          isDefault: false,
          is_deleted: true,
          created_at: material.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString(),
          functionDescriptions: material.functionDescriptions || [],
          purchaseLinks: material.purchaseLinks || [],
        };
        await saveCustomMaterialToSupabase(tombstone);
      } else {
        if (!material.id) {
          throw new Error("Material ID is missing for permanent deletion.");
        }
        await deleteCustomMaterialFromSupabase(material.id);
      }
      await fetchUserData();
      toast.success(`Material "${material.name}" excluído permanentemente.`);
    } catch (error: any) {
      console.error("Error permanently deleting material:", error.message);
      toast.error("Erro ao excluir material permanentemente.");
    }
  }, [userId, fetchUserData, saveCustomMaterialToSupabase, deleteCustomMaterialFromSupabase]);

  return {
    toggleMaterialInActiveList,
    handleMaterialValueChange,
    saveEditedMaterial,
    softDeleteAndRemoveActiveItem,
    permanentlyDeleteItem,
    restoreMaterial,
    generateId,
  };
};