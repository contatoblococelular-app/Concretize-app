import { useState, useCallback } from "react";
import { Material, CustomMaterial, MaterialPayload } from "@/types/materials";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { toast } from "sonner";
import { allDefaultMaterials } from "@/data/defaultMaterials";

export const useMaterialModals = (calculatorState: ReturnType<typeof useCalculatorState>) => {
  const {
    userId,
    availableFunctions, setAvailableFunctions,
    allUserCustomMaterials,
    fetchUserData,
    saveCustomMaterialToSupabase,
  } = calculatorState;

  // Modal State for adding *custom* materials
  const [isCustomMaterialModalOpen, setIsCustomMaterialModalOpen] = useState<boolean>(false);
  const [newMaterialInitialType, setNewMaterialInitialType] = useState<'materiaisBasicos' | 'agregados' | 'aditivos'>('materiaisBasicos');

  // Modal State for editing existing materials
  const [isEditMaterialModalOpen, setIsEditMaterialModalOpen] = useState<boolean>(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);

  // Modal State for adding new functions
  const [isAddFunctionModalOpen, setIsAddFunctionModalOpen] = useState<boolean>(false);
  const [newFunctionInput, setNewFunctionInput] = useState<string>("");

  // --- Custom Material Modal Actions ---
  const handleAddCustomMaterialToCategory = useCallback((type: Material['type'] = 'materiaisBasicos') => {
    if (!userId) {
      toast.error("Você precisa estar logado para adicionar materiais personalizados.");
      return;
    }
    setNewMaterialInitialType(type);
    setIsCustomMaterialModalOpen(true);
  }, [userId]);

  const handleAddNewMaterial = useCallback(async (materialPayload: MaterialPayload) => {
    if (!userId) {
      toast.error("Você precisa estar logado para adicionar materiais personalizados.");
      return;
    }
    if (!materialPayload.name.trim()) {
      toast.error('Por favor, insira um nome para o material.');
      return;
    }
    if (materialPayload.baseQuantity <= 0 || materialPayload.fullPrice < 0) {
      toast.error('Quantidade base e preço cheio devem ser valores válidos.');
      return;
    }

    const newMaterialNameLower = materialPayload.name.trim().toLowerCase();

    const customNameExists = allUserCustomMaterials.some(m =>
      m.name.toLowerCase() === newMaterialNameLower && m.user_id === userId && !m.is_deleted
    );

    const defaultNameExists = allDefaultMaterials.some(defaultMat => {
      const isSoftDeletedByUser = allUserCustomMaterials.some(customMat =>
        customMat.id === defaultMat.id && customMat.user_id === userId && customMat.is_deleted
      );
      return defaultMat.name.toLowerCase() === newMaterialNameLower && !isSoftDeletedByUser;
    });

    if (customNameExists || defaultNameExists) {
      toast.error('Já existe um material ativo com este nome. Por favor, escolha outro nome.');
      return;
    }

    const newItem: MaterialPayload = {
      ...materialPayload,
      user_id: userId,
      isDefault: false, // Novos materiais personalizados não são padrão do sistema
      is_deleted: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    try {
      await saveCustomMaterialToSupabase(newItem);
      await fetchUserData();
      toast.success(`Material "${newItem.name}" adicionado com sucesso!`);
      setIsCustomMaterialModalOpen(false);
    } catch (error: any) {
      console.error("Error adding custom material:", error.message);
      toast.error("Erro ao adicionar material personalizado.");
    }
  }, [userId, allUserCustomMaterials, saveCustomMaterialToSupabase, fetchUserData]);


  // --- Edit Material Modal Actions ---
  const openEditMaterialModal = useCallback((material: Material) => {
    if (!userId && !material.isDefault) {
      toast.error("Você precisa estar logado para editar materiais personalizados.");
      return;
    }
    setEditingMaterial(material);
    setIsEditMaterialModalOpen(true);
  }, [userId]);

  const saveEditedMaterialHandler = useCallback(async (materialPayloadFromForm: MaterialPayload) => {
    if (!userId && !editingMaterial?.isDefault) {
      toast.error("Você precisa estar logado para salvar alterações em materiais personalizados.");
      return;
    }
    if (!editingMaterial) {
      console.error("[saveEditedMaterialHandler] editingMaterial is null or undefined. Aborting save.");
      toast.error("Erro: Material a ser editado não encontrado.");
      return;
    }

    const materialToSave: MaterialPayload = {
      ...materialPayloadFromForm,
      user_id: userId!,
      created_at: materialPayloadFromForm.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const isNewCustomizationOfDefault = editingMaterial.isDefault && 
                                       !allUserCustomMaterials.some(m => 
                                           m.id === editingMaterial.id && 
                                           m.user_id === userId && 
                                           !m.is_deleted
                                       );

    if (isNewCustomizationOfDefault) {
      materialToSave.id = undefined;
    } else {
      materialToSave.id = editingMaterial.id;
    }

    try {
      await saveCustomMaterialToSupabase(materialToSave);
      await fetchUserData();
      
      const materialNameForToast = materialToSave.name || "Material";
      toast.success(`Material "${materialNameForToast}" atualizado com sucesso.`);
      
      setIsEditMaterialModalOpen(false);
      setEditingMaterial(null);
    } catch (error: any) {
      console.error("Error saving edited material handler:", error.message);
      toast.error("Erro ao salvar alterações do material.");
    }
  }, [userId, editingMaterial, allUserCustomMaterials, fetchUserData, saveCustomMaterialToSupabase]);

  // --- Add Function Modal Actions ---
  const handleAddFunction = useCallback(async () => {
    if (!userId) {
      toast.error("Você precisa estar logado para adicionar funções.");
      return;
    }
    if (!newFunctionInput.trim()) {
      toast.error('Por favor, insira um nome para a função.');
      return;
    }
    const normalizedNewFunction = newFunctionInput.trim();
    if (!availableFunctions.includes(normalizedNewFunction)) {
      setAvailableFunctions(prev => [...prev, normalizedNewFunction]);
      toast.success(`Função "${normalizedNewFunction}" adicionada!`);
    } else {
      toast.info(`A função "${normalizedNewFunction}" já existe.`);
    }
    setNewFunctionInput("");
    setIsAddFunctionModalOpen(false);
  }, [userId, newFunctionInput, availableFunctions, setAvailableFunctions]);

  return {
    // Custom Material Modal
    isCustomMaterialModalOpen, setIsCustomMaterialModalOpen,
    newMaterialInitialType,
    handleAddCustomMaterialToCategory,
    handleAddNewMaterial,

    // Edit Material Modal
    isEditMaterialModalOpen, setIsEditMaterialModalOpen,
    editingMaterial,
    openEditMaterialModal,
    saveEditedMaterialHandler,

    // Add Function Modal
    isAddFunctionModalOpen, setIsAddFunctionModalOpen,
    newFunctionInput, setNewFunctionInput,
    handleAddFunction,
  };
};