import { useCallback } from "react";
import { Material } from "@/types/materials";
import { useCalculatorState } from "./useCalculatorState";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import {
  insertUserCustomMaterial,
  updateUserCustomMaterial,
  permanentlyDeleteUserCustomMaterial,
} from "@/integrations/supabase/api";
import { toast } from "sonner";

// Helper to generate unique IDs (now only for new custom materials before DB insert)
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
    activeMaterialIds,
    allUserCustomMaterials,
    setAllUserCustomMaterials,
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

    let materialToActivate = { ...materialToAdd };

    // If it's a default material, we just add it to the active list.
    // If it's a custom material that was previously deleted, we restore it.
    // If it's a brand new custom material, it will be handled by addCustomMaterial in useMaterialModals.
    
    // Check if it's a custom material that was previously deleted
    const existingCustomMaterial = allUserCustomMaterials.find(m => m.id === materialToAdd.id);
    if (existingCustomMaterial && existingCustomMaterial.is_deleted) {
      try {
        const updated = await updateUserCustomMaterial(materialToAdd.id, { is_deleted: false });
        setAllUserCustomMaterials(prev => prev.map(m => m.id === updated.id ? { ...updated, isDefault: false } : m));
        materialToActivate = { ...updated, isDefault: false }; // Use the updated material from DB
        toast.success(`Material "${materialToActivate.name}" restaurado!`);
      } catch (error: any) {
        toast.error(`Erro ao restaurar material: ${error.message}`);
        return;
      }
    } else if (!materialToAdd.isDefault && !existingCustomMaterial) {
      // This case should ideally be handled by insertUserCustomMaterial in useMaterialModals
      // but as a fallback or for clarity, if a non-default material is passed here
      // and it's not in allUserCustomMaterials, it means it's a new custom material
      // that needs to be inserted.
      try {
        const newCustom = await insertUserCustomMaterial(userId, {
          name: materialToAdd.name,
          description: materialToAdd.description,
          function_descriptions: materialToAdd.functionDescriptions,
          trace_quantity: materialToAdd.traceQuantity,
          trace_unit: materialToAdd.traceUnit,
          base_quantity: materialToAdd.baseQuantity,
          base_unit: materialToAdd.baseUnit,
          full_price: materialToAdd.fullPrice,
          type: materialToAdd.type,
        });
        setAllUserCustomMaterials(prev => [...prev, { ...newCustom, isDefault: false }]);
        materialToActivate = { ...newCustom, isDefault: false };
        toast.success(`Material "${materialToActivate.name}" adicionado!`);
      } catch (error: any) {
        toast.error(`Erro ao adicionar material personalizado: ${error.message}`);
        return;
      }
    } else if (materialToAdd.isDefault && existingCustomMaterial && !existingCustomMaterial.is_deleted) {
      // If a default material is already active as a custom (edited) version, use that
      materialToActivate = { ...existingCustomMaterial, isDefault: false };
    }

    // Add to the correct active list in local state
    const addToList = (prevList: Material[], setList: React.Dispatch<React.SetStateAction<Material[]>>, listName: string) => {
      if (!prevList.some(item => item.id === materialToActivate.id)) {
        return [...prevList, { ...materialToActivate, traceQuantity: materialToActivate.baseQuantity, traceUnit: materialToActivate.baseUnit, proportion: '0.00%', calculatedCost: 0 }];
      }
      return prevList;
    };

    if (materialToActivate.type === 'materiaisBasicos') {
      setBasicMaterials(prev => addToList(prev, setBasicMaterials, 'basicMaterials'));
    } else if (materialToActivate.type === 'agregados') {
      setAggregates(prev => addToList(prev, setAggregates, 'aggregates'));
    } else if (materialToActivate.type === 'aditivos') {
      setAdditives(prev => addToList(prev, setAdditives, 'aditivos'));
    }
    toast.success(`"${materialToActivate.name}" adicionado à lista ativa.`);
  }, [userId, activeMaterialIds, allUserCustomMaterials, setAllUserCustomMaterials, setBasicMaterials, setAggregates, setAdditives]);

  const removeItem = useCallback(async (idToRemove: string, type: Material['type']) => {
    if (!userId) {
      toast.error("Você precisa estar logado para remover materiais.");
      return;
    }

    const findAndRemove = async (prevList: Material[], setList: React.Dispatch<React.SetStateAction<Material[]>>) => {
      const itemToRemove = prevList.find(item => item.id === idToRemove);
      if (!itemToRemove) return prevList;

      // If it's a custom material, soft delete it in Supabase
      if (!itemToRemove.isDefault) {
        try {
          await updateUserCustomMaterial(itemToRemove.id, { is_deleted: true });
          setAllUserCustomMaterials(prev => prev.map(m => m.id === itemToRemove.id ? { ...m, is_deleted: true } : m));
          toast.info(`Material "${itemToRemove.name}" movido para excluídos.`);
        } catch (error: any) {
          toast.error(`Erro ao mover material para excluídos: ${error.message}`);
          return prevList;
        }
      } else {
        // If it's a default material, just remove from local state
        toast.info(`Material "${itemToRemove.name}" removido da lista ativa.`);
      }
      return prevList.filter(item => item.id !== idToRemove);
    };

    if (type === 'materiaisBasicos') {
      setBasicMaterials(prev => findAndRemove(prev, setBasicMaterials));
    } else if (type === 'agregados') {
      setAggregates(prev => findAndRemove(prev, setAggregates));
    } else if (type === 'aditivos') {
      setAdditives(prev => findAndRemove(prev, setAdditives));
    }
  }, [userId, setBasicMaterials, setAggregates, setAdditives, setAllUserCustomMaterials]);

  const restoreCustomItem = useCallback(async (idToRestore: string) => {
    if (!userId) {
      toast.error("Você precisa estar logado para restaurar materiais.");
      return;
    }
    try {
      const updated = await updateUserCustomMaterial(idToRestore, { is_deleted: false });
      setAllUserCustomMaterials(prev => prev.map(m => m.id === updated.id ? { ...updated, isDefault: false } : m));
      toast.success(`Material "${updated.name}" restaurado!`);
      // Add to active list in local state
      handleAddMaterial({ ...updated, isDefault: false });
    } catch (error: any) {
      toast.error(`Erro ao restaurar material: ${error.message}`);
    }
  }, [userId, setAllUserCustomMaterials, handleAddMaterial]);

  const permanentlyDeleteCustomItem = useCallback(async (idToRemove: string) => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir materiais permanentemente.");
      return;
    }
    if (!window.confirm("Tem certeza que deseja excluir este material PERMANENTEMENTE? Esta ação é irreversível.")) {
      return;
    }
    try {
      await permanentlyDeleteUserCustomMaterial(idToRemove);
      setAllUserCustomMaterials(prev => prev.filter(item => item.id !== idToRemove));
      toast.success("Material excluído permanentemente.");
    } catch (error: any) {
      toast.error(`Erro ao excluir material permanentemente: ${error.message}`);
    }
  }, [userId, setAllUserCustomMaterials]);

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
      toast.error("Você precisa estar logado para salvar alterações nos materiais.");
      return;
    }
    if (!editingMaterial || !editingMaterialSource) return;

    const updatedMaterialData = {
      name: updatedFields.name?.trim() || editingMaterial.name,
      description: updatedFields.description?.trim() || editingMaterial.description,
      function_descriptions: updatedFields.functionDescriptions?.length ? updatedFields.functionDescriptions : undefined,
      trace_quantity: updatedFields.traceQuantity ?? editingMaterial.traceQuantity,
      trace_unit: updatedFields.traceUnit ?? editingMaterial.traceUnit,
      base_quantity: updatedFields.baseQuantity ?? editingMaterial.baseQuantity,
      base_unit: updatedFields.baseUnit ?? editingMaterial.baseUnit,
      full_price: updatedFields.fullPrice ?? editingMaterial.fullPrice,
      type: updatedFields.type ?? editingMaterial.type,
    };

    try {
      let finalMaterial: Material;
      if (editingMaterial.isDefault) {
        // If editing a default material, create a new custom material in Supabase
        const newCustom = await insertUserCustomMaterial(userId, updatedMaterialData);
        finalMaterial = { ...newCustom, isDefault: false };
        setAllUserCustomMaterials(prev => [...prev, finalMaterial]);
        toast.success(`Material padrão "${editingMaterial.name}" editado e salvo como novo material personalizado.`);
      } else {
        // If editing an existing custom material (active or deleted)
        const updated = await updateUserCustomMaterial(editingMaterial.id, updatedMaterialData);
        finalMaterial = { ...updated, isDefault: false };
        setAllUserCustomMaterials(prev => prev.map(m => m.id === finalMaterial.id ? finalMaterial : m));
        toast.success(`Material "${finalMaterial.name}" atualizado.`);
      }

      // Update local active lists if the material is currently active
      const updateLocalList = (prevList: Material[]) =>
        prevList.map(item => (item.id === finalMaterial.id ? finalMaterial : item));

      if (finalMaterial.type === 'materiaisBasicos') {
        setBasicMaterials(updateLocalList);
      } else if (finalMaterial.type === 'agregados') {
        setAggregates(updateLocalList);
      } else if (finalMaterial.type === 'aditivos') {
        setAdditives(updateLocalList);
      }
    } catch (error: any) {
      toast.error(`Erro ao salvar alterações no material: ${error.message}`);
    }
  }, [userId, setBasicMaterials, setAggregates, setAdditives, setAllUserCustomMaterials]);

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