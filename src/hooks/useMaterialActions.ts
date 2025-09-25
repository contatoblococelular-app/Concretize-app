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

  const handleAddMaterial = useCallback(async (materialToAdd: Material) => {
    if (!materialToAdd.isDefault && !userId) {
      toast.error("Você precisa estar logado para adicionar materiais personalizados.");
      return;
    }
    if (activeMaterialIds.has(materialToAdd.id)) {
      toast.info(`${materialToAdd.name} já está na sua lista ativa.`);
      return;
    }
    const existingCustomMaterial = allUserCustomMaterials.find(m => m.id === materialToAdd.id);
    if (existingCustomMaterial && existingCustomMaterial.is_deleted) {
      await restoreCustomItem(materialToAdd.id);
      return;
    }
    let materialToActivate: Material = { ...materialToAdd };
    if (!materialToAdd.isDefault && !existingCustomMaterial) {
      const newCustom: CustomMaterial = {
        ...materialToAdd,
        id: materialToAdd.id,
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
  }, [userId, activeMaterialIds, allUserCustomMaterials, setAllUserCustomMaterials, saveCustomMaterialToSupabase, setBasicMaterials, setAggregates, setAdditives, restoreCustomItem]);

  const removeItemFromActiveList = useCallback((idToRemove: string, type: Material['type']) => {
    console.log(`[removeItemFromActiveList] Removendo ${idToRemove} da lista ativa.`);
    if (type === 'materiaisBasicos') setBasicMaterials(prev => prev.filter(item => item.id !== idToRemove));
    else if (type === 'agregados') setAggregates(prev => prev.filter(item => item.id !== idToRemove));
    else if (type === 'aditivos') setAdditives(prev => prev.filter(item => item.id !== idToRemove));
    toast.info("Material removido da lista ativa.");
  }, [setBasicMaterials, setAggregates, setAdditives]);

  const softDeleteAndRemoveActiveItem = useCallback(async (idToRemove: string, type: Material['type']) => {
    const itemToRemove = [...basicMaterials, ...aggregates, ...additives].find(item => item.id === idToRemove);
    if (!itemToRemove) return;
    if (!itemToRemove.isDefault && !userId) {
      toast.error("Você precisa estar logado para remover materiais personalizados.");
      return;
    }
    if (!itemToRemove.isDefault) {
      const updatedMaterial = { ...(itemToRemove as CustomMaterial), is_deleted: true, updated_at: new Date().toISOString() };
      setAllUserCustomMaterials(prev => prev.map(m => m.id === idToRemove ? updatedMaterial : m));
      await saveCustomMaterialToSupabase(updatedMaterial);
      toast.info(`Material "${itemToRemove.name}" desativado.`);
    } else {
      toast.info(`Material "${itemToRemove.name}" removido da lista ativa.`);
    }
    removeItemFromActiveList(idToRemove, type);
  }, [userId, basicMaterials, aggregates, additives, allUserCustomMaterials, setAllUserCustomMaterials, saveCustomMaterialToSupabase, removeItemFromActiveList]);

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
    else if (!materialToSave.isDefault) toast.error("Você precisa estar logado para salvar materiais personalizados no banco de dados.");
    const updateCategoryList = (prevList: Material[], targetType: Material['type']) => {
      let newList = prevList.filter(item => item.id !== originalId && item.id !== materialToSave.id);
      if (materialToSave.type === targetType && !materialToSave.is_deleted) newList.push(materialToSave);
      return newList;
    };
    setBasicMaterials(prev => updateCategoryList(prev, 'materiaisBasicos'));
    setAggregates(prev => updateCategoryList(prev, 'agregados'));
    setAdditives(prev => updateCategoryList(prev, 'aditivos'));
  }, [userId, setBasicMaterials, setAggregates, setAdditives, setAllUserCustomMaterials, saveCustomMaterialToSupabase, generateId]);

  return {
    handleAddMaterial,
    removeItemFromActiveList,
    softDeleteAndRemoveActiveItem,
    restoreCustomItem,
    permanentlyDeleteCustomItem,
    handleMaterialValueChange,
    saveEditedMaterial,
    generateId,
  };
};