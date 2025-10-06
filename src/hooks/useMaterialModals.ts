import { useState, useCallback } from "react";
import { Material, CustomMaterial, MaterialPayload } from "@/types/materials";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useMaterialActions } from "./useMaterialActions";
import { toast } from "sonner";
import { allDefaultMaterials } from "@/data/defaultMaterials";

export const useMaterialModals = (calculatorState: ReturnType<typeof useCalculatorState>, materialActions: ReturnType<typeof useMaterialActions>) => {
  const {
    userId,
    availableFunctions, setAvailableFunctions,
    allUserCustomMaterials,
    fetchUserData,
    saveCustomMaterialToSupabase,
  } = calculatorState;

  const { generateId } = materialActions; // generateId ainda pode ser útil para IDs temporários, mas não para o Supabase

  // Modal State for adding *custom* materials
  const [isCustomMaterialModalOpen, setIsCustomMaterialModalOpen] = useState<boolean>(false);
  const [newMaterialInitialType, setNewMaterialInitialType] = useState<'materiaisBasicos' | 'agregados' | 'aditivos'>('materiaisBasicos');

  // Modal State for editing existing materials
  const [isEditMaterialModalOpen, setIsEditMaterialModalOpen] = useState<boolean>(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [editMaterialName, setEditMaterialName] = useState<string>(""); // Estes estados serão removidos em breve
  const [editMaterialTraceQuantity, setEditMaterialTraceQuantity] = useState<number>(0); // Estes estados serão removidos em breve
  const [editMaterialTraceUnit, setEditMaterialTraceUnit] = useState<string>("kg"); // Estes estados serão removidos em breve
  const [editMaterialBaseQuantity, setEditMaterialBaseQuantity] = useState<number>(0); // Estes estados serão removidos em breve
  const [editMaterialBaseUnit, setEditMaterialBaseUnit] = useState<string>("kg"); // Estes estados serão removido em breve
  const [editMaterialFullPrice, setEditMaterialFullPrice] = useState<number>(0); // Estes estados serão removidos em breve
  const [editMaterialDescription, setEditMaterialDescription] = useState<string>(""); // Estes estados serão removidos em breve
  const [editMaterialFunctionDescriptions, setEditMaterialFunctionDescriptions] = useState<string[]>([]); // Estes estados serão removidos em breve
  const [editMaterialPurchaseLinks, setEditMaterialPurchaseLinks] = useState<string[]>([]); // Estes estados serão removidos em breve
  const [editMaterialCurrentLink, setEditMaterialCurrentLink] = useState<string>(""); // Estes estados serão removidos em breve
  const [editMaterialType, setEditMaterialType] = useState<'materiaisBasicos' | 'agregados' | 'aditivos'>('materiaisBasicos'); // Estes estados serão removidos em breve
  const [editingMaterialSource, setEditingMaterialSource] = useState<'active' | 'default' | 'deletedCustom' | null>(null); // Estes estados serão removidos em breve
  const [currentEditFunctionSelection, setCurrentEditFunctionSelection] = useState<string>(""); // Estes estados serão removidos em breve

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
    console.log("[useMaterialModals] handleAddNewMaterial received payload:", materialPayload); // LINHA ADICIONADA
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

    console.log("[handleAddNewMaterial] Material payload being sent to Supabase:", JSON.stringify(newItem, null, 2));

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
    console.log("[openEditMaterialModal] Attempting to open modal for material:", material);
    if (!userId && !material.isDefault) {
      toast.error("Você precisa estar logado para editar materiais personalizados.");
      return;
    }
    setEditingMaterial(material);
    // Estes estados serão removidos em breve, o MaterialFormContent gerenciará
    setEditMaterialName(material.name);
    setEditMaterialTraceQuantity(material.traceQuantity);
    setEditMaterialTraceUnit(material.traceUnit);
    setEditMaterialBaseQuantity(material.baseQuantity);
    setEditMaterialBaseUnit(material.baseUnit);
    setEditMaterialFullPrice(material.fullPrice);
    setEditMaterialDescription(material.description);
    setEditMaterialFunctionDescriptions(material.functionDescriptions || []);
    setEditMaterialPurchaseLinks(material.purchaseLinks || []);
    setEditMaterialCurrentLink("");
    setEditMaterialType(material.type);
    setCurrentEditFunctionSelection("");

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
      user_id: userId!, // Garantido que user_id está presente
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

    console.log("[saveEditedMaterialHandler] Material payload being sent to Supabase:", JSON.stringify(materialToSave, null, 2));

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
  }, [userId, editingMaterial, allUserCustomMaterials, fetchUserData, saveCustomMaterialToSupabase, setIsEditMaterialModalOpen, setEditingMaterial]);

  // Estas funções serão removidas em breve, o MaterialFormContent gerenciará
  const addFunctionToEditMaterial = useCallback(() => {
    if (currentEditFunctionSelection && !editMaterialFunctionDescriptions.includes(currentEditFunctionSelection)) {
      setEditMaterialFunctionDescriptions(prev => [...prev, currentEditFunctionSelection]);
      setCurrentEditFunctionSelection("");
    }
  }, [currentEditFunctionSelection, editMaterialFunctionDescriptions]);

  const removeFunctionFromEditMaterial = useCallback((funcToRemove: string) => {
    setEditMaterialFunctionDescriptions(prev => prev.filter(func => func !== funcToRemove));
  }, []);

  const addEditPurchaseLink = useCallback(() => {
    if (editMaterialCurrentLink.trim() && !editMaterialPurchaseLinks.includes(editMaterialCurrentLink.trim())) {
      setEditMaterialPurchaseLinks(prev => [...prev, editMaterialCurrentLink.trim()]);
      setEditMaterialCurrentLink("");
    }
  }, [editMaterialCurrentLink, editMaterialPurchaseLinks]);

  const removeEditPurchaseLink = useCallback((linkToRemove: string) => {
    setEditMaterialPurchaseLinks(prev => prev.filter(link => link !== linkToRemove));
  }, []);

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
    handleAddNewMaterial, // Nova função para adicionar material

    // Edit Material Modal
    isEditMaterialModalOpen, setIsEditMaterialModalOpen,
    editingMaterial,
    editMaterialName, setEditMaterialName, // Estes serão removidos
    editMaterialTraceQuantity, setEditMaterialTraceQuantity, // Estes serão removidos
    editMaterialTraceUnit, setEditMaterialTraceUnit, // Estes serão removidos
    editMaterialBaseQuantity, setEditMaterialBaseQuantity, // Estes serão removidos
    editMaterialBaseUnit, setEditMaterialBaseUnit, // Estes serão removidos
    editMaterialFullPrice, setEditMaterialFullPrice, // Estes serão removidos
    editMaterialDescription, setEditMaterialDescription, // Estes serão removidos
    editMaterialFunctionDescriptions, setEditMaterialFunctionDescriptions, // Estes serão removidos
    editMaterialPurchaseLinks, setEditMaterialPurchaseLinks, // Estes serão removidos
    editMaterialCurrentLink, setEditMaterialCurrentLink, // Estes serão removidos
    editMaterialType, setEditMaterialType, // Estes serão removidos
    currentEditFunctionSelection, setCurrentEditFunctionSelection, // Estes serão removidos
    openEditMaterialModal,
    saveEditedMaterialHandler,
    addFunctionToEditMaterial, // Estes serão removidos
    removeFunctionFromEditMaterial, // Estes serão removidos
    addEditPurchaseLink, // Estes serão removidos
    removeEditPurchaseLink, // Estes serão removidos

    // Add Function Modal
    isAddFunctionModalOpen, setIsAddFunctionModalOpen,
    newFunctionInput, setNewFunctionInput,
    handleAddFunction,
  };
};