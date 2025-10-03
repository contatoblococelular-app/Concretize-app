import { useCallback } from "react";
import { Material, CustomMaterial, MaterialPayload } from "@/types/materials";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { toast } from "sonner";

// Helper to generate unique IDs for brand new materials (no longer used for Supabase inserts, but kept for reference if needed)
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
    fetchUserData, // Import fetchUserData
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

    // Check if this is a default material being customized for the first time by this user
    // We only consider ACTIVE custom materials (not soft-deleted ones)
    const isNewCustomizationOfDefault = editingMaterial.isDefault && 
                                       !state.allUserCustomMaterials.some(m => 
                                           m.id === editingMaterial.id && 
                                           m.user_id === userId && 
                                           !m.is_deleted // Crucial: only check for active custom versions
                                       );

    // Construct the final material payload, ensuring updatedFields take precedence
    const materialToSave: MaterialPayload = {
      user_id: userId,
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
      isDefault: false, // User-edited materials are always custom, not default
      is_deleted: false, // Ensure it's not marked as deleted
      created_at: (editingMaterial as CustomMaterial).created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    console.log("[saveEditedMaterial] Original editingMaterial.id:", editingMaterial.id);
    console.log("[saveEditedMaterial] isNewCustomizationOfDefault:", isNewCustomizationOfDefault);
    console.log("[saveEditedMaterial] materialToSave.functionDescriptions before ID logic:", materialToSave.functionDescriptions);

    // Crucial: Handle ID based on whether it's a new customization or an update to an existing custom material
    if (isNewCustomizationOfDefault) {
      // If it's a new customization of a default material, we need Supabase to generate a new ID.
      // So, we explicitly set the ID to undefined.
      materialToSave.id = undefined;
      console.log("[saveEditedMaterial] New customization of default: materialToSave.id set to undefined.");
    } else {
      // If it's an existing custom material (or a default material that already has a custom version for this user),
      // we use its existing ID for the upsert operation.
      materialToSave.id = editingMaterial.id;
      console.log("[saveEditedMaterial] Existing custom material or update: materialToSave.id set to:", materialToSave.id);
    }

    try {
      await saveCustomMaterialToSupabase(materialToSave);
      await fetchUserData(); // Refetch all data to ensure consistency
      console.log("[saveEditedMaterial] Successfully saved material. Details:", { editingMaterialId: editingMaterial.id, materialToSaveName: materialToSave.name }); // NEW LOG
      
      // Defensive check for materialToSave before using its name
      console.log("[saveEditedMaterial] Debugging toast: materialToSave content:", materialToSave); // Added debug log
      if (materialToSave && materialToSave.name) {
        toast.success(`Material "${materialToSave.name}" atualizado com sucesso.`);
      } else {
        console.error("[saveEditedMaterial] materialToSave or materialToSave.name is undefined/null when trying to show success toast:", materialToSave);
        toast.success("Material atualizado com sucesso (nome não disponível para toast).");
      }
    } catch (error: any) {
      console.error("Error saving edited material:", error.message);
      toast.error("Erro ao salvar material editado.");
    }
  }, [userId, editingMaterial, state.allUserCustomMaterials, fetchUserData, saveCustomMaterialToSupabase]);

  const softDeleteAndRemoveActiveItem = useCallback(async (material: MaterialPayload) => {
    if (!userId) {
      toast.error("Você precisa estar logado para gerenciar materiais.");
      return;
    }

    const materialToUpdate: MaterialPayload = {
      ...material,
      user_id: userId,
      isDefault: false, // It's now a user-managed "deleted" item
      is_deleted: true,
      updated_at: new Date().toISOString(),
      created_at: material.created_at || new Date().toISOString(), // Preserve original creation date if exists
      functionDescriptions: material.functionDescriptions || [],
      purchaseLinks: material.purchaseLinks || [],
    };

    try {
      await saveCustomMaterialToSupabase(materialToUpdate);
      await fetchUserData(); // Refetch all data to ensure consistency
      toast.success(`Material "${material.name}" desativado.`);
    } catch (error: any) {
      console.error("Error soft-deleting material:", error.message);
      toast.error("Erro ao desativar material.");
    }
  }, [userId, fetchUserData, saveCustomMaterialToSupabase]);

  const permanentlyDeleteItem = useCallback(async (material: MaterialPayload) => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir materiais.");
      return;
    }
    
    if (!window.confirm(`Tem certeza que deseja excluir "${material.name}" PERMANENTEMENTE? Esta ação não pode ser desfeita.`)) return;

    try {
      if (material.isDefault) { // If it was a default material, we "tombstone" it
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
      } else { // If it was a custom material, delete it from DB
        if (!material.id) {
          throw new Error("Material ID is missing for permanent deletion.");
        }
        await deleteCustomMaterialFromSupabase(material.id);
      }
      await fetchUserData(); // Refetch all data to ensure consistency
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
    generateId,
  };
};