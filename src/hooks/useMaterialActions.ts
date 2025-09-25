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
    allUserCustomMaterials,
    setAllUserCustomMaterials,
    saveCustomMaterialToSupabase,
    deleteCustomMaterialFromSupabase,
  } = state;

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

    // Create a final material object that is always a CustomMaterial type.
    // It will have the original ID of the material being edited to ensure it overwrites.
    const finalMaterial: CustomMaterial = {
      ...editingMaterial,
      ...updatedFields,
      id: editingMaterial.id, // Crucial: Keep the original ID
      user_id: userId,
      isDefault: false, // Any edit makes it a custom version for the user
      is_deleted: false,
      created_at: (editingMaterial as CustomMaterial).created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Use upsert to either create or update the record in Supabase
    await saveCustomMaterialToSupabase(finalMaterial);

    // Update the local state for all custom materials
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

    // Update the active lists (basic, aggregates, additives)
    const originalType = editingMaterial.type;
    const newType = updatedFields.type || originalType;
    const materialForActiveList = { ...finalMaterial, calculatedCost: 0, proportion: '0.00%' };

    const updateListWithReplacement = (prevList: Material[]) => prevList.map(item => item.id === editingMaterial.id ? materialForActiveList : item);

    if (originalType !== newType) {
      // If type changed, remove from old list and add to new one
      if (originalType === 'materiaisBasicos') setBasicMaterials(prev => prev.filter(m => m.id !== editingMaterial.id));
      else if (originalType === 'agregados') setAggregates(prev => prev.filter(m => m.id !== editingMaterial.id));
      else if (originalType === 'aditivos') setAdditives(prev => prev.filter(m => m.id !== editingMaterial.id));
      
      if (newType === 'materiaisBasicos') setBasicMaterials(prev => [...prev, materialForActiveList]);
      else if (newType === 'agregados') setAggregates(prev => [...prev, materialForActiveList]);
      else if (newType === 'aditivos') setAdditives(prev => [...prev, materialForActiveList]);
    } else {
      // If type is the same, just update the item in its list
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

    // If it's a default material, we create a "tombstone" record to mark it as deleted for this user.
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
      await saveCustomMaterialToSupabase(tombstone); // Upsert the tombstone
      setAllUserCustomMaterials(prev => [...prev.filter(m => m.id !== material.id), tombstone]);
    } else {
      // If it's a custom material, delete it from the database.
      await deleteCustomMaterialFromSupabase(material.id);
      setAllUserCustomMaterials(prev => prev.filter(item => item.id !== material.id));
    }

    // Remove from active lists in the UI
    if (material.type === 'materiaisBasicos') setBasicMaterials(prev => prev.filter(item => item.id !== material.id));
    else if (material.type === 'agregados') setAggregates(prev => prev.filter(item => item.id !== material.id));
    else if (material.type === 'aditivos') setAdditives(prev => prev.filter(item => item.id !== material.id));

    toast.success(`Material "${material.name}" excluído permanentemente.`);
  }, [userId, setAllUserCustomMaterials, deleteCustomMaterialFromSupabase, saveCustomMaterialToSupabase, setBasicMaterials, setAggregates, setAdditives]);

  return {
    handleMaterialValueChange,
    saveEditedMaterial,
    permanentlyDeleteItem,
    generateId,
  };
};