import { useState, useCallback } from "react";
import { Material } from "@/types/materials";
import { useCalculatorState } from "./useCalculatorState";
import { useMaterialActions } from "./useMaterialActions";
import { insertUserCustomMaterial, updateUserCustomMaterial } from "@/integrations/supabase/api";
import { toast } from "sonner";

export const useMaterialModals = (calculatorState: ReturnType<typeof useCalculatorState>, materialActions: ReturnType<typeof useMaterialActions>) => {
  const {
    userId,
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
  const [editMaterialType, setEditMaterialType] = useState<'materiaisBasicos' | 'agregados' | 'aditivos'>('materiaisBasicos');
  const [editingMaterialSource, setEditingMaterialSource] = useState<'active' | 'default' | 'deletedCustom' | null>(null);
  const [currentEditFunctionSelection, setCurrentEditFunctionSelection] = useState<string>("");

  // Modal State for adding new functions
  const [isAddFunctionModalOpen, setIsAddFunctionModalOpen] = useState<boolean>(false);
  const [newFunctionInput, setNewFunctionInput] = useState<string>("");

  // --- Custom Material Modal Actions ---
  const handleAddCustomMaterialToCategory = useCallback((type: Material['type']) => {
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

    // Check for existing material with the same name (case-insensitive)
    const nameExists = allUserCustomMaterials.some(m => m.name.toLowerCase() === newCustomItemName.trim().toLowerCase());
    if (nameExists) {
      toast.error('Já existe um material com este nome. Por favor, escolha outro nome.');
      return;
    }

    try {
      const newItem: Omit<Material, 'id' | 'calculatedCost' | 'proportion' | 'isDefault' | 'created_at'> = {
        name: newCustomItemName.trim(),
        description: newCustomItemDescription.trim() || `Material personalizado: ${newCustomItemName.trim()}`,
        function_descriptions: newCustomItemFunctionDescriptions.length > 0 ? newCustomItemFunctionDescriptions : undefined,
        trace_quantity: newCustomItemTraceQuantity,
        trace_unit: newCustomItemTraceUnit,
        base_quantity: newCustomItemBaseQuantity,
        base_unit: newCustomItemBaseUnit,
        full_price: newCustomItemFullPrice,
        type: newCustomItemType,
      };

      const insertedMaterial = await insertUserCustomMaterial(userId, newItem);
      setAllUserCustomMaterials(prev => [...prev, insertedMaterial]);
      handleAddMaterial(insertedMaterial); // Add to active list in local state

      setIsCustomMaterialModalOpen(false);
      toast.success(`Material "${insertedMaterial.name}" adicionado com sucesso!`);
      // Reset form fields after adding
      setNewCustomItemName('');
      setNewCustomItemTraceQuantity(1);
      setNewCustomItemTraceUnit('kg');
      setNewCustomItemBaseQuantity(1);
      setNewCustomItemBaseUnit('kg');
      setNewCustomItemFullPrice(0);
      setNewCustomItemDescription('');
      setNewCustomItemFunctionDescriptions([]);
      setCurrentNewFunctionSelection("");
    } catch (error: any) {
      toast.error(`Erro ao adicionar material personalizado: ${error.message}`);
    }

  }, [userId, newCustomItemName, newCustomItemBaseQuantity, newCustomItemFullPrice, newCustomItemTraceQuantity, newCustomItemTraceUnit, newCustomItemBaseUnit, newCustomItemDescription, newCustomItemFunctionDescriptions, newCustomItemType, handleAddMaterial, allUserCustomMaterials, setAllUserCustomMaterials]);

  const addFunctionToNewMaterial = useCallback(() => {
    if (currentNewFunctionSelection && !newCustomItemFunctionDescriptions.includes(currentNewFunctionSelection)) {
      setNewCustomItemFunctionDescriptions(prev => [...prev, currentNewFunctionSelection]);
      setCurrentNewFunctionSelection("");
    }
  }, [currentNewFunctionSelection, newCustomItemFunctionDescriptions]);

  const removeFunctionFromNewMaterial = useCallback((funcToRemove: string) => {
    setNewCustomItemFunctionDescriptions(prev => prev.filter(func => func !== funcToRemove));
  }, []);

  // --- Edit Material Modal Actions ---
  const openEditMaterialModal = useCallback((material: Material) => {
    if (!userId) {
      toast.error("Você precisa estar logado para editar materiais.");
      return;
    }
    setEditingMaterial(material);
    setEditMaterialName(material.name);
    setEditMaterialTraceQuantity(material.traceQuantity);
    setEditMaterialTraceUnit(material.traceUnit);
    setEditMaterialBaseQuantity(material.baseQuantity);
    setEditMaterialBaseUnit(material.baseUnit);
    setEditMaterialFullPrice(material.fullPrice);
    setEditMaterialDescription(material.description);
    setEditMaterialFunctionDescriptions(material.functionDescriptions || []);
    setEditMaterialType(material.type);
    setCurrentEditFunctionSelection("");

    // Determine source for display/logic, though actual saving will use saveEditedMaterial
    if (basicMaterials.some(m => m.id === material.id) || aggregates.some(m => m.id === material.id) || additives.some(m => m.id === material.id)) {
      setEditingMaterialSource('active');
    } else if (allUserCustomMaterials.some(m => m.id === material.id && m.is_deleted)) {
      setEditingMaterialSource('deletedCustom');
    } else {
      setEditingMaterialSource('default'); // This case is for materials from allDefaultMaterials not currently active
    }
    setIsEditMaterialModalOpen(true);
  }, [userId, basicMaterials, aggregates, additives, allUserCustomMaterials]);

  const saveEditedMaterialHandler = useCallback(async () => {
    if (!userId) {
      toast.error("Você precisa estar logado para salvar alterações nos materiais.");
      return;
    }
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
      type: editMaterialType,
    };

    await saveEditedMaterial(editingMaterial, updatedFields, editingMaterialSource);

    setIsEditMaterialModalOpen(false);
    setEditingMaterial(null);
    setEditingMaterialSource(null);
  }, [userId, editingMaterial, editingMaterialSource, editMaterialName, editMaterialTraceQuantity, editMaterialTraceUnit, editMaterialBaseQuantity, editMaterialBaseUnit, editMaterialFullPrice, editMaterialDescription, editMaterialFunctionDescriptions, editMaterialType, saveEditedMaterial]);

  const addFunctionToEditMaterial = useCallback(() => {
    if (currentEditFunctionSelection && !editMaterialFunctionDescriptions.includes(currentEditFunctionSelection)) {
      setEditMaterialFunctionDescriptions(prev => [...prev, currentEditFunctionSelection]);
      setCurrentEditFunctionSelection("");
    }
  }, [currentEditFunctionSelection, editMaterialFunctionDescriptions]);

  const removeFunctionFromEditMaterial = useCallback((funcToRemove: string) => {
    setEditMaterialFunctionDescriptions(prev => prev.filter(func => func !== funcToRemove));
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
    newCustomItemType,
    currentNewFunctionSelection, setCurrentNewFunctionSelection,
    handleAddCustomMaterialToCategory,
    addCustomMaterial,
    addFunctionToNewMaterial,
    removeFunctionFromNewMaterial,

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
    editMaterialType, setEditMaterialType,
    // editingMaterialSource, setEditingMaterialSource, // Keep this for internal use
    currentEditFunctionSelection, setCurrentEditFunctionSelection,
    openEditMaterialModal,
    saveEditedMaterialHandler,
    addFunctionToEditMaterial,
    removeFunctionFromEditMaterial,

    // Add Function Modal
    isAddFunctionModalOpen, setIsAddFunctionModalOpen,
    newFunctionInput, setNewFunctionInput,
    handleAddFunction,
  };
};