import { useCallback } from "react";
import { Material, CustomMaterial } from "@/types/materials";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { toast } from "sonner";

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
  } = state;

  const handleAddMaterial = useCallback((material: Material) => {
    const addToList = (setter: React.Dispatch<React.SetStateAction<Material[]>>) => {
      setter(prevList => {
        if (prevList.some(item => item.id === material.id)) {
          toast.info(`"${material.name}" já está na lista de cálculo.`);
          return prevList;
        }
        toast.success(`"${material.name}" adicionado à lista de cálculo.`);
        return [...prevList, { ...material, calculatedCost: 0, proportion: '0.00%' }];
      });
    };

    if (material.type === 'materiaisBasicos') addToList(setBasicMaterials);
    else if (material.type === 'agregados') addToList(setAggregates);
    else if (material.type === 'aditivos') addToList(setAdditives);
  }, [setBasicMaterials, setAggregates, setAdditives]);

  const removeItemFromActiveList = useCallback((id: string, type: Material['type']) => {
    const removeFromList = (setter: React.Dispatch<React.SetStateAction<Material[]>>) => {
      setter(prevList => prevList.filter(item => item.id !== id));
    };

    if (type === 'materiaisBasicos') removeFromList(setBasicMaterials);
    else if (type === 'agregados') removeFromList(setAggregates);
    else if (type === 'aditivos') removeFromList(setAdditives);
  }, [setBasicMaterials, setAggregates, setAdditives]);

  const softDeleteCustomItem = useCallback(async (materialId: string, type: Material['type']) => {
    if (!userId) {
      toast.error("Você precisa estar logado para desativar materiais.");
      return;
    }

    let materialToUpdate: CustomMaterial | undefined;
    setAllUserCustomMaterials(prev => {
      const updatedList = prev.map(m => {
        if (m.id === materialId) {
          materialToUpdate = { ...m, is_deleted: true, updated_at: new Date().toISOString() };
          return materialToUpdate;
        }
        return m;
      });
      return updatedList;
    });

    if (materialToUpdate) {
      await saveCustomMaterialToSupabase(materialToUpdate);
      removeItemFromActiveList(materialId, type);
      toast.success(`Material "${materialToUpdate.name}" desativado e removido da lista.`);
    }
  }, [userId, setAllUserCustomMaterials, saveCustomMaterialToSupabase, removeItemFromActiveList]);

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

    setAllUserCustomMaterials(prev => {
      const existingIndex = prev.findIndex(m => m.id === finalMaterial.id);
      if (existingIndex > -1) {
        const newState = [...prev];
        newState[existingIndex] = finalMaterial;
        return newState;
      }
      return [...prev, finalMaterial];
    });

    toast.success(`Material "${finalMaterial.name}" atualizado com sucesso.`);

    const originalType = editingMaterial.type;
    const newType = updatedFields.type || originalType;
    const materialForActiveList = { ...finalMaterial, calculatedCost: 0, proportion: '0.00%' };

    const updateListWithReplacement = (prevList: Material[]) => prevList.map(item => item.id === editingMaterial.id ? materialForActiveList : item);

    if (originalType !== newType) {
      if (originalType === 'materiaisBasicos') setBasicMaterials(prev => prev.filter(m => m.id !== editingMaterial.id));
      else if (originalType === 'agregados') setAggregates(prev => prev.filter(m => m.id !== editingMaterial.id));
      else if (originalType === 'aditivos') setAdditives(prev => prev.filter(m => m.id !== editingMaterial.id));
      
      if (newType === 'materiaisBasicos') setBasicMaterials(prev => [...prev, materialForActiveList]);
      else if (newType === 'agregados') setAggregates(prev => [...prev, materialForActiveList]);
      else if (newType === 'aditivos') setAdditives(prev => [...prev, materialForActiveList]);
    } else {
      if (newType === 'materiaisBasicos') setBasicMaterials(updateListWithReplacement);
      else if (newType === 'agregados') setAggregates(updateListWithReplacement);
      else if (newType === 'aditivos') setAdditives(updateListWithReplacement);
    }
  }, [userId, setAllUserCustomMaterials, saveCustomMaterialToSupabase, setBasicMaterials, setAggregates, setAdditives]);

  const permanentlyDeleteItem = useCallback(async (material: Material) => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir materiais.");
      return;
    }
    if (!window.confirm(`Tem certeza que deseja excluir "${material.name}" PERMANENTEMENTE? Esta ação não pode ser desfeita.`)) return;

    if (material.isDefault) {
      const tombstone: CustomMaterial = {
        ...material,
        id: material.id,
        user_id: userId,
        isDefault: false,
        is_deleted: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      await saveCustomMaterialToSupabase(tombstone);
      setAllUserCustomMaterials(prev => [...prev.filter(m => m.id !== material.id), tombstone]);
    } else {
      await deleteCustomMaterialFromSupabase(material.id);
      setAllUserCustomMaterials(prev => prev.filter(item => item.id !== material.id));
    }

    if (material.type === 'materiaisBasicos') setBasicMaterials(prev => prev.filter(item => item.id !== material.id));
    else if (material.type === 'agregados') setAggregates(prev => prev.filter(item => item.id !== material.id));
    else if (material.type === 'aditivos') setAdditives(prev => prev.filter(item => item.id !== material.id));

    toast.success(`Material "${material.name}" excluído permanentemente.`);
  }, [userId, setAllUserCustomMaterials, deleteCustomMaterialFromSupabase, saveCustomMaterialToSupabase, setBasicMaterials, setAggregates, setAdditives]);

  return {
    handleAddMaterial,
    removeItemFromActiveList,
    softDeleteCustomItem,
    handleMaterialValueChange,
    saveEditedMaterial,
    permanentlyDeleteItem,
    generateId,
  };
};