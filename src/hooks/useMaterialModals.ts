import { useState, useCallback } from "react";
import { Material, CustomMaterial, MaterialPayload } from "@/types/materials";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useMaterialActions } from "./useMaterialActions";
import { toast } from "sonner";
import { allDefaultMaterials } from "@/data/defaultMaterials"; // Import allDefaultMaterials

export const useMaterialModals = (calculatorState: ReturnType<typeof useCalculatorState>, materialActions: ReturnType<typeof useMaterialActions>) => {
  const {
    userId,
    availableFunctions, setAvailableFunctions,
    basicMaterials, aggregates, additives, // Used for determining editingMaterialSource
    allUserCustomMaterials, // Used for checking name existence
    fetchUserData, // Import fetchUserData
    saveCustomMaterialToSupabase, // Importar função de salvar material do useCalculatorState
  } = calculatorState;

  // Modal State for adding *custom* materials
  const [isCustomMaterialModalOpen, setIsCustomMaterialModalOpen] = useState<boolean>(false);
  // Removendo os estados locais para os campos do novo material, pois o MaterialForm agora gerencia seu próprio estado
  // e passa o payload completo.
  const [newCustomItemType, setNewCustomItemType] = useState<'materiaisBasicos' | 'agregados' | 'aditivos'>('materiaisBasicos');
  const [newFunctionInput, setNewFunctionInput] = useState<string>(""); // Mantido para o modal de adicionar função

  // Modal State for editing existing materials
  const [isEditMaterialModalOpen, setIsEditMaterialModalOpen] = useState<boolean>(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [editingMaterialSource, setEditingMaterialSource] = useState<'active' | 'default' | 'deletedCustom' | null>(null);

  // Modal State for adding new functions
  const [isAddFunctionModalOpen, setIsAddFunctionModalOpen] = useState<boolean>(false);

  // --- Custom Material Modal Actions ---
  const handleAddCustomMaterialToCategory = useCallback((type: Material['type'] = 'materiaisBasicos') => {
    if (!userId) {
      toast.error("Você precisa estar logado para adicionar materiais personalizados.");
      return;
    }
    setNewCustomItemType(type);
    setIsCustomMaterialModalOpen(true);
  }, [userId]);

  const addCustomMaterial = useCallback(async (materialPayload: MaterialPayload) => {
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

    // Check for existing material with the same name (case-insensitive)
    // 1. Check against active custom materials for the current user
    const customNameExists = allUserCustomMaterials.some(m =>
      m.name.toLowerCase() === newMaterialNameLower && m.user_id === userId && !m.is_deleted
    );

    // 2. Check against default materials that are not soft-deleted by the user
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
      isDefault: false, // User-added materials are never 'default' in the static sense
      is_deleted: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    console.log("[addCustomMaterial] Material payload being sent to Supabase:", JSON.stringify(newItem, null, 2));

    try {
      await saveCustomMaterialToSupabase(newItem);
      await fetchUserData(); // Refetch all data to ensure consistency
      toast.success(`Material "${newItem.name}" adicionado com sucesso!`);
      setIsCustomMaterialModalOpen(false);
    } catch (error: any) {
      console.error("Error adding custom material:", error.message);
      toast.error("Erro ao adicionar material personalizado.");
    }

  }, [userId, allUserCustomMaterials, saveCustomMaterialToSupabase, fetchUserData]);

  // --- Edit Material Modal Actions ---
  const openEditMaterialModal = useCallback((material: Material) => {
    console.log("[openEditMaterialModal] Attempting to open modal for material:", material);
    if (!userId && !material.isDefault) {
      toast.error("Você precisa estar logado para editar materiais personalizados.");
      return;
    }
    setEditingMaterial(material);

    if (basicMaterials.some(m => m.id === material.id) || aggregates.some(m => m.id === material.id) || additives.some(m => m.id === material.id)) {
      setEditingMaterialSource('active');
    } else if (allUserCustomMaterials.some(m => m.id === material.id && m.is_deleted)) {
      setEditingMaterialSource('deletedCustom');
    } else {
      setEditingMaterialSource('default');
    }
    setIsEditMaterialModalOpen(true);
  }, [userId, basicMaterials, aggregates, additives, allUserCustomMaterials]);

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
      isDefault: false, // Explicitamente definido como false para materiais personalizados do usuário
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
      materialToSave.id = undefined; // Força a inserção para nova customização
    } else {
      materialToSave.id = editingMaterial.id; // Mantém o ID original para atualizações
    }

    console.log("[saveEditedMaterialHandler] Material payload being sent to Supabase:", JSON.stringify(materialToSave, null, 2));

    try {
      await saveCustomMaterialToSupabase(materialToSave);
      await fetchUserData();

      const materialNameForToast = materialToSave.name || "Material";
      toast.success(`Material "${materialNameForToast}" atualizado com sucesso.`);

      setIsEditMaterialModalOpen(false);
      setEditingMaterial(null);
      setEditingMaterialSource(null);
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
    newCustomItemType, // Still needed to pass initial type to MaterialForm
    addCustomMaterial,
    handleAddCustomMaterialToCategory, // Exporting the function here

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