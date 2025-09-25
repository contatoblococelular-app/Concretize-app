import { useCallback } from "react";
import { Material, CustomMaterial } from "@/types/materials";
import { useCalculatorState } from "./useCalculatorState";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

// Helper to generate unique IDs (now just a simple timestamp-based ID)
const generateId = (name: string) => {
  const baseId = name.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '');
  return `${baseId}-${Date.now()}`; // Append timestamp for uniqueness
};

export const useMaterialActions = (state: ReturnType<typeof useCalculatorState>) => {
  const {
    userId,
    basicMaterials,
    aggregates,
    additives,
    setBasicMaterials,
    setAggregates,
    setAdditives,
    activeMaterialIds,
    allUserCustomMaterials,
    setAllUserCustomMaterials,
    saveCustomMaterialToSupabase,
    deleteCustomMaterialFromSupabase,
  } = state;

  const handleAddMaterial = useCallback(async (materialToAdd: Material) => {
    if (!userId) {
      toast.error("Você precisa estar logado para adicionar materiais.");
      return;
    }

    if (activeMaterialIds.has(materialToAdd.id)) {
      toast.info(`${materialToAdd.name} já está na sua lista ativa.`);
      return;
    }

    let materialToActivate: Material = { ...materialToAdd };

    const existingCustomMaterial = allUserCustomMaterials.find(m => m.id === materialToAdd.id);

    if (existingCustomMaterial && existingCustomMaterial.is_deleted) {
      // Restore a soft-deleted custom material
      const updatedMaterial = { ...existingCustomMaterial, is_deleted: false, updated_at: new Date().toISOString() };
      setAllUserCustomMaterials(prev => prev.map(m => m.id === materialToAdd.id ? updatedMaterial : m));
      await saveCustomMaterialToSupabase(updatedMaterial);
      materialToActivate = updatedMaterial;
      toast.success(`Material "${materialToActivate.name}" restaurado!`);
    } else if (!materialToAdd.isDefault && !existingCustomMaterial) {
      // This case should ideally not happen if new custom materials are added via modal first
      // But as a fallback, if a non-default material without existing custom entry is passed, treat as new
      const newCustom: CustomMaterial = {
        ...materialToAdd,
        id: materialToAdd.id, // Should already have an ID from generateId in modal
        user_id: userId,
        isDefault: false,
        is_deleted: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setAllUserCustomMaterials(prev => [...prev, newCustom]);
      await saveCustomMaterialToSupabase(newCustom);
      materialToActivate = newCustom;
      toast.success(`Material "${materialToActivate.name}" adicionado!`);
    } else if (materialToAdd.isDefault && existingCustomMaterial && !existingCustomMaterial.is_deleted) {
      // This means a default material was edited and saved as custom,
      // and now we're trying to add the *original default* again.
      // Or, it's a default material that was never customized.
      // We just add it to the active list.
      materialToActivate = materialToAdd; // Use the original default
    } else if (materialToAdd.isDefault && !existingCustomMaterial) {
      // Adding a default material that was never customized
      materialToActivate = materialToAdd;
    }


    const addToList = (prevList: Material[]) => {
      if (!prevList.some(item => item.id === materialToActivate.id)) {
        return [...prevList, { ...materialToActivate, traceQuantity: materialToActivate.baseQuantity, traceUnit: materialToActivate.baseUnit, proportion: '0.00%', calculatedCost: 0 }];
      }
      return prevList;
    };

    if (materialToActivate.type === 'materiaisBasicos') {
      setBasicMaterials(prev => addToList(prev));
    } else if (materialToActivate.type === 'agregados') {
      setAggregates(prev => addToList(prev));
    } else if (materialToActivate.type === 'aditivos') {
      setAdditives(prev => addToList(prev));
    }
    toast.success(`"${materialToActivate.name}" adicionado à lista ativa.`);
  }, [userId, activeMaterialIds, allUserCustomMaterials, setAllUserCustomMaterials, saveCustomMaterialToSupabase, setBasicMaterials, setAggregates, setAdditives]);

  const removeItem = useCallback(async (idToRemove: string, type: Material['type']) => {
    console.log("[removeItem] 🚀 Iniciando remoção para ID:", idToRemove, "Tipo:", type);
    if (!userId) {
      toast.error("Você precisa estar logado para remover materiais.");
      return;
    }

    let itemToRemove: Material | undefined;
    let updatedList: Material[] = [];

    // Find the item and prepare the updated list synchronously
    if (type === 'materiaisBasicos') {
      itemToRemove = basicMaterials.find(item => item.id === idToRemove);
      updatedList = basicMaterials.filter(item => item.id !== idToRemove);
    } else if (type === 'agregados') {
      itemToRemove = aggregates.find(item => item.id === idToRemove);
      updatedList = aggregates.filter(item => item.id !== idToRemove);
    } else if (type === 'aditivos') {
      itemToRemove = additives.find(item => item.id === idToRemove);
      updatedList = additives.filter(item => item.id !== idToRemove);
    }

    if (!itemToRemove) {
      console.warn(`[removeItem] ⚠️ Item com ID ${idToRemove} não encontrado em ${type}.`);
      return;
    }

    console.log("[removeItem] Item encontrado:", itemToRemove);
    console.log("[removeItem] É material padrão?", itemToRemove.isDefault);

    if (!itemToRemove.isDefault) {
      console.log("[removeItem] 🗑️ Soft deletando material personalizado:", itemToRemove.name);
      
      // Encontrar o material na lista completa de materiais personalizados do usuário
      const foundInAllCustom = allUserCustomMaterials.find(m => m.id === itemToRemove.id);
      console.log("[removeItem] Material encontrado em allUserCustomMaterials antes da atualização:", foundInAllCustom);

      if (foundInAllCustom) {
        // Soft delete custom material
        const updatedMaterial = { ...foundInAllCustom, is_deleted: true, updated_at: new Date().toISOString() } as CustomMaterial;
        setAllUserCustomMaterials(prev => {
          const newState = prev.map(m => m.id === itemToRemove.id ? updatedMaterial : m);
          console.log("[removeItem] allUserCustomMaterials após soft delete (newState):", newState); // NOVO LOG AQUI
          return newState;
        });
        await saveCustomMaterialToSupabase(updatedMaterial); // Await Supabase call
        toast.info(`Material "${itemToRemove.name}" movido para excluídos.`);
      } else {
        console.warn(`[removeItem] ⚠️ Material personalizado com ID ${idToRemove} não encontrado em allUserCustomMaterials para soft delete.`);
        toast.error(`Erro ao mover "${itemToRemove.name}" para excluídos. Material não encontrado.`);
      }
    } else {
      console.log("[removeItem] ❌ Removendo material padrão da lista ativa:", itemToRemove.name);
      toast.info(`Material "${itemToRemove.name}" removido da lista ativa.`);
    }

    // Update the state with the filtered list
    if (type === 'materiaisBasicos') {
      setBasicMaterials(updatedList);
    } else if (type === 'agregados') {
      setAggregates(updatedList);
    } else if (type === 'aditivos') {
      setAdditives(updatedList);
    }
    console.log("[removeItem] ✅ Remoção concluída para ID:", idToRemove);
  }, [userId, basicMaterials, aggregates, additives, setBasicMaterials, setAggregates, setAdditives, allUserCustomMaterials, setAllUserCustomMaterials, saveCustomMaterialToSupabase]);

  const restoreCustomItem = useCallback(async (idToRestore: string) => {
    if (!userId) {
      toast.error("Você precisa estar logado para restaurar materiais.");
      return;
    }
    const restoredMaterial = allUserCustomMaterials.find(m => m.id === idToRestore);
    if (restoredMaterial) {
      const updatedMaterial = { ...restoredMaterial, is_deleted: false, updated_at: new Date().toISOString() };
      setAllUserCustomMaterials(prev => prev.map(m => m.id === idToRestore ? updatedMaterial : m));
      await saveCustomMaterialToSupabase(updatedMaterial);
      toast.success(`Material "${restoredMaterial.name}" restaurado!`);
      handleAddMaterial(updatedMaterial); // Add back to active list
    }
  }, [userId, allUserCustomMaterials, setAllUserCustomMaterials, saveCustomMaterialToSupabase, handleAddMaterial]);

  const permanentlyDeleteCustomItem = useCallback(async (idToRemove: string) => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir materiais permanentemente.");
      return;
    }
    if (!window.confirm("Tem certeza que deseja excluir este material PERMANENTEMENTE? Esta ação é irreversível.")) {
      return;
    }
    setAllUserCustomMaterials(prev => prev.filter(item => item.id !== idToRemove));
    await deleteCustomMaterialFromSupabase(idToRemove);
    toast.success("Material excluído permanentemente.");
  }, [userId, setAllUserCustomMaterials, deleteCustomMaterialFromSupabase]);

  const handleMaterialValueChange = useCallback((type: Material['type'], id: string, newValue: number) => {
    const updateList = (prevList: Material[]) => prevList.map(item => item.id === id ? { ...item, traceQuantity: newValue } : item);

    if (type === 'materiaisBasicos') {
      setBasicMaterials(updateList);
    } else if (type === 'agregados') {
      setAggregates(updateList);
    } else if (type === 'aditivos') {
      setAdditives(updateList);
    }
  }, [setBasicMaterials, setAggregates, setAdditives]);

  const saveEditedMaterial = useCallback(async (
    editingMaterial: Material,
    updatedFields: Partial<Material>,
    editingMaterialSource: 'active' | 'default' | 'deletedCustom' | null
  ) => {
    if (!userId) {
      toast.error("Você precisa estar logado para salvar materiais.");
      return;
    }
    if (!editingMaterial || !editingMaterialSource) return;

    const originalType = editingMaterial.type;
    const originalId = editingMaterial.id;

    let materialToSave: CustomMaterial;

    if (editingMaterial.isDefault) {
      // If editing a default material, create a new custom material
      const newId = generateId(updatedFields.name || editingMaterial.name);
      materialToSave = {
        ...editingMaterial,
        ...updatedFields,
        id: newId, // Assign a new ID for the custom version
        user_id: userId,
        isDefault: false,
        is_deleted: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setAllUserCustomMaterials(prev => [...prev, materialToSave]);
      toast.success(`Material padrão "${editingMaterial.name}" editado e salvo como novo material personalizado.`);
    } else {
      // If editing an existing custom material
      materialToSave = {
        ...(editingMaterial as CustomMaterial), // Cast to CustomMaterial as it's not default
        ...updatedFields,
        user_id: userId, // Ensure user_id is present
        isDefault: false,
        is_deleted: false,
        updated_at: new Date().toISOString(),
      };
      setAllUserCustomMaterials(prev => prev.map(m => m.id === originalId ? materialToSave : m));
      toast.success(`Material "${materialToSave.name}" atualizado.`);
    }

    await saveCustomMaterialToSupabase(materialToSave);

    // --- Update active lists (basicMaterials, aggregates, additives) ---
    const updateCategoryList = (prevList: Material[], targetType: Material['type']) => {
      let newList = prevList.filter(item => item.id !== originalId && item.id !== materialToSave.id);
      if (materialToSave.type === targetType) {
        newList.push(materialToSave);
      }
      return newList;
    };

    setBasicMaterials(prev => updateCategoryList(prev, 'materiaisBasicos'));
    setAggregates(prev => updateCategoryList(prev, 'agregados'));
    setAdditives(prev => updateCategoryList(prev, 'aditivos'));

  }, [userId, setBasicMaterials, setAggregates, setAdditives, setAllUserCustomMaterials, saveCustomMaterialToSupabase, generateId]);

  return {
    handleAddMaterial,
    removeItem,
    restoreCustomItem,
    permanentlyDeleteCustomItem,
    handleMaterialValueChange,
    saveEditedMaterial,
    generateId,
  };
};