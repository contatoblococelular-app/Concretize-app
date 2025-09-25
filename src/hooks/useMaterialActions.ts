import { useCallback } from "react";
import { Material } from "@/types/materials";
import { useCalculatorState } from "./useCalculatorState";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { toast } from "sonner";

// Helper to generate unique IDs (now just a simple timestamp-based ID)
const generateId = (name: string) => {
  const baseId = name.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '');
  return `${baseId}-${Date.now()}`; // Append timestamp for uniqueness
};

export const useMaterialActions = (state: ReturnType<typeof useCalculatorState>) => {
  const {
    userId, // Still available, but not used for Supabase calls
    setBasicMaterials,
    setAggregates,
    setAdditives,
    activeMaterialIds,
    allUserCustomMaterials,
    setAllUserCustomMaterials,
  } = state;

  const handleAddMaterial = useCallback((materialToAdd: Material) => {
    // No userId check needed for local storage
    if (activeMaterialIds.has(materialToAdd.id)) {
      toast.info(`${materialToAdd.name} já está na sua lista ativa.`);
      return;
    }

    let materialToActivate = { ...materialToAdd };

    // If it's a custom material that was previously deleted, restore it in local state
    const existingCustomMaterial = allUserCustomMaterials.find(m => m.id === materialToAdd.id);
    if (existingCustomMaterial && existingCustomMaterial.is_deleted) {
      setAllUserCustomMaterials(prev => prev.map(m => m.id === materialToAdd.id ? { ...m, is_deleted: false } : m));
      materialToActivate = { ...existingCustomMaterial, is_deleted: false };
      toast.success(`Material "${materialToActivate.name}" restaurado!`);
    } else if (!materialToAdd.isDefault && !existingCustomMaterial) {
      // This case is for brand new custom materials added via the modal,
      // which will be handled by addCustomMaterial in useMaterialModals.
      // If it somehow gets here, we'll add it as a new custom material.
      const newId = generateId(materialToAdd.name);
      const newCustom = { ...materialToAdd, id: newId, isDefault: false, is_deleted: false };
      setAllUserCustomMaterials(prev => [...prev, newCustom]);
      materialToActivate = newCustom;
      toast.success(`Material "${materialToActivate.name}" adicionado!`);
    } else if (materialToAdd.isDefault && existingCustomMaterial && !existingCustomMaterial.is_deleted) {
      // If a default material is already active as a custom (edited) version, use that
      materialToActivate = { ...existingCustomMaterial, isDefault: false };
    }

    // Add to the correct active list in local state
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
  }, [activeMaterialIds, allUserCustomMaterials, setAllUserCustomMaterials, setBasicMaterials, setAggregates, setAdditives]);

  const removeItem = useCallback((idToRemove: string, type: Material['type']) => {
    // No userId check needed for local storage

    const findAndRemove = (prevList: Material[]) => {
      const itemToRemove = prevList.find(item => item.id === idToRemove);
      if (!itemToRemove) return prevList;

      // If it's a custom material, soft delete it in local state
      if (!itemToRemove.isDefault) {
        setAllUserCustomMaterials(prev => prev.map(m => m.id === itemToRemove.id ? { ...m, is_deleted: true } : m));
        toast.info(`Material "${itemToRemove.name}" movido para excluídos.`);
      } else {
        // If it's a default material, just remove from local state
        toast.info(`Material "${itemToRemove.name}" removido da lista ativa.`);
      }
      return prevList.filter(item => item.id !== idToRemove);
    };

    if (type === 'materiaisBasicos') {
      setBasicMaterials(prev => findAndRemove(prev));
    } else if (type === 'agregados') {
      setAggregates(prev => findAndRemove(prev));
    } else if (type === 'aditivos') {
      setAdditives(prev => findAndRemove(prev));
    }
  }, [setBasicMaterials, setAggregates, setAdditives, setAllUserCustomMaterials]);

  const restoreCustomItem = useCallback((idToRestore: string) => {
    // No userId check needed for local storage
    setAllUserCustomMaterials(prev => prev.map(m => m.id === idToRestore ? { ...m, is_deleted: false } : m));
    const restoredMaterial = allUserCustomMaterials.find(m => m.id === idToRestore);
    if (restoredMaterial) {
      toast.success(`Material "${restoredMaterial.name}" restaurado!`);
      // Add to active list in local state
      handleAddMaterial({ ...restoredMaterial, is_deleted: false });
    }
  }, [allUserCustomMaterials, setAllUserCustomMaterials, handleAddMaterial]);

  const permanentlyDeleteCustomItem = useCallback((idToRemove: string) => {
    // No userId check needed for local storage
    if (!window.confirm("Tem certeza que deseja excluir este material PERMANENTEMENTE? Esta ação é irreversível.")) {
      return;
    }
    setAllUserCustomMaterials(prev => prev.filter(item => item.id !== idToRemove));
    toast.success("Material excluído permanentemente.");
  }, [setAllUserCustomMaterials]);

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

  const saveEditedMaterial = useCallback((
    editingMaterial: Material,
    updatedFields: Partial<Material>,
    editingMaterialSource: 'active' | 'default' | 'deletedCustom' | null
  ) => {
    if (!editingMaterial || !editingMaterialSource) return;

    const originalType = editingMaterial.type;
    const originalId = editingMaterial.id; // ID do material antes da edição

    const updatedMaterialData = {
      name: updatedFields.name?.trim() || editingMaterial.name,
      description: updatedFields.description?.trim() || editingMaterial.description,
      functionDescriptions: updatedFields.functionDescriptions?.length ? updatedFields.functionDescriptions : undefined,
      traceQuantity: updatedFields.traceQuantity ?? editingMaterial.traceQuantity,
      traceUnit: updatedFields.traceUnit ?? editingMaterial.traceUnit,
      baseQuantity: updatedFields.baseQuantity ?? editingMaterial.baseQuantity,
      baseUnit: updatedFields.baseUnit ?? editingMaterial.baseUnit,
      fullPrice: updatedFields.fullPrice ?? editingMaterial.fullPrice,
      type: updatedFields.type ?? editingMaterial.type,
    };

    let materialToUpdateActiveLists: Material; // O material que será usado para atualizar as listas ativas

    if (editingMaterial.isDefault) {
      // Se estiver editando um material padrão, crie um novo material personalizado
      const newId = generateId(updatedMaterialData.name);
      materialToUpdateActiveLists = { ...editingMaterial, ...updatedMaterialData, id: newId, isDefault: false, is_deleted: false };
      setAllUserCustomMaterials(prev => [...prev, materialToUpdateActiveLists]);
      toast.success(`Material padrão "${editingMaterial.name}" editado e salvo como novo material personalizado.`);

      // Remova o material padrão original da sua lista ativa
      const removeFromOriginalList = (prevList: Material[]) => prevList.filter(item => item.id !== originalId);
      if (originalType === 'materiaisBasicos') {
        setBasicMaterials(removeFromOriginalList);
      } else if (originalType === 'agregados') {
        setAggregates(removeFromOriginalList);
      } else if (originalType === 'aditivos') {
        setAdditives(removeFromOriginalList);
      }

    } else {
      // Se estiver editando um material personalizado existente (ativo ou excluído)
      materialToUpdateActiveLists = { ...editingMaterial, ...updatedMaterialData, isDefault: false };
      setAllUserCustomMaterials(prev => prev.map(m => m.id === materialToUpdateActiveLists.id ? materialToUpdateActiveLists : m));
      toast.success(`Material "${materialToUpdateActiveLists.name}" atualizado.`);
    }

    // --- Atualize as listas ativas com base no material final (materialToUpdateActiveLists) ---
    // Se o tipo mudou, remova da lista antiga e adicione à nova
    if (originalType !== materialToUpdateActiveLists.type) {
      // Remova da lista ativa antiga (se o material editado estava nela)
      const removeFromOldActiveList = (prevList: Material[]) => prevList.filter(item => item.id !== originalId && item.id !== materialToUpdateActiveLists.id);
      if (originalType === 'materiaisBasicos') {
        setBasicMaterials(removeFromOldActiveList);
      } else if (originalType === 'agregados') {
        setAggregates(removeFromOldActiveList);
      } else if (originalType === 'aditivos') {
        setAdditives(removeFromOldActiveList);
      }

      // Adicione à nova lista ativa
      const addToList = (prevList: Material[]) => {
        if (!prevList.some(item => item.id === materialToUpdateActiveLists.id)) {
          return [...prevList, { ...materialToUpdateActiveLists, proportion: '0.00%', calculatedCost: 0 }];
        }
        return prevList;
      };

      if (materialToUpdateActiveLists.type === 'materiaisBasicos') {
        setBasicMaterials(addToList);
      } else if (materialToUpdateActiveLists.type === 'agregados') {
        setAggregates(addToList);
      } else if (materialToUpdateActiveLists.type === 'aditivos') {
        setAdditives(addToList);
      }
    } else {
      // Se o tipo não mudou, apenas atualize o material em sua lista ativa atual
      const updateLocalList = (prevList: Material[]) =>
        prevList.map(item => (item.id === materialToUpdateActiveLists.id || (editingMaterial.isDefault && item.id === originalId)) ? materialToUpdateActiveLists : item);

      if (materialToUpdateActiveLists.type === 'materiaisBasicos') {
        setBasicMaterials(updateLocalList);
      } else if (materialToUpdateActiveLists.type === 'agregados') {
        setAggregates(updateLocalList);
      } else if (materialToUpdateActiveLists.type === 'aditivos') {
        setAdditives(updateLocalList);
      }
    }
  }, [setBasicMaterials, setAggregates, setAdditives, setAllUserCustomMaterials, generateId]);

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