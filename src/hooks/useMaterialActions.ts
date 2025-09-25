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
    setBasicMaterials,
    setAggregates,
    setAdditives,
    activeMaterialIds,
    allUserCustomMaterials,
    setAllUserCustomMaterials,
  } = state;

  const handleAddMaterial = useCallback((materialToAdd: Material) => {
    if (activeMaterialIds.has(materialToAdd.id)) {
      toast.info(`${materialToAdd.name} já está na sua lista ativa.`);
      return;
    }

    let materialToActivate = { ...materialToAdd };

    const existingCustomMaterial = allUserCustomMaterials.find(m => m.id === materialToAdd.id);
    if (existingCustomMaterial && existingCustomMaterial.is_deleted) {
      setAllUserCustomMaterials(prev => prev.map(m => m.id === materialToAdd.id ? { ...m, is_deleted: false } : m));
      materialToActivate = { ...existingCustomMaterial, is_deleted: false };
      toast.success(`Material "${materialToActivate.name}" restaurado!`);
    } else if (!materialToAdd.isDefault && !existingCustomMaterial) {
      const newId = generateId(materialToAdd.name);
      const newCustom = { ...materialToAdd, id: newId, isDefault: false, is_deleted: false };
      setAllUserCustomMaterials(prev => [...prev, newCustom]);
      materialToActivate = newCustom;
      toast.success(`Material "${materialToActivate.name}" adicionado!`);
    } else if (materialToAdd.isDefault && existingCustomMaterial && !existingCustomMaterial.is_deleted) {
      materialToActivate = { ...existingCustomMaterial, isDefault: false };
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
  }, [activeMaterialIds, allUserCustomMaterials, setAllUserCustomMaterials, setBasicMaterials, setAggregates, setAdditives]);

  const removeItem = useCallback((idToRemove: string, type: Material['type']) => {
    const findAndRemove = (prevList: Material[]) => {
      const itemToRemove = prevList.find(item => item.id === idToRemove);
      if (!itemToRemove) return prevList;

      if (!itemToRemove.isDefault) {
        setAllUserCustomMaterials(prev => prev.map(m => m.id === itemToRemove.id ? { ...m, is_deleted: true } : m));
        toast.info(`Material "${itemToRemove.name}" movido para excluídos.`);
      } else {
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
    setAllUserCustomMaterials(prev => prev.map(m => m.id === idToRestore ? { ...m, is_deleted: false } : m));
    const restoredMaterial = allUserCustomMaterials.find(m => m.id === idToRestore);
    if (restoredMaterial) {
      toast.success(`Material "${restoredMaterial.name}" restaurado!`);
      handleAddMaterial({ ...restoredMaterial, is_deleted: false });
    }
  }, [allUserCustomMaterials, setAllUserCustomMaterials, handleAddMaterial]);

  const permanentlyDeleteCustomItem = useCallback((idToRemove: string) => {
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
    const originalId = editingMaterial.id;

    // Create the base updated material object
    let materialToSave: Material = {
      ...editingMaterial, // Start with the original material's properties
      ...updatedFields,   // Apply the updated fields
      isDefault: false,   // Any edited material becomes custom
      is_deleted: false,  // Ensure it's not marked as deleted if being edited
      // Preserve calculated fields for now, they will be recalculated by useCalculatorState
      calculatedCost: editingMaterial.calculatedCost,
      proportion: editingMaterial.proportion,
    };

    // Handle ID generation for default materials becoming custom
    if (editingMaterial.isDefault) {
      materialToSave.id = generateId(materialToSave.name); // Assign a new ID for the custom version
      // Add this new custom material to allUserCustomMaterials
      setAllUserCustomMaterials(prev => [...prev.filter(m => m.id !== originalId), materialToSave]);
      toast.success(`Material padrão "${editingMaterial.name}" editado e salvo como novo material personalizado.`);
    } else {
      // For existing custom materials, update it in allUserCustomMaterials
      setAllUserCustomMaterials(prev => prev.map(m => m.id === originalId ? materialToSave : m));
      toast.success(`Material "${materialToSave.name}" atualizado.`);
    }

    // --- Update active lists (basicMaterials, aggregates, additives) ---
    // This logic needs to be robust to handle:
    // 1. Material changing type (e.g., basic to aggregate)
    // 2. Default material being replaced by its custom edited version
    // 3. Existing custom material being updated

    const updateCategoryList = (prevList: Material[], targetType: Material['type']) => {
      // Filter out the old version of the material (by originalId)
      // and also filter out the new version if it somehow already exists (shouldn't happen if IDs are unique)
      let newList = prevList.filter(item => item.id !== originalId && item.id !== materialToSave.id);

      // If the material's new type matches this list's type, add the updated material
      if (materialToSave.type === targetType) {
        newList.push(materialToSave);
      }
      return newList;
    };

    setBasicMaterials(prev => updateCategoryList(prev, 'materiaisBasicos'));
    setAggregates(prev => updateCategoryList(prev, 'agregados'));
    setAdditives(prev => updateCategoryList(prev, 'aditivos'));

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