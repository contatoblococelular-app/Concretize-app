import { useState, useCallback } from "react";
import { Material } from "@/types/materials";
import { useCalculatorState } from "./useCalculatorState";
import { useMaterialActions } from "./useMaterialActions";
import { toast } from "sonner";

export const useMaterialModals = (calculatorState: ReturnType<typeof useCalculatorState>, materialActions: ReturnType<typeof useMaterialActions>) => {
  const {
    userId, // Still available, but not used for Supabase calls
    availableFunctions, setAvailableFunctions,
    activeMaterialIds,
    basicMaterials, aggregates, additives,
    allUserCustomMaterials, setAllUserCustomMaterials,
  } = calculatorState;

  const { handleAddMaterial, saveEditedMaterial, generateId } = materialActions;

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
  const [newCustomItemPurchaseLinks, setNewCustomItemPurchaseLinks] = useState<string[]>([]); // NEW
  const [newCustomItemCurrentLink, setNewCustomItemCurrentLink] = useState<string>(""); // NEW
  const [newCustomItemType, setNewCustomItemType] = useState<'materiaisBasicos' | 'agregados' | 'aditivos'>('materiaisBasicos');
  const [currentNewFunctionSelection, setCurrentNewFunctionSelection] = useState<string>("");

  // Modal State for editing existing materials
  const [isEditMaterialModalOpen, setIsEditMaterialModalOpen] = useState<boolean>(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [editMaterialName, setEditMaterialName] = useState<string>("");
  const [editMaterialTraceQuantity, setEditMaterialTraceQuantity] = useState<number>(0);
  const [editMaterialTraceUnit, setEditMaterialTraceUnit] = useState<string>("kg");
  const [editMaterialBaseQuantity, setEditMaterialBaseQuantity] = useState<number>(0);
  const [editMaterialBaseUnit, setEditMaterialBaseUnit] = useState<string>("kg");
  const [editMaterialFullPrice, setEditMaterialFullPrice] = useState<number>(0);
  const [editMaterialDescription, setEditMaterialDescription] = useState<string>("");
  const [editMaterialFunctionDescriptions, setEditMaterialFunctionDescriptions] = useState<string[]>([]);
  const [editMaterialPurchaseLinks, setEditMaterialPurchaseLinks] = useState<string[]>([]); // NEW
  const [editMaterialCurrentLink, setEditMaterialCurrentLink] = useState<string>(""); // NEW
  const [editMaterialType, setEditMaterialType] = useState<'materiaisBasicos' | 'agregados' | 'aditivos'>('materiaisBasicos');
  const [editingMaterialSource, setEditingMaterialSource] = useState<'active' | 'default' | 'deletedCustom' | null>(null);
  const [currentEditFunctionSelection, setCurrentEditFunctionSelection] = useState<string>("");

  // Modal State for adding new functions
  const [isAddFunctionModalOpen, setIsAddFunctionModalOpen] = useState<boolean>(false);
  const [newFunctionInput, setNewFunctionInput] = useState<string>("");

  // --- Custom Material Modal Actions ---
  const handleAddCustomMaterialToCategory = useCallback((type: Material['type']) => {
    // No userId check needed for local storage
    setNewCustomItemType(type);
    setNewCustomItemName('');
    setNewCustomItemTraceQuantity(1);
    setNewCustomItemTraceUnit('kg');
    setNewCustomItemBaseQuantity(1);
    setNewCustomItemBaseUnit('kg');
    setNewCustomItemFullPrice(0);
    setNewCustomItemDescription('');
    setNewCustomItemFunctionDescriptions([]);
    setNewCustomItemPurchaseLinks([]); // NEW
    setNewCustomItemCurrentLink(""); // NEW
    setCurrentNewFunctionSelection("");
    setIsCustomMaterialModalOpen(true);
  }, []);

  const addCustomMaterial = useCallback(() => {
    // No userId check needed for local storage
    if (!newCustomItemName.trim()) {
      toast.error('Por favor, insira um nome para o material.');
      return;
    }
    if (newCustomItemBaseQuantity <= 0 || newCustomItemFullPrice < 0) {
      toast.error('Quantidade base e preço cheio devem ser valores válidos.');
      return;
    }

    // Check for existing material with the same name (case-insensitive)
    const nameExists = allUserCustomMaterials.some(m => m.name.toLowerCase() === newCustomItemName.trim().toLowerCase());
    if (nameExists) {
      toast.error('Já existe um material com este nome. Por favor, escolha outro nome.');
      return;
    }

    const newItem: Material = {
      id: generateId(newCustomItemName.trim()), // Generate local ID
      name: newCustomItemName.trim(),
      description: newCustomItemDescription.trim() || `Material personalizado: ${newCustomItemName.trim()}`,
      functionDescriptions: newCustomItemFunctionDescriptions.length > 0 ? newCustomItemFunctionDescriptions : undefined,
      traceQuantity: newCustomItemTraceQuantity,
      traceUnit: newCustomItemTraceUnit,
      baseQuantity: newCustomItemBaseQuantity,
      baseUnit: newCustomItemBaseUnit,
      fullPrice: newCustomItemFullPrice,
      calculatedCost: 0, // Will be calculated by useCalculatorState
      type: newCustomItemType,
      isDefault: false,
      proportion: '0.00%', // Will be calculated by useCalculatorState
      is_deleted: false, // New custom materials are not deleted
      purchaseLinks: newCustomItemPurchaseLinks, // NEW
    };

    setAllUserCustomMaterials(prev => [...prev, newItem]);
    handleAddMaterial(newItem); // Add to active list in local state

    setIsCustomMaterialModalOpen(false);
    toast.success(`Material "${newItem.name}" adicionado com sucesso!`);
    // Reset form fields after adding
    setNewCustomItemName('');
    setNewCustomItemTraceQuantity(1);
    setNewCustomItemTraceUnit('kg');
    setNewCustomItemBaseQuantity(1);
    setNewCustomItemBaseUnit('kg');
    setNewCustomItemFullPrice(0);
    setNewCustomItemDescription('');
    setNewCustomItemFunctionDescriptions([]);
    setNewCustomItemPurchaseLinks([]); // NEW
    setNewCustomItemCurrentLink(""); // NEW
    setCurrentNewFunctionSelection("");

  }, [newCustomItemName, newCustomItemBaseQuantity, newCustomItemFullPrice, newCustomItemTraceQuantity, newCustomItemTraceUnit, newCustomItemBaseUnit, newCustomItemDescription, newCustomItemFunctionDescriptions, newCustomItemPurchaseLinks, newCustomItemType, handleAddMaterial, allUserCustomMaterials, setAllUserCustomMaterials, generateId]);

  const addFunctionToNewMaterial = useCallback(() => {
    if (currentNewFunctionSelection && !newCustomItemFunctionDescriptions.includes(currentNewFunctionSelection)) {
      setNewCustomItemFunctionDescriptions(prev => [...prev, currentNewFunctionSelection]);
      setCurrentNewFunctionSelection("");
    }
  }, [currentNewFunctionSelection, newCustomItemFunctionDescriptions]);

  const removeFunctionFromNewMaterial = useCallback((funcToRemove: string) => {
    setNewCustomItemFunctionDescriptions(prev => prev.filter(func => func !== funcToRemove));
  }, []);

  const addNewCustomPurchaseLink = useCallback(() => { // NEW
    if (newCustomItemCurrentLink.trim() && !newCustomItemPurchaseLinks.includes(newCustomItemCurrentLink.trim())) {
      setNewCustomItemPurchaseLinks(prev => [...prev, newCustomItemCurrentLink.trim()]);
      setNewCustomItemCurrentLink("");
    }
  }, [newCustomItemCurrentLink, newCustomItemPurchaseLinks]);

  const removeNewCustomPurchaseLink = useCallback((linkToRemove: string) => { // NEW
    setNewCustomItemPurchaseLinks(prev => prev.filter(link => link !== linkToRemove));
  }, []);

  // --- Edit Material Modal Actions ---
  const openEditMaterialModal = useCallback((material: Material) => {
    // No userId check needed for local storage
    setEditingMaterial(material);
    setEditMaterialName(material.name);
    setEditMaterialTraceQuantity(material.traceQuantity);
    setEditMaterialTraceUnit(material.traceUnit);
    setEditMaterialBaseQuantity(material.baseQuantity);
    setEditMaterialBaseUnit(material.baseUnit);
    setEditMaterialFullPrice(material.fullPrice);
    setEditMaterialDescription(material.description);
    setEditMaterialFunctionDescriptions(material.functionDescriptions || []);
    setEditMaterialPurchaseLinks(material.purchaseLinks || []); // NEW
    setEditMaterialCurrentLink(""); // NEW
    setEditMaterialType(material.type);
    setCurrentEditFunctionSelection("");

    // Determine source for display/logic
    if (basicMaterials.some(m => m.id === material.id) || aggregates.some(m => m.id === material.id) || additives.some(m => m.id === material.id)) {
      setEditingMaterialSource('active');
    } else if (allUserCustomMaterials.some(m => m.id === material.id && m.is_deleted)) {
      setEditingMaterialSource('deletedCustom');
    } else {
      setEditingMaterialSource('default'); // This case is for materials from allDefaultMaterials not currently active
    }
    setIsEditMaterialModalOpen(true);
  }, [basicMaterials, aggregates, additives, allUserCustomMaterials]);

  const saveEditedMaterialHandler = useCallback(() => {
    // No userId check needed for local storage
    if (!editingMaterial || !editingMaterialSource) return;

    if (!editMaterialName.trim()) {
      toast.error('Por favor, insira um nome para o material.');
      return;
    }
    if (editMaterialBaseQuantity <= 0 || editMaterialFullPrice < 0) {
      toast.error('Quantidade base e preço cheio devem ser valores válidos.');
      return;
    }

    const updatedFields: Partial<Material> = {
      name: editMaterialName.trim(),
      traceQuantity: editMaterialTraceQuantity,
      traceUnit: editMaterialTraceUnit,
      baseQuantity: editMaterialBaseQuantity,
      baseUnit: editMaterialBaseUnit,
      fullPrice: editMaterialFullPrice,
      description: editMaterialDescription.trim(),
      functionDescriptions: editMaterialFunctionDescriptions.length > 0 ? editMaterialFunctionDescriptions : undefined,
      purchaseLinks: editMaterialPurchaseLinks, // NEW
      type: editMaterialType,
    };

    saveEditedMaterial(editingMaterial, updatedFields, editingMaterialSource);

    setIsEditMaterialModalOpen(false);
    setEditingMaterial(null);
    setEditingMaterialSource(null);
  }, [editingMaterial, editingMaterialSource, editMaterialName, editMaterialTraceQuantity, editMaterialTraceUnit, editMaterialBaseQuantity, editMaterialBaseUnit, editMaterialFullPrice, editMaterialDescription, editMaterialFunctionDescriptions, editMaterialPurchaseLinks, editMaterialType, saveEditedMaterial]);

  const addFunctionToEditMaterial = useCallback(() => {
    if (currentEditFunctionSelection && !editMaterialFunctionDescriptions.includes(currentEditFunctionSelection)) {
      setEditMaterialFunctionDescriptions(prev => [...prev, currentEditFunctionSelection]);
      setCurrentEditFunctionSelection("");
    }
  }, [currentEditFunctionSelection, editMaterialFunctionDescriptions]);

  const removeFunctionFromEditMaterial = useCallback((funcToRemove: string) => {
    setEditMaterialFunctionDescriptions(prev => prev.filter(func => func !== funcToRemove));
  }, []);

  const addEditPurchaseLink = useCallback(() => { // NEW
    if (editMaterialCurrentLink.trim() && !editMaterialPurchaseLinks.includes(editMaterialCurrentLink.trim())) {
      setEditMaterialPurchaseLinks(prev => [...prev, editMaterialCurrentLink.trim()]);
      setEditMaterialCurrentLink("");
    }
  }, [editMaterialCurrentLink, editMaterialPurchaseLinks]);

  const removeEditPurchaseLink = useCallback((linkToRemove: string) => { // NEW
    setEditMaterialPurchaseLinks(prev => prev.filter(link => link !== linkToRemove));
  }, []);

  // --- Add Function Modal Actions ---
  const handleAddFunction = useCallback(() => {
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
  }, [newFunctionInput, availableFunctions, setAvailableFunctions]);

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
    newCustomItemPurchaseLinks, setNewCustomItemPurchaseLinks, // NEW
    newCustomItemCurrentLink, setNewCustomItemCurrentLink, // NEW
    newCustomItemType,
    currentNewFunctionSelection, setCurrentNewFunctionSelection,
    handleAddCustomMaterialToCategory,
    addCustomMaterial,
    addFunctionToNewMaterial,
    removeFunctionFromNewMaterial,
    addNewCustomPurchaseLink, // NEW
    removeNewCustomPurchaseLink, // NEW

    // Edit Material Modal
    isEditMaterialModalOpen, setIsEditMaterialModalOpen,
    // editingMaterial, setEditingMaterial, // Keep this for internal use
    editMaterialName, setEditMaterialName,
    editMaterialTraceQuantity, setEditMaterialTraceQuantity,
    editMaterialTraceUnit, setEditMaterialTraceUnit,
    editMaterialBaseQuantity, setEditMaterialBaseQuantity,
    editMaterialBaseUnit, setEditMaterialBaseUnit,
    editMaterialFullPrice, setEditMaterialFullPrice,
    editMaterialDescription, setEditMaterialDescription,
    editMaterialFunctionDescriptions, setEditMaterialFunctionDescriptions,
    editMaterialPurchaseLinks, setEditMaterialPurchaseLinks, // NEW
    editMaterialCurrentLink, setEditMaterialCurrentLink, // NEW
    editMaterialType, setEditMaterialType,
    // editingMaterialSource, setEditingMaterialSource, // Keep this for internal use
    currentEditFunctionSelection, setCurrentEditFunctionSelection,
    openEditMaterialModal,
    saveEditedMaterialHandler,
    addFunctionToEditMaterial,
    removeFunctionFromEditMaterial,
    addEditPurchaseLink, // NEW
    removeEditPurchaseLink, // NEW

    // Add Function Modal
    isAddFunctionModalOpen, setIsAddFunctionModalOpen,
    newFunctionInput, setNewFunctionInput,
    handleAddFunction,
  };
};