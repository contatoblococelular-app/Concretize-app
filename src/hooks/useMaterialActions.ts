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
    activeMaterialIds,
    setDeletedCustomMaterials,
    // setHiddenDefaultMaterialIds, // Removed as MaterialWall is removed
  } = state;

  // Add material from MaterialWall or custom material modal
  const handleAddMaterial = useCallback((materialToAdd: Material) => {
    if (activeMaterialIds.has(materialToAdd.id)) {
      alert(`${materialToAdd.name} já está no seu traço.`);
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
      setBasicMaterials(prev => [...prev, newMaterial]);
    } else if (newMaterial.type === 'agregados') {
      setAggregates(prev => [...prev, newMaterial]);
    } else if (newMaterial.type === 'aditivos') {
      setAdditives(prev => [...prev, newMaterial]);
    }
  }, [activeMaterialIds, setBasicMaterials, setAggregates, setAdditives]);

  // Remove material from active lists
  const removeItem = useCallback((idToRemove: string, type: Material['type']) => {
    const updateAndMoveToDeleted = (prevList: Material[], setList: React.Dispatch<React.SetStateAction<Material[]>>) => {
      const itemToRemove = prevList.find(item => item.id === idToRemove);
      if (itemToRemove) {
        setDeletedCustomMaterials(deletedPrev => [...deletedPrev, itemToRemove]);
      }
      setList(prevList.filter(item => item.id !== idToRemove));
    };

    if (type === 'materiaisBasicos') {
      setBasicMaterials(prev => {
        updateAndMoveToDeleted(prev, setBasicMaterials);
        return prev.filter(item => item.id !== idToRemove); // Filter here to ensure immediate update
      });
    } else if (type === 'agregados') {
      setAggregates(prev => {
        updateAndMoveToDeleted(prev, setAggregates);
        return prev.filter(item => item.id !== idToRemove);
      });
    } else if (type === 'aditivos') {
      setAdditives(prev => {
        updateAndMoveToDeleted(prev, setAdditives);
        return prev.filter(item => item.id !== idToRemove);
      });
    }
  }, [setBasicMaterials, setAggregates, setAdditives, setDeletedCustomMaterials]);

  // Restore custom material (now also handles default materials removed from active list)
  const restoreCustomItem = useCallback((idToRestore: string) => {
    setDeletedCustomMaterials(prev => {
      const itemToRestore = prev.find(item => item.id === idToRestore);
      if (itemToRestore) {
        handleAddMaterial(itemToRestore); // Add back to active list
      }
      return prev.filter(item => item.id !== idToRestore); // Remove from deleted list
    });
  }, [setDeletedCustomMaterials, handleAddMaterial]);

  // Permanently delete custom material
  const permanentlyDeleteCustomItem = useCallback((idToRemove: string) => {
    setDeletedCustomMaterials(prev => prev.filter(item => item.id !== idToRemove));
  }, [setDeletedCustomMaterials]);

  // Removed hideDefaultMaterial and restoreDefaultMaterial as MaterialWall is removed

  // Update material value handler
  const handleMaterialValueChange = useCallback((type: Material['type'], id: string, newValue: number) => {
    if (type === 'materiaisBasicos') {
      setBasicMaterials(prev => prev.map(item => item.id === id ? { ...item, traceQuantity: newValue } : item));
    } else if (type === 'agregados') {
      setAggregates(prev => prev.map(item => item.id === id ? { ...item, traceQuantity: newValue } : item));
    } else if (type === 'aditivos') {
      setAdditives(prev => prev.map(item => item.id === id ? { ...item, traceQuantity: newValue } : item));
    }
  }, [setBasicMaterials, setAggregates, setAdditives]);

  // Save Edited Material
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
    } else if (editingMaterialSource === 'deletedCustom') {
      setDeletedCustomMaterials(prev => prev.map(item => (item.id === updatedMaterial.id ? updatedMaterial : item)));
    } else if (editingMaterialSource === 'default') {
      // This is a default material from the wall, not currently active.
      // We create a NEW custom material from the edited default.
      const newCustomId = generateId(updatedMaterial.name); // Use the new generateId
      const newCustomMaterial: Material = {
        ...updatedMaterial,
        id: newCustomId, // Assign a new unique ID
        isDefault: false, // It's now a custom version
      };
      handleAddMaterial(newCustomMaterial); // Add this new custom material to the active trace
    }
  }, [setBasicMaterials, setAggregates, setAdditives, setDeletedCustomMaterials, handleAddMaterial]);

  return {
    handleAddMaterial,
    removeItem,
    restoreCustomItem,
    permanentlyDeleteCustomItem,
    handleMaterialValueChange,
    saveEditedMaterial,
    generateId, // Expose generateId for custom material creation
  };
};