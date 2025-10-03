"use client";

import { useCallback } from 'react';
import { Material, CustomMaterial } from '@/types/materials';
import { useCalculatorState } from '@/contexts/CalculatorContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'react-hot-toast';

export const useMaterialActions = (calculatorState: ReturnType<typeof useCalculatorState>) => {
  const {
    basicMaterials,
    setBasicMaterials,
    aggregates,
    setAggregates,
    additives,
    setAdditives,
    activeMaterialIds,
    setActiveMaterialIds,
  } = calculatorState;

  const toggleMaterialInActiveList = useCallback((material: Material) => {
    setActiveMaterialIds((prev) => {
      const newActiveIds = new Set(prev);
      if (newActiveIds.has(material.id)) {
        newActiveIds.delete(material.id);
      } else {
        newActiveIds.add(material.id);
      }

      // Update the specific material lists
      const updateMaterialList = (list: Material[], setList: React.Dispatch<React.SetStateAction<Material[]>>) => {
        if (newActiveIds.has(material.id)) {
          // Add material if not present
          if (!list.some(m => m.id === material.id)) {
            setList((prevList) => [...prevList, { ...material, trace_quantity: material.trace_quantity || 0 }]);
          }
        } else {
          // Remove material if present
          setList((prevList) => prevList.filter((m) => m.id !== material.id));
        }
      };

      switch (material.type) {
        case 'materiaisBasicos':
          updateMaterialList(basicMaterials, setBasicMaterials);
          break;
        case 'agregados':
          updateMaterialList(aggregates, setAggregates);
          break;
        case 'aditivos':
          updateMaterialList(additives, setAdditives);
          break;
        default:
          break;
      }

      return newActiveIds;
    });
  }, [basicMaterials, setBasicMaterials, aggregates, setAggregates, additives, setAdditives, setActiveMaterialIds]);

  const updateMaterialTraceQuantity = useCallback((id: string, quantity: number) => {
    const updateList = (list: Material[], setList: React.Dispatch<React.SetStateAction<Material[]>>) => {
      setList((prevList) =>
        prevList.map((m) => (m.id === id ? { ...m, trace_quantity: quantity } : m))
      );
    };

    updateList(basicMaterials, setBasicMaterials);
    updateList(aggregates, setAggregates);
    updateList(additives, setAdditives);
  }, [basicMaterials, setBasicMaterials, aggregates, setAggregates, additives, setAdditives]);

  const isUUID = (uuid: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(uuid);

  const saveCustomMaterialToSupabase = useCallback(async (material: Material) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("Você precisa estar logado para salvar materiais personalizados.");
      return;
    }

    const materialToSave: CustomMaterial = {
      ...material,
      user_id: user.id,
      is_default: false, // Custom materials are never default
      function_descriptions: material.function_descriptions || null,
      purchase_links: material.purchase_links || null,
    };

    try {
      let data, error;
      if (material.id && isUUID(material.id)) {
        // Update existing material
        ({ data, error } = await supabase
          .from('custom_materials')
          .update(materialToSave)
          .eq('id', material.id)
          .select());
      } else {
        // Insert new material
        ({ data, error } = await supabase
          .from('custom_materials')
          .insert(materialToSave)
          .select());
      }

      if (error) {
        throw error;
      }

      toast.success(`Material "${material.name}" salvo com sucesso!`);
      // Optionally, trigger a re-fetch of custom materials in CalculatorPage
      // This would require passing a refetch function or using a global state update
    } catch (error: any) {
      console.error("Error saving custom material:", error.message);
      toast.error(`Erro ao salvar material: ${error.message}`);
      throw error; // Re-throw to be caught by modal's handleSave
    }
  }, []);

  const permanentlyDeleteItem = useCallback(async (material: Material) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("Você precisa estar logado para excluir materiais.");
      return;
    }

    if (material.is_default) {
      toast.error("Não é possível excluir materiais padrão.");
      return;
    }

    try {
      // Soft delete: mark as deleted
      const { error } = await supabase
        .from('custom_materials')
        .update({ is_deleted: true })
        .eq('id', material.id)
        .eq('user_id', user.id);

      if (error) {
        throw error;
      }

      // Remove from active lists if it was active
      setActiveMaterialIds((prev) => {
        const newActiveIds = new Set(prev);
        newActiveIds.delete(material.id);
        return newActiveIds;
      });
      setBasicMaterials((prev) => prev.filter(m => m.id !== material.id));
      setAggregates((prev) => prev.filter(m => m.id !== material.id));
      setAdditives((prev) => prev.filter(m => m.id !== material.id));

      toast.success(`Material "${material.name}" marcado como excluído.`);
      // Optionally, trigger a re-fetch of custom materials in CalculatorPage
    } catch (error: any) {
      console.error("Error soft-deleting material:", error.message);
      toast.error(`Erro ao excluir material: ${error.message}`);
    }
  }, [setActiveMaterialIds, setBasicMaterials, setAggregates, setAdditives]);


  return {
    toggleMaterialInActiveList,
    updateMaterialTraceQuantity,
    saveCustomMaterialToSupabase,
    permanentlyDeleteItem,
  };
};