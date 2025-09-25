import { useCallback } from "react";
import { Material } from "@/types/materials";
import { useCalculatorState } from "./useCalculatorState";
import { allDefaultMaterials } from "@/data/defaultMaterials"; // Import allDefaultMaterials

// Helper to generate unique IDs
const generateId = (name: string) => {
  const baseId = name.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '');
  return `${baseId}-${Date.now()}`; // Append timestamp for uniqueness
};

export const useMaterialActions = (state: ReturnType<typeof useCalculatorState>) => {
  const {
    setBasicMaterials,
    setAggregates,
    setAdditives,
    activeMaterialIds, // This is a useMemo, so it should be up-to-date after a render
    setDeletedCustomMaterials,
  } = state;

  const handleAddMaterial = useCallback((materialToAdd: Material) => {
    console.log("handleAddMaterial called for:", materialToAdd.name, "ID:", materialToAdd.id);
    console.log("Current activeMaterialIds (before check) in handleAddMaterial:", Array.from(activeMaterialIds));

    if (activeMaterialIds.has(materialToAdd.id)) {
      console.warn(`${materialToAdd.name} (ID: ${materialToAdd.id}) already exists in active trace. Skipping addition.`);
      return;
    }

    const newMaterial = {
      ...materialToAdd,
      traceQuantity: materialToAdd.baseQuantity,
      traceUnit: materialToAdd.baseUnit,
      proportion: '0.00%',
      calculatedCost: 0
    };

    if (newMaterial.type === 'materiaisBasicos') {
      setBasicMaterials(prev => {
        console.log("handleAddMaterial: Adding to basicMaterials:", newMaterial.name);
        return [...prev, newMaterial];
      });
    } else if (newMaterial.type === 'agregados') {
      setAggregates(prev => {
        console.log("handleAddMaterial: Adding to aggregates:", newMaterial.name);
        return [...prev, newMaterial];
      });
    } else if (newMaterial.type === 'aditivos') {
      setAdditives(prev => {
        console.log("handleAddMaterial: Adding to additives:", newMaterial.name);
        return [...prev, newMaterial];
      });
    }
    console.log(`${newMaterial.name} added successfully to active list.`);
  }, [activeMaterialIds, setBasicMaterials, setAggregates, setAdditives]);

  const removeItem = useCallback((idToRemove: string, type: Material['type']) => {
    console.log("removeItem called for ID:", idToRemove, "Type:", type);
    const findAndRemove = (prevList: Material[], setList: React.Dispatch<React.SetStateAction<Material[]>>) => {
      const itemToRemove = prevList.find(item => item.id === idToRemove);
      if (itemToRemove) {
        setDeletedCustomMaterials(deletedPrev => {
          if (!deletedPrev.some(deletedItem => deletedItem.id === itemToRemove.id)) {
            console.log(`removeItem: Moving ${itemToRemove.name} (ID: ${itemToRemove.id}) to deleted materials.`);
            return [...deletedPrev, itemToRemove];
          }
          console.warn(`removeItem: ${itemToRemove.name} (ID: ${itemToRemove.id}) already exists in deleted materials. Skipping re-addition.`);
          return deletedPrev;
        });
      }
      const newList = prevList.filter(item => item.id !== idToRemove);
      console.log(`removeItem: Filtered out ${itemToRemove?.name || idToRemove} from active ${type} list. New list size: ${newList.length}`);
      console.log(`removeItem: Current active list for ${type} (after filter):`, newList.map(m => m.id));
      return newList;
    };

    if (type === 'materiaisBasicos') {
      setBasicMaterials(prev => findAndRemove(prev, setBasicMaterials));
    } else if (type === 'agregados') {
      setAggregates(prev => findAndRemove(prev, setAggregates));
    } else if (type === 'aditivos') {
      setAdditives(prev => findAndRemove(prev, setAdditives));
    }
  }, [setBasicMaterials, setAggregates, setAdditives, setDeletedCustomMaterials]);

  const restoreCustomItem = useCallback((idToRestore: string) => {
    console.log("restoreCustomItem: Attempting to restore item with ID:", idToRestore);
    let restoredMaterial: Material | undefined;

    setDeletedCustomMaterials(prevDeleted => {
      restoredMaterial = prevDeleted.find(item => item.id === idToRestore);
      if (restoredMaterial) {
        console.log("restoreCustomItem: Found material in deleted list:", restoredMaterial.name, "Type:", restoredMaterial.type, "ID:", restoredMaterial.id);
        return prevDeleted.filter(item => item.id !== idToRestore);
      }
      console.log("restoreCustomItem: Material not found in deleted list for ID:", idToRestore);
      return prevDeleted;
    });

    if (restoredMaterial) {
      const materialToReAdd = {
        ...restoredMaterial,
        traceQuantity: restoredMaterial.baseQuantity, // Reset to base quantity on restore
        traceUnit: restoredMaterial.baseUnit,
        proportion: '0.00%',
        calculatedCost: 0
      };
      console.log("restoreCustomItem: Material prepared for re-addition:", materialToReAdd.name, "Type:", materialToReAdd.type, "ID:", materialToReAdd.id);

      // Directly add to the correct list
      if (materialToReAdd.type === 'materiaisBasicos') {
        setBasicMaterials(prev => {
          console.log(`restoreCustomItem: BasicMaterials prev state (before check):`, prev.map(m => m.id));
          if (!prev.some(item => item.id === materialToReAdd.id)) {
            console.log(`restoreCustomItem: Adding ${materialToReAdd.name} to basicMaterials.`);
            return [...prev, materialToReAdd];
          }
          console.warn(`restoreCustomItem: ${materialToReAdd.name} already in basicMaterials, skipping direct add.`);
          return prev;
        });
      } else if (materialToReAdd.type === 'agregados') {
        setAggregates(prev => {
          console.log(`restoreCustomItem: Aggregates prev state (before check):`, prev.map(m => m.id));
          if (!prev.some(item => item.id === materialToReAdd.id)) {
            console.log(`restoreCustomItem: Adding ${materialToReAdd.name} to aggregates.`);
            return [...prev, materialToReAdd];
          }
          console.warn(`restoreCustomItem: ${materialToReAdd.name} already in aggregates, skipping direct add.`);
          return prev;
        });
      } else if (materialToReAdd.type === 'aditivos') {
        setAdditives(prev => {
          console.log(`restoreCustomItem: Additives prev state (before check):`, prev.map(m => m.id));
          if (!prev.some(item => item.id === materialToReAdd.id)) {
            console.log(`restoreCustomItem: Adding ${materialToReAdd.name} to additives.`);
            return [...prev, materialToReAdd];
          }
          console.warn(`restoreCustomItem: ${materialToReAdd.name} already in additives, skipping direct add.`);
          return prev;
        });
      }
      console.log(`restoreCustomItem: Direct re-addition attempt for ${materialToReAdd.name} completed.`);
    }
  }, [setDeletedCustomMaterials, setBasicMaterials, setAggregates, setAdditives]); // Dependencies for direct state updates

  const permanentlyDeleteCustomItem = useCallback((idToRemove: string) => {
    setDeletedCustomMaterials(prev => prev.filter(item => item.id !== idToRemove));
    console.log(`${idToRemove} permanently deleted.`);
  }, [setDeletedCustomMaterials]);

  const handleMaterialValueChange = useCallback((type: Material['type'], id: string, newValue: number) => {
    if (type === 'materiaisBasicos') {
      setBasicMaterials(prev => prev.map(item => item.id === id ? { ...item, traceQuantity: newValue } : item));
    } else if (type === 'agregados') {
      setAggregates(prev => prev.map(item => item.id === id ? { ...item, traceQuantity: newValue } : item));
    } else if (type === 'aditivos') {
      setAdditives(prev => prev.map(item => item.id === id ? { ...item, traceQuantity: newValue } : item));
    }
  }, [setBasicMaterials, setAggregates, setAdditives]);

  const saveEditedMaterial = useCallback((
    editingMaterial: Material,
    updatedFields: Partial<Material>,
    editingMaterialSource: 'active' | 'default' | 'deletedCustom' | null
  ) => {
    if (!editingMaterial || !editingMaterialSource) return;

    const updatedMaterial: Material = {
      ...editingMaterial,
      ...updatedFields,
      name: updatedFields.name?.trim() || editingMaterial.name,
      description: updatedFields.description?.trim() || editingMaterial.description,
      functionDescriptions: updatedFields.functionDescriptions?.length ? updatedFields.functionDescriptions : undefined,
    };

    if (editingMaterialSource === 'active') {
      const updateMaterialList = (prevList: Material[]) =>
        prevList.map(item => (item.id === updatedMaterial.id ? updatedMaterial : item));

      if (editingMaterial.type === 'materiaisBasicos') {
        setBasicMaterials(updateMaterialList);
      } else if (editingMaterial.type === 'agregados') {
        setAggregates(updateMaterialList);
      } else if (editingMaterial.type === 'aditivos') {
        setAdditives(updateMaterialList);
      }
      console.log(`${updatedMaterial.name} updated in active list.`);
    } else if (editingMaterialSource === 'deletedCustom') {
      setDeletedCustomMaterials(prev => prev.map(item => (item.id === updatedMaterial.id ? updatedMaterial : item)));
      console.log(`${updatedMaterial.name} updated in deleted custom list.`);
    } else if (editingMaterialSource === 'default') {
      const newCustomId = generateId(updatedMaterial.name);
      const newCustomMaterial: Material = {
        ...updatedMaterial,
        id: newCustomId,
        isDefault: false,
      };
      handleAddMaterial(newCustomMaterial);
      console.log(`Default material ${editingMaterial.name} edited and added as new custom material ${newCustomMaterial.name}.`);
    }
  }, [setBasicMaterials, setAggregates, setAdditives, setDeletedCustomMaterials, handleAddMaterial]);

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