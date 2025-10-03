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

  const { toggleMaterialInActiveList, saveEditedMaterial, generateId } = materialActions;

  // Modal State for adding *custom* materials
  const [isCustomMaterialModalOpen, setIsCustomMaterialModalOpen] = useState<boolean>(false);
  const [newCustomItemName, setNewCustomItemName] = useState<string>("");
  const [newCustomItemTraceQuantity, setNewCustomItemTraceQuantity] = useState<number>(1);
  const [newCustomItemTraceUnit, setNewCustomItemTraceUnit] = useState<string>("kg");
  const [newCustomItemBaseQuantity, setNewCustomItemBaseQuantity] = useState<number>(1);
  const [newCustomItemBaseUnit, setNewCustomItemBaseUnit] = useState<string>("kg");
  const [newCustomItemFullPrice, setNewCustomItemFullPrice] = useState<number>(0);
  const [newCustomItemDescription, setNewCustomItemDescription] = useState<string>("");
  const [newCustomItemFunctionDescriptions, setNewCustomItemFunctionDescriptions] = useState<string[]>([]);
  const [newCustomItemPurchaseLinks, setNewCustomItemPurchaseLinks] = useState<string[]>([]);
  const [newCustomItemCurrentLink, setNewCustomItemCurrentLink] = useState<string>("");
  const [newCustomItemType, setNewCustomItemType] = useState<'materiaisBasicos' | 'agregados' | 'aditivos'>('materiaisBasicos');
  const [currentNewFunctionSelection, setCurrentNewFunctionSelection] = useState<string>("");

  // Modal State for editing existing materials
  const [isEditMaterialModalOpen, setIsEditMaterialModalOpen] = useState<boolean>(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  // Removendo os estados locais para os campos de edição, pois o MaterialForm agora gerencia seu próprio estado
  // e passa o payload completo.
  const [editMaterialName, setEditMaterialName] = useState<string>(""); // Mantido para inicialização do editingMaterial
  const [editMaterialTraceQuantity, setEditMaterialTraceQuantity] = useState<number>(0); // Mantido para inicialização do editingMaterial
  const [editMaterialTraceUnit, setEditMaterialTraceUnit] = useState<string>("kg"); // Mantido para inicialização do editingMaterial
  const [editMaterialBaseQuantity, setEditMaterialBaseQuantity] = useState<number>(0); // Mantido para inicialização do editingMaterial
  const [editMaterialBaseUnit, setEditMaterialBaseUnit] = useState<string>("kg"); // Mantido para inicialização do editingMaterial
  const [editMaterialFullPrice, setEditMaterialFullPrice] = useState<number>(0); // Mantido para inicialização do editingMaterial
  const [editMaterialDescription, setEditMaterialDescription] = useState<string>(""); // Mantido para inicialização do editingMaterial
  const [editMaterialFunctionDescriptions, setEditMaterialFunctionDescriptions] = useState<string[]>([]); // Mantido para inicialização do editingMaterial
  const [editMaterialPurchaseLinks, setEditMaterialPurchaseLinks] = useState<string[]>([]); // Mantido para inicialização do editingMaterial
  const [editMaterialCurrentLink, setEditMaterialCurrentLink] = useState<string>(""); // Mantido para inicialização do editingMaterial
  const [editMaterialType, setEditMaterialType] = useState<'materiaisBasicos' | 'agregados' | 'aditivos'>('materiaisBasicos'); // Mantido para inicialização do editingMaterial
  const [editingMaterialSource, setEditingMaterialSource] = useState<'active' | 'default' | 'deletedCustom' | null>(null);
  const [currentEditFunctionSelection, setCurrentEditFunctionSelection] = useState<string>("");

  // Modal State for adding new functions
  const [isAddFunctionModalOpen, setIsAddFunctionModalOpen] = useState<boolean>(false);
  const [newFunctionInput, setNewFunctionInput] = useState<string>("");

  // --- Custom Material Modal Actions ---
  const handleAddCustomMaterialToCategory = useCallback((type: Material['type'] = 'materiaisBasicos') => {
    if (!userId) {
      toast.error("Você precisa estar logado para adicionar materiais personalizados.");
      return;
    }
    setNewCustomItemType(type);
    setNewCustomItemName('');
    setNewCustomItemTraceQuantity(1);
    setNewCustomItemTraceUnit('kg');
    setNewCustomItemBaseQuantity(1);
    setNewCustomItemBaseUnit('kg');
    setNewCustomItemFullPrice(0);
    setNewCustomItemDescription('');
    setNewCustomItemFunctionDescriptions([]);
    setNewCustomItemPurchaseLinks([]);
    setNewCustomItemCurrentLink("");
    setCurrentNewFunctionSelection("");
    setIsCustomMaterialModalOpen(true);
  }, [userId]);

  const addCustomMaterial = useCallback(async () => {
    if (!userId) {
      toast.error("Você precisa estar logado para adicionar materiais personalizados.");
      return;
    }
    if (!newCustomItemName.trim()) {
      toast.error('Por favor, insira um nome para o material.');
      return;
    }
    if (newCustomItemBaseQuantity <= 0 || newCustomItemFullPrice < 0) {
      toast.error('Quantidade base e preço cheio devem ser valores válidos.');
      return;
    }

    const newMaterialNameLower = newCustomItemName.trim().toLowerCase();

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
      // id: generateId(newCustomItemName.trim()), // REMOVED: Let Supabase generate the ID for new inserts
      user_id: userId,
      name: newCustomItemName.trim(),
      description: newCustomItemDescription.trim() || `Material personalizado: ${newCustomItemName.trim()}`,
      functionDescriptions: newCustomItemFunctionDescriptions,
      purchaseLinks: newCustomItemPurchaseLinks,
      traceQuantity: newCustomItemTraceQuantity,
      traceUnit: newCustomItemTraceUnit,
      baseQuantity: newCustomItemBaseQuantity,
      baseUnit: newCustomItemBaseUnit,
      fullPrice: newCustomItemFullPrice,
      type: newCustomItemType,
      isDefault: false, // User-added materials are never 'default' in the static sense
      is_deleted: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    console.log("[addCustomMaterial] Material payload being sent to Supabase:", JSON.stringify(newItem, null, 2)); // Added log

    try {
      await saveCustomMaterialToSupabase(newItem);
      await fetchUserData(); // Refetch all data to ensure consistency
      toast.success(`Material "${newItem.name}" adicionado com sucesso!`);
      setIsCustomMaterialModalOpen(false);
      // Reset form fields after adding
      setNewCustomItemName('');
      setNewCustomItemTraceQuantity(1);
      setNewCustomItemTraceUnit('kg');
      setNewCustomItemBaseQuantity(1);
      setNewCustomItemBaseUnit('kg');
      setNewCustomItemFullPrice(0);
      setNewCustomItemDescription('');
      setNewCustomItemFunctionDescriptions([]);
      setNewCustomItemPurchaseLinks([]);
      setNewCustomItemCurrentLink("");
      setCurrentNewFunctionSelection("");
    } catch (error: any) {
      console.error("Error adding custom material:", error.message);
      toast.error("Erro ao adicionar material personalizado.");
    }

  }, [userId, newCustomItemName, newCustomItemBaseQuantity, newCustomItemFullPrice, newCustomItemTraceQuantity, newCustomItemTraceUnit, newCustomItemBaseUnit, newCustomItemDescription, newCustomItemFunctionDescriptions, newCustomItemPurchaseLinks, newCustomItemType, allUserCustomMaterials, generateId, saveCustomMaterialToSupabase, fetchUserData]);

  const addFunctionToNewMaterial = useCallback(() => {
    if (currentNewFunctionSelection && !newCustomItemFunctionDescriptions.includes(currentNewFunctionSelection)) {
      setNewCustomItemFunctionDescriptions(prev => [...prev, currentNewFunctionSelection]);
      setCurrentNewFunctionSelection("");
    }
  }, [currentNewFunctionSelection, newCustomItemFunctionDescriptions]);

  const removeFunctionFromNewMaterial = useCallback((funcToRemove: string) => {
    setNewCustomItemFunctionDescriptions(prev => prev.filter(func => func !== funcToRemove));
  }, []);

  const addNewCustomPurchaseLink = useCallback(() => {
    if (newCustomItemCurrentLink.trim() && !newCustomItemPurchaseLinks.includes(newCustomItemCurrentLink.trim())) {
      setNewCustomItemPurchaseLinks(prev => [...prev, newCustomItemCurrentLink.trim()]);
      setNewCustomItemCurrentLink("");
    }
  }, [newCustomItemCurrentLink, newCustomItemPurchaseLinks]);

  const removeNewCustomPurchaseLink = useCallback((linkToRemove: string) => {
    setNewCustomItemPurchaseLinks(prev => prev.filter(link => link !== linkToRemove));
  }, []);

  // --- Edit Material Modal Actions ---
  const openEditMaterialModal = useCallback((material: Material) => {
    console.log("[openEditMaterialModal] Attempting to open modal for material:", material); // NEW LOG
    if (!userId && !material.isDefault) {
      toast.error("Você precisa estar logado para editar materiais personalizados.");
      return;
    }
    setEditingMaterial(material);
    // Estes estados são mantidos para inicializar o `editingMaterial` no `MaterialForm`
    // mas o `MaterialForm` agora gerencia suas próprias alterações e passa o payload completo.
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

    if (basicMaterials.some(m => m.id === material.id) || aggregates.some(m => m.id === material.id) || additives.some(m => m.id === material.id)) {
      setEditingMaterialSource('active');
    } else if (allUserCustomMaterials.some(m => m.id === material.id && m.is_deleted)) {
      setEditingMaterialSource('deletedCustom');
    } else {
      setEditingMaterialSource('default');
    }
    setIsEditMaterialModalOpen(true);
  }, [userId, basicMaterials, aggregates, additives, allUserCustomMaterials]);

  const saveEditedMaterialHandler = useCallback(async (materialPayloadFromForm: MaterialPayload) => { // Recebe o payload completo do formulário
    if (!userId && !editingMaterial?.isDefault) {
      toast.error("Você precisa estar logado para salvar alterações em materiais personalizados.");
      return;
    }
    if (!editingMaterial) {
      console.error("[saveEditedMaterialHandler] editingMaterial is null or undefined. Aborting save.");
      toast.error("Erro: Material a ser editado não encontrado.");
      return;
    }

    // Usa o payload diretamente do formulário
    const materialToSave: MaterialPayload = {
      ...materialPayloadFromForm, // Usa o payload do formulário
      user_id: userId!, // Garante que user_id seja definido
      created_at: materialPayloadFromForm.created_at || new Date().toISOString(), // Preserva o created_at original
      updated_at: new Date().toISOString(),
    };

    // Lógica para determinar se é uma nova customização de um material padrão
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
      
      setIsEditMaterialModalOpen(false); // Fecha o modal aqui
      setEditingMaterial(null);
      setEditingMaterialSource(null);
    } catch (error: any) {
      console.error("Error saving edited material handler:", error.message);
      toast.error("Erro ao salvar alterações do material.");
    }
  }, [userId, editingMaterial, allUserCustomMaterials, fetchUserData, saveCustomMaterialToSupabase, setIsEditMaterialModalOpen, setEditingMaterial, setEditingMaterialSource]); // Atualiza as dependências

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
    newCustomItemName, setNewCustomItemName,
    newCustomItemTraceQuantity, setNewCustomItemTraceQuantity,
    newCustomItemTraceUnit, setNewCustomItemTraceUnit,
    newCustomItemBaseQuantity, setNewCustomItemBaseQuantity,
    newCustomItemBaseUnit, setNewCustomItemBaseUnit,
    newCustomItemFullPrice, setNewCustomItemFullPrice,
    newCustomItemDescription, setNewCustomItemDescription,
    newCustomItemFunctionDescriptions, setNewCustomItemFunctionDescriptions,
    currentNewFunctionSelection, setCurrentNewFunctionSelection,
    addFunctionToNewMaterial, removeFunctionFromNewMaterial,
    newCustomItemPurchaseLinks, setNewCustomItemPurchaseLinks,
    newCustomItemCurrentLink, setNewCustomItemCurrentLink,
    addNewCustomPurchaseLink, removeNewCustomPurchaseLink,
    newCustomItemTraceQuantity, setNewCustomItemTraceQuantity,
    newCustomItemTraceUnit, setNewCustomItemTraceUnit,
    newCustomItemBaseQuantity, setNewCustomItemBaseQuantity,
    newCustomItemBaseUnit, setNewCustomItemBaseUnit,
    newCustomItemFullPrice, setNewCustomItemFullPrice,
    newCustomItemType,
    currentNewFunctionSelection, setCurrentNewFunctionSelection,
    handleAddCustomMaterialToCategory,
    addCustomMaterial,
    addFunctionToNewMaterial,
    removeFunctionFromNewMaterial,
    addNewCustomPurchaseLink,
    removeNewCustomPurchaseLink,

    // Edit Material Modal
    isEditMaterialModalOpen, setIsEditMaterialModalOpen,
    editingMaterial,
    editMaterialName, setEditMaterialName, // Mantidos para compatibilidade de inicialização
    editMaterialTraceQuantity, setEditMaterialTraceQuantity, // Mantidos para compatibilidade de inicialização
    editMaterialTraceUnit, setEditMaterialTraceUnit, // Mantidos para compatibilidade de inicialização
    editMaterialBaseQuantity, setEditMaterialBaseQuantity, // Mantidos para compatibilidade de inicialização
    editMaterialBaseUnit, setEditMaterialBaseUnit, // Mantidos para compatibilidade de inicialização
    editMaterialFullPrice, setEditMaterialFullPrice, // Mantidos para compatibilidade de inicialização
    editMaterialDescription, setEditMaterialDescription, // Mantidos para compatibilidade de inicialização
    editMaterialFunctionDescriptions, setEditMaterialFunctionDescriptions, // Mantidos para compatibilidade de inicialização
    editMaterialPurchaseLinks, setEditMaterialPurchaseLinks, // Mantidos para compatibilidade de inicialização
    editMaterialCurrentLink, setEditMaterialCurrentLink, // Mantidos para compatibilidade de inicialização
    editMaterialType, setEditMaterialType, // Mantidos para compatibilidade de inicialização
    currentEditFunctionSelection, setCurrentEditFunctionSelection,
    openEditMaterialModal,
    saveEditedMaterialHandler,
    addFunctionToEditMaterial,
    removeFunctionFromEditMaterial,
    addEditPurchaseLink,
    removeEditPurchaseLink,

    // Add Function Modal
    isAddFunctionModalOpen, setIsAddFunctionModalOpen,
    newFunctionInput, setNewFunctionInput,
    handleAddFunction,
  };
};