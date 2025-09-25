import { useCallback } from "react";
import { Material, CustomMaterial } from "@/types/materials";
import { useCalculatorState } from "@/contexts/CalculatorContext"; // Updated import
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
      
      // Add back to active list if it's not already there
      const addToList = (prevList: Material[]) => {
        if (!prevList.some(item => item.id === updatedMaterial.id)) {
          return [...prevList, { ...updatedMaterial, traceQuantity: updatedMaterial.baseQuantity, traceUnit: updatedMaterial.baseUnit, proportion: '0.00%', calculatedCost: 0 }];
        }
        return prevList;
      };

      if (updatedMaterial.type === 'materiaisBasicos') {
        setBasicMaterials(prev => addToList(prev));
      } else if (updatedMaterial.type === 'agregados') {
        setAggregates(prev => addToList(prev));
      } else if (updatedMaterial.type === 'aditivos') {
        setAdditives(prev => addToList(prev));
      }

    }
  }, [userId, allUserCustomMaterials, setAllUserCustomMaterials, saveCustomMaterialToSupabase, setBasicMaterials, setAggregates, setAdditives]);

  const handleAddMaterial = useCallback(async (materialToAdd: Material) => {
    console.log("[handleAddMaterial] Tentando adicionar material:", materialToAdd.name, "ID:", materialToAdd.id);
    console.log("[handleAddMaterial] É material padrão?", materialToAdd.isDefault, "Usuário logado?", !!userId);

    // Allow adding default materials even if not logged in
    if (!materialToAdd.isDefault && !userId) {
      toast.error("Você precisa estar logado para adicionar materiais personalizados.");
      return;
    }

    if (activeMaterialIds.has(materialToAdd.id)) {
      toast.info(`${materialToAdd.name} já está na sua lista ativa.`);
      console.log("[handleAddMaterial] Material já ativo, não adicionado novamente.");
      return;
    }

    // If trying to add a soft-deleted material, restore it first
    const existingCustomMaterial = allUserCustomMaterials.find(m => m.id === materialToAdd.id);
    if (existingCustomMaterial && existingCustomMaterial.is_deleted) {
      console.log("[handleAddMaterial] Material soft-deletado encontrado, restaurando...");
      await restoreCustomItem(materialToAdd.id); // <--- This call is now safe
      return;
    }

    let materialToActivate: Material = { ...materialToAdd };

    // If it's a new custom material (not default and not already in allUserCustomMaterials)
    if (!materialToAdd.isDefault && !existingCustomMaterial) {
      console.log("[handleAddMaterial] Adicionando novo material personalizado (não padrão e não existente).");
      const newCustom: CustomMaterial = {
        ...materialToAdd,
        id: materialToAdd.id,
        user_id: userId!, // userId is guaranteed to exist here due to the check above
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
      console.log("[handleAddMaterial] Material padrão já existente como personalizado ativo. Usando versão padrão.");
      materialToActivate = materialToAdd; // Use the original default
    } else if (materialToAdd.isDefault && !existingCustomMaterial) {
      console.log("[handleAddMaterial] Adicionando material padrão (não personalizado).");
      materialToActivate = materialToAdd;
    }


    const addToList = (prevList: Material[]) => {
      if (!prevList.some(item => item.id === materialToActivate.id)) {
        console.log(`[handleAddMaterial] Adicionando ${materialToActivate.name} à lista ativa de ${materialToActivate.type}.`);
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
    console.log("[handleAddMaterial] Material adicionado/processado com sucesso.");
  }, [userId, activeMaterialIds, allUserCustomMaterials, setAllUserCustomMaterials, saveCustomMaterialToSupabase, setBasicMaterials, setAggregates, setAdditives, restoreCustomItem]);

  const removeItem = useCallback(async (idToRemove: string, type: Material['type']) => {
    console.log("[removeItem] 🚀 Iniciando remoção para ID:", idToRemove, "Tipo:", type);
    // Allow removing default materials even if not logged in
    const itemToRemove = [...basicMaterials, ...aggregates, ...additives].find(item => item.id === idToRemove);
    if (!itemToRemove) {
      console.warn(`[removeItem] ⚠️ Item com ID ${idToRemove} não encontrado em ${type}.`);
      return;
    }

    if (!itemToRemove.isDefault && !userId) {
      toast.error("Você precisa estar logado para remover materiais personalizados.");
      return;
    }

    let updatedList: Material[] = [];

    // Find the item and prepare the updated list synchronously
    if (type === 'materiaisBasicos') {
      updatedList = basicMaterials.filter(item => item.id !== idToRemove);
    } else if (type === 'agregados') {
      updatedList = aggregates.filter(item => item.id !== idToRemove);
    } else if (type === 'aditivos') {
      updatedList = additives.filter(item => item.id !== idToRemove);
    }

    console.log("[removeItem] Item encontrado:", itemToRemove);
    console.log("[removeItem] É material padrão?", itemToRemove.isDefault);

    if (!itemToRemove.isDefault) {
      console.log("[removeItem] 🗑️ Soft deletando material personalizado:", itemToRemove.name);
      
      const foundInAllCustom = allUserCustomMaterials.find(m => m.id === itemToRemove.id);

      if (foundInAllCustom) {
        const updatedMaterial = { ...foundInAllCustom, is_deleted: true, updated_at: new Date().toISOString() } as CustomMaterial;
        setAllUserCustomMaterials(prev => prev.map(m => m.id === itemToRemove.id ? updatedMaterial : m));
        await saveCustomMaterialToSupabase(updatedMaterial);
        toast.info(`Material "${itemToRemove.name}" desativado.`);
      } else {
        console.warn(`[removeItem] ⚠️ Material personalizado com ID ${idToRemove} não encontrado em allUserCustomMaterials para soft delete.`);
        toast.error(`Erro ao desativar "${itemToRemove.name}". Material não encontrado.`);
      }
    } else {
      console.log("[removeItem] ❌ Removendo material padrão da lista ativa:", itemToRemove.name);
      toast.info(`Material "${itemToRemove.name}" removido da lista ativa.`);
    }

    // Update the state with the filtered list (removing from active view)
    if (type === 'materiaisBasicos') {
      setBasicMaterials(updatedList);
    } else if (type === 'agregados') {
      setAggregates(updatedList);
    } else if (type === 'aditivos') {
      setAdditives(updatedList);
    }
    console.log("[removeItem] ✅ Remoção concluída para ID:", idToRemove);
  }, [userId, basicMaterials, aggregates, additives, setBasicMaterials, setAggregates, setAdditives, allUserCustomMaterials, setAllUserCustomMaterials, saveCustomMaterialToSupabase]);

  const permanentlyDeleteCustomItem = useCallback(async (idToRemove: string) => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir materiais permanentemente.");
      return;
    }
    if (!window.confirm("Tem certeza que deseja excluir este material PERMANENTEMENTE? Esta ação é irreversível.")) {
      return;
    }
    setAllUserCustomMaterials(prev => prev.filter(item => item.id !== idToRemove));
    // Also remove from active lists if it was there
    setBasicMaterials(prev => prev.filter(item => item.id !== idToRemove));
    setAggregates(prev => prev.filter(item => item.id !== idToRemove));
    setAdditives(prev => prev.filter(item => item.id !== idToRemove));

    await deleteCustomMaterialFromSupabase(idToRemove);
    toast.success("Material excluído permanentemente.");
  }, [userId, setAllUserCustomMaterials, deleteCustomMaterialFromSupabase, setBasicMaterials, setAggregates, setAdditives]);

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
    if (!userId && !editingMaterial.isDefault) { // Allow editing default materials without login (will create custom copy)
      toast.error("Você precisa estar logado para salvar materiais personalizados.");
      return;
    }
    if (!editingMaterial) return;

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
        user_id: userId!, // userId is guaranteed to exist here if not default, or will be null if default and not logged in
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
        user_id: userId!, // Ensure user_id is present
        isDefault: false,
        is_deleted: false,
        updated_at: new Date().toISOString(),
      };
      setAllUserCustomMaterials(prev => prev.map(m => m.id === originalId ? materialToSave : m));
      toast.success(`Material "${materialToSave.name}" atualizado.`);
    }

    // Only save to Supabase if user is logged in
    if (userId) {
      await saveCustomMaterialToSupabase(materialToSave);
    } else if (!materialToSave.isDefault) {
      // If it's a custom material and user is not logged in, it shouldn't be saved
      toast.error("Você precisa estar logado para salvar materiais personalizados no banco de dados.");
    }


    // --- Update active lists (basicMaterials, aggregates, additives) ---
    const updateCategoryList = (prevList: Material[], targetType: Material['type']) => {
      let newList = prevList.filter(item => item.id !== originalId && item.id !== materialToSave.id);
      if (materialToSave.type === targetType && !materialToSave.is_deleted) { // Only add if not deleted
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