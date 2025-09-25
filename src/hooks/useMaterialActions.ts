import { useCallback } from "react";
import { Material, CustomMaterial } from "@/types/materials";
import { useCalculatorState } from "@/contexts/CalculatorContext";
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

  const removeItemFromActiveList = useCallback((idToRemove: string, type: Material['type']) => {
    const item = [...basicMaterials, ...aggregates, ...additives].find(i => i.id === idToRemove);
    if (type === 'materiaisBasicos') setBasicMaterials(prev => prev.filter(item => item.id !== idToRemove));
    else if (type === 'agregados') setAggregates(prev => prev.filter(item => item.id !== idToRemove));
    else if (type === 'aditivos') setAdditives(prev => prev.filter(item => item.id !== idToRemove));
    toast.info(`"${item?.name}" removido da lista de cálculo.`);
  }, [basicMaterials, aggregates, additives, setBasicMaterials, setAggregates, setAdditives]);

  const handleAddMaterial = useCallback(async (material: Material) => {
    if (activeMaterialIds.has(material.id)) {
      removeItemFromActiveList(material.id, material.type);
    } else {
      if (!material.isDefault && !userId) {
        toast.error("Você precisa estar logado para adicionar materiais personalizados.");
        return;
      }
      const existingCustomMaterial = allUserCustomMaterials.find(m => m.id === material.id);
      if (existingCustomMaterial && existingCustomMaterial.is_deleted) {
        await restoreCustomItem(material.id);
        return;
      }
      let materialToActivate: Material = { ...material };
      if (!material.isDefault && !existingCustomMaterial) {
        const newCustom: CustomMaterial = {
          ...material,
          id: material.id,
          user_id: userId!,
          isDefault: false,
          is_deleted: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        setAllUserCustomMaterials(prev => [...prev, newCustom]);
        await saveCustomMaterialToSupabase(newCustom);
        materialToActivate = newCustom;
        toast.success(`Material "${materialToActivate.name}" adicionado!`);
      }
      const addToList = (prevList: Material[]) => {
        if (!prevList.some(item => item.id === materialToActivate.id)) {
          return [...prevList, { ...materialToActivate, traceQuantity: materialToActivate.baseQuantity, traceUnit: materialToActivate.baseUnit, proportion: '0.00%', calculatedCost: 0 }];
        }
        return prevList;
      };
      if (materialToActivate.type === 'materiaisBasicos') setBasicMaterials(prev => addToList(prev));
      else if (materialToActivate.type === 'agregados') setAggregates(prev => addToList(prev));
      else if (materialToActivate.type === 'aditivos') setAdditives(prev => addToList(prev));
      toast.success(`"${materialToActivate.name}" adicionado à lista ativa.`);
    }
  }, [activeMaterialIds, removeItemFromActiveList, userId, allUserCustomMaterials, restoreCustomItem, setAllUserCustomMaterials, saveCustomMaterialToSupabase, setBasicMaterials, setAggregates, setAdditives]);

  const softDeleteCustomItem = useCallback(async (idToRemove: string, type: Material['type']) => {
    if (!userId) {
      toast.error("Você precisa estar logado para remover materiais personalizados.");
      return;
    }
    const itemToRemove = allUserCustomMaterials.find(item => item.id === idToRemove);
    if (!itemToRemove || itemToRemove.isDefault) {
      toast.error("Apenas materiais personalizados podem ser desativados da biblioteca.");
      return;
    }

    const updatedMaterial = { ...itemToRemove, is_deleted: true, updated_at: new Date().toISOString() };
    setAllUserCustomMaterials(prev => prev.map(m => m.id === idToRemove ? updatedMaterial : m));
    await saveCustomMaterialToSupabase(updatedMaterial);
    toast.info(`Material "${itemToRemove.name}" desativado da biblioteca.`);
    
    removeItemFromActiveList(idToRemove, type);
  }, [userId, allUserCustomMaterials, setAllUserCustomMaterials, saveCustomMaterialToSupabase, removeItemFromActiveList]);

  const permanentlyDeleteCustomItem = useCallback(async (idToRemove: string) => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir materiais permanentemente.");
      return;
    }
    if (!window.confirm("Tem certeza que deseja excluir este material PERMANENTEMENTE? Esta ação é irreversível.")) return;
    setAllUserCustomMaterials(prev => prev.filter(item => item.id !== idToRemove));
    setBasicMaterials(prev => prev.filter(item => item.id !== idToRemove));
    setAggregates(prev => prev.filter(item => item.id !== idToRemove));
    setAdditives(prev => prev.filter(item => item.id !== idToRemove));
    await deleteCustomMaterialFromSupabase(idToRemove);
    toast.success("Material excluído permanentemente.");
  }, [userId, setAllUserCustomMaterials, deleteCustomMaterialFromSupabase, setBasicMaterials, setAggregates, setAdditives]);

  const handleMaterialValueChange = useCallback((type: Material['type'], id: string, newValue: number) => {
    const updateList = (prevList: Material[]) => prevList.map(item => item.id === id ? { ...item, traceQuantity: newValue } : item);
    if (type === 'materiaisBasicos') setBasicMaterials(updateList);
    else if (type === 'agregados') setAggregates(updateList);
    else if (type === 'aditivos') setAdditives(updateList);
  }, [setBasicMaterials, setAggregates, setAdditives]);

  const saveEditedMaterial = useCallback(async (
    editingMaterial: Material,
    updatedFields: Partial<Material>,
    editingMaterialSource: 'active' | 'default' | 'deletedCustom' | null
  ) => {
    if (!userId && !editingMaterial.isDefault) {
      toast.error("Você precisa estar logado para salvar materiais personalizados.");
      return;
    }
    if (!editingMaterial) return;
    const originalId = editingMaterial.id;
    let materialToSave: CustomMaterial;
    if (editingMaterial.isDefault) {
      const newId = generateId(updatedFields.name || editingMaterial.name);
      materialToSave = {
        ...editingMaterial, ...updatedFields, id: newId, user_id: userId!, isDefault: false, is_deleted: false,
        created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      };
      setAllUserCustomMaterials(prev => [...prev, materialToSave]);
      toast.success(`Material padrão "${editingMaterial.name}" editado e salvo como novo material personalizado.`);
    } else {
      materialToSave = {
        ...(editingMaterial as CustomMaterial), ...updatedFields, user_id: userId!, isDefault: false, is_deleted: false,
        updated_at: new Date().toISOString(),
      };
      setAllUserCustomMaterials(prev => prev.map(m => m.id === originalId ? materialToSave : m));
      toast.success(`Material "${materialToSave.name}" atualizado.`);
    }
    if (userId) await saveCustomMaterialToSupabase(materialToSave);
    
    const wasActive = activeMaterialIds.has(originalId);
    if (!wasActive) return;

    const originalType = editingMaterial.type;
    const newType = updatedFields.type || originalType;

    const newMaterialForList = { ...materialToSave, calculatedCost: 0, proportion: '0.00%' };

    if (originalType !== newType) {
      if (originalType === 'materiaisBasicos') setBasicMaterials(prev => prev.filter(m => m.id !== originalId));
      else if (originalType === 'agregados') setAggregates(prev => prev.filter(m => m.id !== originalId));
      else if (originalType === 'aditivos') setAdditives(prev => prev.filter(m => m.id !== originalId));
      
      if (newType === 'materiaisBasicos') setBasicMaterials(prev => [...prev, newMaterialForList]);
      else if (newType === 'agregados') setAggregates(prev => [...prev, newMaterialForList]);
      else if (newType === 'aditivos') setAdditives(prev => [...prev, newMaterialForList]);
    } else {
      const updateList = (prevList: Material[]) => prevList.map(m => m.id === originalId ? newMaterialForList : m);
      if (newType === 'materiaisBasicos') setBasicMaterials(updateList);
      else if (newType === 'agregados') setAggregates(updateList);
      else if (newType === 'aditivos') setAdditives(updateList);
    }
  }, [userId, activeMaterialIds, setBasicMaterials, setAggregates, setAdditives, setAllUserCustomMaterials, saveCustomMaterialToSupabase, generateId]);

  return {
    handleAddMaterial,
    removeItemFromActiveList,
    softDeleteCustomItem,
    restoreCustomItem,
    permanentlyDeleteCustomItem,
    handleMaterialValueChange,
    saveEditedMaterial,
    generateId,
  };
};