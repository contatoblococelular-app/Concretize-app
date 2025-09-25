import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppButton from "@/components/AppButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Redo, FileText, SquarePlus, X, Save, Pencil, CheckCircle, Plus, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import MaterialWall from "@/components/MaterialWall";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { functionIconMap } from "@/utils/functionIcons"; // Import functionIconMap
import { Material, SavedTrace } from "@/types/materials";
import { Badge } from "@/components/ui/badge"; // Import Badge component

// Helper function to get initial materials from the default list, excluding 'calvirgem'
const getInitialMaterials = (type: Material['type']) => 
  allDefaultMaterials.filter(m => m.type === type && m.id !== 'calvirgem').map(m => ({ ...m, calculatedCost: 0 })); // Initialize calculatedCost

const CalculatorPage: React.FC = () => {
  const navigate = useNavigate();

  // Project Info State
  const [projectName, setProjectName] = useState<string>("");
  const [projectDate, setProjectDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [formSize, setFormSize] = useState<number>(21);

  // Material States (now unified)
  const [basicMaterials, setBasicMaterials] = useState<Material[]>(getInitialMaterials('materiaisBasicos'));
  const [calVirgemProp, setCalVirgemProp] = useState<number>(1.64); // Proportion in %
  const [calVirgemKg, setCalVirgemKg] = useState<number>(0); // Calculated kg for Cal Virgem
  const [calVirgemProportionDisplay, setCalVirgemProportionDisplay] = useState<string>('0.00%');
  const [calVirgemCalculatedCost, setCalVirgemCalculatedCost] = useState<number>(0); // Calculated cost for Cal Virgem

  const [aggregates, setAggregates] = useState<Material[]>(getInitialMaterials('agregados'));
  const [additives, setAdditives] = useState<Material[]>(getInitialMaterials('aditivos'));

  // Deleted Materials State (only for custom materials)
  const [deletedCustomMaterials, setDeletedCustomMaterials] = useState<Material[]>([]);
  // New state for default materials hidden from the wall
  const [hiddenDefaultMaterialIds, setHiddenDefaultMaterialIds] = useState<Set<string>>(new Set());

  // Saved Traces State
  const [savedTraces, setSavedTraces] = useState<SavedTrace[]>([]);

  // Calculated Totals
  const [massaBaseTotal, setMassaBaseTotal] = useState<number>(0);
  const [resumoPropAreia, setResumoPropAreia] = useState<string>("0.00");
  const [resumoPropGesso, setResumoPropGesso] = useState<string>("0.00");
  const [resumoPropFilito, setResumoPropFilito] = useState<string>("0.00");
  const [totalTraceCost, setTotalTraceCost] = useState<number>(0); // New state for total cost

  // State for available functions and adding new ones
  const [availableFunctions, setAvailableFunctions] = useState<string[]>(Object.keys(functionIconMap)); // Initialize with keys from functionIconMap
  const [isAddFunctionModalOpen, setIsAddFunctionModalOpen] = useState<boolean>(false);
  const [newFunctionInput, setNewFunctionInput] = useState<string>("");

  // Modal State for adding *custom* materials (re-introducing this for custom materials)
  const [isCustomMaterialModalOpen, setIsCustomMaterialModalOpen] = useState<boolean>(false);
  const [newCustomItemName, setNewCustomItemName] = useState<string>("");
  const [newCustomItemTraceQuantity, setNewCustomItemTraceQuantity] = useState<number>(1);
  const [newCustomItemTraceUnit, setNewCustomItemTraceUnit] = useState<string>("kg");
  const [newCustomItemBaseQuantity, setNewCustomItemBaseQuantity] = useState<number>(1);
  const [newCustomItemBaseUnit, setNewCustomItemBaseUnit] = useState<string>("kg");
  const [newCustomItemFullPrice, setNewCustomItemFullPrice] = useState<number>(0);
  const [newCustomItemDescription, setNewCustomItemDescription] = useState<string>("");
  const [newCustomItemFunctionDescriptions, setNewCustomItemFunctionDescriptions] = useState<string[]>([]); // Changed to array
  const [newCustomItemType, setNewCustomItemType] = useState<'materiaisBasicos' | 'agregados' | 'aditivos'>('materiaisBasicos'); // Keep this state, but it will be set by the button click

  const [currentNewFunctionSelection, setCurrentNewFunctionSelection] = useState<string>(""); // For adding one function at a time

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
  const [editMaterialFunctionDescriptions, setEditMaterialFunctionDescriptions] = useState<string[]>([]); // Changed to array
  const [editMaterialType, setEditMaterialType] = useState<'materiaisBasicos' | 'agregados' | 'aditivos'>('materiaisBasicos');
  const [editingMaterialSource, setEditingMaterialSource] = useState<'active' | 'default' | 'deletedCustom' | null>(null); // To track where the material came from
  const [currentEditFunctionSelection, setCurrentEditFunctionSelection] = useState<string>(""); // For adding one function at a time


  // Helper to generate unique IDs
  const generateId = (name: string) => name.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '');

  // Active material IDs for the MaterialWall to know which are already added
  const activeMaterialIds = useMemo(() => {
    const ids = new Set<string>();
    basicMaterials.forEach(m => ids.add(m.id));
    aggregates.forEach(m => ids.add(m.id));
    additives.forEach(m => ids.add(m.id));
    return ids;
  }, [basicMaterials, aggregates, additives]);

  // Filter default materials to display in the wall
  const displayableDefaultMaterials = useMemo(() => {
    // Exclude 'calvirgem' always from the wall, and also any other hidden default materials
    return allDefaultMaterials.filter(m => m.id !== 'calvirgem' && !hiddenDefaultMaterialIds.has(m.id));
  }, [hiddenDefaultMaterialIds]);

  // Load saved traces from localStorage on component mount
  useEffect(() => {
    try {
      const storedTraces = localStorage.getItem('savedTraces');
      if (storedTraces) {
        setSavedTraces(JSON.parse(storedTraces));
      }
      const storedHiddenDefaults = localStorage.getItem('hiddenDefaultMaterialIds');
      if (storedHiddenDefaults) {
        setHiddenDefaultMaterialIds(new Set(JSON.parse(storedHiddenDefaults)));
      }
    } catch (error) {
      console.error("Failed to load data from localStorage", error);
    }
  }, []);

  // Save hidden default material IDs to localStorage
  useEffect(() => {
    localStorage.setItem('hiddenDefaultMaterialIds', JSON.stringify(Array.from(hiddenDefaultMaterialIds)));
  }, [hiddenDefaultMaterialIds]);

  // Update material value handler
  const handleMaterialValueChange = useCallback((type: Material['type'], id: string, newValue: number) => {
    if (type === 'materiaisBasicos') {
      setBasicMaterials(prev => prev.map(item => item.id === id ? { ...item, traceQuantity: newValue } : item));
    } else if (type === 'agregados') {
      setAggregates(prev => prev.map(item => item.id === id ? { ...item, traceQuantity: newValue } : item));
    } else if (type === 'aditivos') {
      setAdditives(prev => prev.map(item => item.id === id ? { ...item, traceQuantity: newValue } : item));
    }
  }, []);

  // Calculate Cal Virgem
  const calculateCalVirgem = useCallback(() => {
    const cimentoVal = basicMaterials.find(item => item.id === 'cimento')?.traceQuantity || 0;
    const areiaVal = basicMaterials.find(item => item.id === 'areia')?.traceQuantity || 0;
    const gessoVal = basicMaterials.find(item => item.id === 'gesso')?.traceQuantity || 0;
    const filitoVal = basicMaterials.find(item => item.id === 'filito')?.traceQuantity || 0;
    const aguaVal = basicMaterials.find(item => item.id === 'agua')?.traceQuantity || 0; // Get water quantity

    let otherBasicMaterialsSum = 0;
    basicMaterials.filter(item => !item.isDefault && item.id !== 'cimento' && item.id !== 'areia' && item.id !== 'gesso' && item.id !== 'filito' && item.id !== 'agua').forEach(item => {
      otherBasicMaterialsSum += item.traceQuantity;
    });

    const massaBaseSemCal = cimentoVal + areiaVal + gessoVal + filitoVal + aguaVal + otherBasicMaterialsSum;

    let cal = 0;
    if (calVirgemProp > 0 && calVirgemProp < 100) { // Only calculate if prop is positive and less than 100
      cal = ((calVirgemProp / 100) * massaBaseSemCal) / (1 - calVirgemProp / 100);
    } else if (calVirgemProp >= 100) { // Handle 100% or more as full mass
      cal = massaBaseSemCal;
    }
    // If calVirgemProp is 0, cal remains 0.
    setCalVirgemKg(cal);

    // Calculate cost for Cal Virgem (assuming a default material for Cal Virgem exists in allDefaultMaterials)
    const calVirgemDefault = allDefaultMaterials.find(m => m.id === 'calvirgem'); // Assuming 'calvirgem' is the ID for Cal Virgem
    if (calVirgemDefault && calVirgemDefault.baseQuantity > 0 && cal > 0) { // Only calculate cost if cal > 0
      const cost = (cal / calVirgemDefault.baseQuantity) * calVirgemDefault.fullPrice;
      setCalVirgemCalculatedCost(cost);
    } else {
      setCalVirgemCalculatedCost(0);
    }

  }, [basicMaterials, calVirgemProp]);

  // Main Calculation Function
  const calculateTrace = useCallback(() => {
    const formSizeVal = formSize;

    const cimentoVal = basicMaterials.find(item => item.id === 'cimento')?.traceQuantity || 0;

    let currentMassaBase = 0;
    basicMaterials.forEach(item => {
      currentMassaBase += item.traceQuantity;
    });
    currentMassaBase += calVirgemKg; // Add calculated Cal Virgem

    setMassaBaseTotal(currentMassaBase);

    let currentTotalCost = 0;

    // Update proportions and calculatedCost for Basic Materials
    setBasicMaterials(prev => prev.map(item => {
      const propPercent = currentMassaBase !== 0 ? (item.traceQuantity / currentMassaBase * 100).toFixed(2) + '%' : '0.00%';
      const cost = item.baseQuantity > 0 ? (item.traceQuantity / item.baseQuantity) * item.fullPrice : 0;
      currentTotalCost += cost;
      return { ...item, proportion: propPercent, calculatedCost: cost };
    }));
    setCalVirgemProportionDisplay(currentMassaBase !== 0 && calVirgemKg > 0 ? (calVirgemKg / currentMassaBase * 100).toFixed(2) + '%' : '0.00%');
    currentTotalCost += calVirgemCalculatedCost;


    // Update proportions and calculatedCost for Aggregates
    setAggregates(prev => prev.map(item => {
      let propText = '';
      if (item.traceUnit === 'L') {
        propText = formSizeVal !== 0 ? (item.traceQuantity / formSizeVal * 100).toFixed(2) + '%' : '0.00%';
      } else if (item.traceUnit === 'g') {
        propText = cimentoVal !== 0 ? (item.traceQuantity / cimentoVal).toFixed(2) + ' g/kg' : '0.00 g/kg';
      } else if (item.traceUnit === 'ml') {
        propText = cimentoVal !== 0 ? (item.traceQuantity / cimentoVal).toFixed(2) + ' ml/kg' : '0.00 ml/kg';
      } else {
        propText = currentMassaBase !== 0 ? (item.traceQuantity / currentMassaBase * 100).toFixed(2) + '%' : '0.00%';
      }
      const cost = item.baseQuantity > 0 ? (item.traceQuantity / item.baseQuantity) * item.fullPrice : 0;
      currentTotalCost += cost;
      return { ...item, proportion: propText, calculatedCost: cost };
    }));

    // Update proportions and calculatedCost for Additives
    setAdditives(prev => prev.map(item => {
      let propText = '';
      if (item.traceUnit === 'g') {
        propText = cimentoVal !== 0 ? (item.traceQuantity / cimentoVal).toFixed(2) + ' g/kg' : '0.00 g/kg';
      } else if (item.traceUnit === 'ml') {
        propText = cimentoVal !== 0 ? (item.traceQuantity / cimentoVal).toFixed(2) + ' ml/kg' : '0.00 ml/kg';
      } else if (item.traceUnit === 'L') {
        propText = currentMassaBase !== 0 ? (item.traceQuantity / currentMassaBase).toFixed(2) + ' L/kg' : '0.00 L/kg';
      } else {
        propText = currentMassaBase !== 0 ? (item.traceQuantity / currentMassaBase * 100).toFixed(2) + '%' : '0.00%';
      }
      const cost = item.baseQuantity > 0 ? (item.traceQuantity / item.baseQuantity) * item.fullPrice : 0;
      currentTotalCost += cost;
      return { ...item, proportion: propText, calculatedCost: cost };
    }));

    setTotalTraceCost(currentTotalCost);

    // Summary proportions (Cimento : Areia : Gesso : Filito)
    const cimentoForRatio = basicMaterials.find(item => item.id === 'cimento')?.traceQuantity || 0;
    const areiaForRatio = basicMaterials.find(item => item.id === 'areia')?.traceQuantity || 0;
    const gessoForRatio = basicMaterials.find(item => item.id === 'gesso')?.traceQuantity || 0;
    const filitoForRatio = basicMaterials.find(item => item.id === 'filito')?.traceQuantity || 0;

    setResumoPropAreia(cimentoForRatio !== 0 ? (areiaForRatio / cimentoForRatio).toFixed(2) : '0.00');
    setResumoPropGesso(cimentoForRatio !== 0 ? (gessoForRatio / cimentoForRatio).toFixed(2) : '0.00');
    setResumoPropFilito(cimentoForRatio !== 0 ? (filitoForRatio / cimentoForRatio).toFixed(2) : '0.00');

  }, [formSize, basicMaterials, aggregates, additives, calVirgemKg, calVirgemCalculatedCost]);


  useEffect(() => {
    calculateCalVirgem();
  }, [calculateCalVirgem]);

  useEffect(() => {
    calculateTrace();
  }, [calculateTrace]);


  // Reset Function
  const resetForm = () => {
    setProjectName("");
    setProjectDate(new Date().toISOString().split("T")[0]);
    setFormSize(21);

    setBasicMaterials(getInitialMaterials('materiaisBasicos')); // Restore initial defaults
    setCalVirgemProp(1.64); // Reset Cal Virgem proportion to default

    setAggregates(getInitialMaterials('agregados')); // Restore initial defaults
    setAdditives(getInitialMaterials('aditivos')); // Restore initial defaults

    setDeletedCustomMaterials([]); // Clear deleted custom materials
    setHiddenDefaultMaterialIds(new Set()); // Clear hidden default materials
  };

  // Add material from MaterialWall or custom material modal
  const handleAddMaterial = useCallback((materialToAdd: Material) => {
    if (activeMaterialIds.has(materialToAdd.id)) {
      alert(`${materialToAdd.name} já está no seu traço.`);
      return;
    }

    // When adding from the wall, use its baseQuantity/baseUnit as initial traceQuantity/traceUnit
    const newMaterial = { 
      ...materialToAdd, 
      traceQuantity: materialToAdd.baseQuantity, // Use base quantity as initial trace quantity
      traceUnit: materialToAdd.baseUnit,         // Use base unit as initial trace unit
      proportion: '0.00%', 
      calculatedCost: 0 
    }; 

    if (newMaterial.type === 'materiaisBasicos') {
      setBasicMaterials(prev => [...prev, newMaterial]);
    } else if (newMaterial.type === 'agregados') {
      setAggregates(prev => [...prev, newMaterial]);
    } else if (newMaterial.type === 'aditivos') {
      setAdditives(prev => [...prev, newMaterial]);
    }
  }, [activeMaterialIds]);

  // Remove material from active lists
  const removeItem = (idToRemove: string, type: Material['type']) => {
    if (type === 'materiaisBasicos') {
      setBasicMaterials(prev => {
        const itemToRemove = prev.find(item => item.id === idToRemove);
        if (itemToRemove && !itemToRemove.isDefault) { // If it's a custom material, move to deleted
          setDeletedCustomMaterials(deletedPrev => [...deletedPrev, itemToRemove]);
        }
        return prev.filter(item => item.id !== idToRemove);
      });
    } else if (type === 'agregados') {
      setAggregates(prev => {
        const itemToRemove = prev.find(item => item.id === idToRemove);
        if (itemToRemove && !itemToRemove.isDefault) {
          setDeletedCustomMaterials(deletedPrev => [...deletedPrev, itemToRemove]);
        }
        return prev.filter(item => item.id !== idToRemove);
      });
    } else if (type === 'aditivos') {
      setAdditives(prev => {
        const itemToRemove = prev.find(item => item.id === idToRemove);
        if (itemToRemove && !itemToRemove.isDefault) {
          setDeletedCustomMaterials(deletedPrev => [...deletedPrev, itemToRemove]);
        }
        return prev.filter(item => item.id !== idToRemove);
      });
    }
  };

  // Restore custom material
  const restoreCustomItem = (idToRestore: string) => {
    setDeletedCustomMaterials(prev => {
      const itemToRestore = prev.find(item => item.id === idToRestore);
      if (itemToRestore) {
        handleAddMaterial(itemToRestore); // Use handleAddMaterial to add it back
      }
      return prev.filter(item => item.id !== idToRestore);
    });
  };

  // Permanently delete custom material
  const permanentlyDeleteCustomItem = (idToRemove: string) => {
    setDeletedCustomMaterials(prev => prev.filter(item => item.id !== idToRemove));
  };

  // Hide default material from the wall
  const hideDefaultMaterial = (materialId: string) => {
    setHiddenDefaultMaterialIds(prev => new Set(prev).add(materialId));
  };

  // Restore default material to the wall
  const restoreDefaultMaterial = (materialId: string) => {
    setHiddenDefaultMaterialIds(prev => {
      const newSet = new Set(prev);
      newSet.delete(materialId);
      return newSet;
    });
  };

  // Add new *custom* material via modal
  const addCustomMaterial = () => {
    if (!newCustomItemName.trim()) {
      alert('Por favor, insira um nome para o material.');
      return;
    }
    if (newCustomItemBaseQuantity <= 0 || newCustomItemFullPrice < 0) {
      alert('Quantidade base e preço cheio devem ser valores válidos.');
      return;
    }

    const id = generateId(newCustomItemName);

    // Check for duplicate ID across all lists (active, default, and deleted custom)
    const allCurrentMaterialIds = new Set<string>();
    allDefaultMaterials.forEach(m => allCurrentMaterialIds.add(m.id));
    activeMaterialIds.forEach(id => allCurrentMaterialIds.add(id));
    deletedCustomMaterials.forEach(m => allCurrentMaterialIds.add(m.id));

    if (allCurrentMaterialIds.has(id)) {
      alert('Já existe um material com este nome. Por favor, escolha outro nome.');
      return;
    }

    const newItem: Material = {
      id,
      name: newCustomItemName.trim(),
      traceQuantity: newCustomItemTraceQuantity, // Initial trace quantity
      traceUnit: newCustomItemTraceUnit,         // Initial trace unit
      baseQuantity: newCustomItemBaseQuantity,
      baseUnit: newCustomItemBaseUnit,
      fullPrice: newCustomItemFullPrice,
      calculatedCost: 0, // Will be calculated by calculateTrace
      type: newCustomItemType,
      isDefault: false, // This is a custom material
      proportion: '0.00%',
      description: newCustomItemDescription.trim() || `Material personalizado: ${newCustomItemName.trim()}`,
      functionDescriptions: newCustomItemFunctionDescriptions.length > 0 ? newCustomItemFunctionDescriptions : undefined, // Use array
    };

    handleAddMaterial(newItem); // Add to active list
    setIsCustomMaterialModalOpen(false); // Close modal
    setNewCustomItemName('');
    setNewCustomItemTraceQuantity(1);
    setNewCustomItemTraceUnit('kg');
    setNewCustomItemBaseQuantity(1);
    setNewCustomItemBaseUnit('kg');
    setNewCustomItemFullPrice(0);
    setNewCustomItemDescription('');
    setNewCustomItemFunctionDescriptions([]); // Reset array
    setCurrentNewFunctionSelection(""); // Reset selection
    setNewCustomItemType('materiaisBasicos'); // Reset to default type for next custom material
  };

  // Open Edit Material Modal
  const openEditMaterialModal = (material: Material) => {
    setEditingMaterial(material);
    setEditMaterialName(material.name);
    setEditMaterialTraceQuantity(material.traceQuantity);
    setEditMaterialTraceUnit(material.traceUnit);
    setEditMaterialBaseQuantity(material.baseQuantity);
    setEditMaterialBaseUnit(material.baseUnit);
    setEditMaterialFullPrice(material.fullPrice);
    setEditMaterialDescription(material.description);
    setEditMaterialFunctionDescriptions(material.functionDescriptions || []); // Set array
    setEditMaterialType(material.type);
    setCurrentEditFunctionSelection(""); // Reset selection

    // Determine the source of the material being edited
    if (basicMaterials.some(m => m.id === material.id) || aggregates.some(m => m.id === material.id) || additives.some(m => m.id === material.id)) {
      setEditingMaterialSource('active');
    } else if (deletedCustomMaterials.some(m => m.id === material.id)) {
      setEditingMaterialSource('deletedCustom');
    } else { // Must be from allDefaultMaterials (not currently in active trace)
      setEditingMaterialSource('default');
    }
    setIsEditMaterialModalOpen(true);
  };

  // Save Edited Material
  const saveEditedMaterial = () => {
    if (!editingMaterial || !editingMaterialSource) return;

    if (!editMaterialName.trim()) {
      alert('Por favor, insira um nome para o material.');
      return;
    }
    if (editMaterialBaseQuantity <= 0 || editMaterialFullPrice < 0) {
      alert('Quantidade base e preço cheio devem ser valores válidos.');
      return;
    }

    const updatedMaterial: Material = {
      ...editingMaterial,
      name: editMaterialName.trim(),
      traceQuantity: editMaterialTraceQuantity,
      traceUnit: editMaterialTraceUnit,
      baseQuantity: editMaterialBaseQuantity,
      baseUnit: editMaterialBaseUnit,
      fullPrice: editMaterialFullPrice,
      description: editMaterialDescription.trim(),
      functionDescriptions: editMaterialFunctionDescriptions.length > 0 ? editMaterialFunctionDescriptions : undefined, // Use array
      type: editMaterialType,
    };

    if (editingMaterialSource === 'active') {
      const updateMaterialList = (prevList: Material[]) =>
        prevList.map(item => (item.id === updatedMaterial.id ? updatedMaterial : item));

      if (editingMaterial.type === 'materiaisBasicos') {
        setBasicMaterials(updateMaterialList);
      } else if (editingMaterial.type === 'agregados') {
        setAggregates(updateMaterialList);
      } else if (editingMaterial.type === 'aditivos') {
        setAdditives(updateMaterialList);
      }
    } else if (editingMaterialSource === 'deletedCustom') {
      setDeletedCustomMaterials(prev => prev.map(item => (item.id === updatedMaterial.id ? updatedMaterial : item)));
    } else if (editingMaterialSource === 'default') {
      // This is a default material from the wall, not currently active.
      // We create a NEW custom material from the edited default.
      const newCustomId = generateId(`${updatedMaterial.name}-${Date.now()}`);
      const newCustomMaterial: Material = {
        ...updatedMaterial,
        id: newCustomId, // Assign a new ID to make it a unique custom material
        isDefault: false, // It's now a custom version
      };
      handleAddMaterial(newCustomMaterial); // Add this new custom material to the active trace
    }

    setIsEditMaterialModalOpen(false);
    setEditingMaterial(null);
    setEditingMaterialSource(null);
  };

  const handleAddFunction = () => {
    if (!newFunctionInput.trim()) {
      alert('Por favor, insira um nome para a função.');
      return;
    }
    const normalizedNewFunction = newFunctionInput.trim();
    if (!availableFunctions.includes(normalizedNewFunction)) {
      setAvailableFunctions(prev => [...prev, normalizedNewFunction]);
    }
    setNewFunctionInput("");
    setIsAddFunctionModalOpen(false);
  };

  const addFunctionToNewMaterial = () => {
    if (currentNewFunctionSelection && !newCustomItemFunctionDescriptions.includes(currentNewFunctionSelection)) {
      setNewCustomItemFunctionDescriptions(prev => [...prev, currentNewFunctionSelection]);
      setCurrentNewFunctionSelection(""); // Reset selection
    }
  };

  const removeFunctionFromNewMaterial = (funcToRemove: string) => {
    setNewCustomItemFunctionDescriptions(prev => prev.filter(func => func !== funcToRemove));
  };

  const addFunctionToEditMaterial = () => {
    if (currentEditFunctionSelection && !editMaterialFunctionDescriptions.includes(currentEditFunctionSelection)) {
      setEditMaterialFunctionDescriptions(prev => [...prev, currentEditFunctionSelection]);
      setCurrentEditFunctionSelection(""); // Reset selection
    }
  };

  const removeFunctionFromEditMaterial = (funcToRemove: string) => {
    setEditMaterialFunctionDescriptions(prev => prev.filter(func => func !== funcToRemove));
  };


  const saveTrace = () => {
    if (!projectName.trim()) {
      alert("Por favor, insira um nome para o projeto antes de salvar.");
      return;
    }

    const newTrace: SavedTrace = {
      id: `trace-${Date.now()}`,
      projectName,
      projectDate,
      formSize,
      basicMaterials,
      calVirgemProp,
      aggregates,
      additives,
    };

    const updatedTraces = [...savedTraces, newTrace];
    setSavedTraces(updatedTraces);
    localStorage.setItem('savedTraces', JSON.stringify(updatedTraces));
    alert(`Traço "${projectName}" salvo com sucesso!`);
    resetForm(); // Reset the form after saving
  };

  const loadTrace = useCallback((trace: SavedTrace) => {
    setProjectName(trace.projectName);
    setProjectDate(trace.projectDate);
    setFormSize(trace.formSize);
    setBasicMaterials(trace.basicMaterials.map(m => ({ ...m, calculatedCost: 0 }))); // Recalculate cost on load
    setCalVirgemProp(trace.calVirgemProp);
    setAggregates(trace.aggregates.map(m => ({ ...m, calculatedCost: 0 }))); // Recalculate cost on load
    setAdditives(trace.additives.map(m => ({ ...m, calculatedCost: 0 }))); // Recalculate cost on load
    setDeletedCustomMaterials([]); // Clear deleted custom materials when loading a trace
    setHiddenDefaultMaterialIds(new Set()); // Clear hidden default materials when loading a trace
    // The useEffects for calculateCalVirgem and calculateTrace will run automatically
    // after state updates, ensuring proportions and costs are recalculated.
  }, []);

  const deleteSavedTrace = useCallback((idToDelete: string) => {
    const updatedTraces = savedTraces.filter(trace => trace.id !== idToDelete);
    setSavedTraces(updatedTraces);
    localStorage.setItem('savedTraces', JSON.stringify(updatedTraces));
    alert("Traço salvo excluído com sucesso!");
  }, [savedTraces]);

  // Helper to render function icon/color
  const renderFunctionIcons = (functionDescriptions?: string[]) => {
    if (!functionDescriptions || functionDescriptions.length === 0) return <span className="w-4 h-4 inline-block"></span>; // Empty space for N/A
    return (
      <div className="flex flex-wrap gap-1 justify-center">
        {functionDescriptions.map((func, index) => {
          const functionData = functionIconMap[func];
          if (!functionData) return null;
          const IconComponent = functionData.icon;
          return (
            <span key={index} className="flex items-center justify-center" title={func}>
              <IconComponent size={16} className={cn(functionData.colorClass)} />
            </span>
          );
        })}
      </div>
    );
  };

  // PDF Generation
  const generatePDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Por favor, permita pop-ups para gerar o PDF.');
      return;
    }

    const getMaterialsHTML = (materials: Material[], includeCalVirgem: boolean = false) => {
      let html = materials.map(item => {
        const functionDisplayHtml = (item.functionDescriptions || [])
          .map(func => {
            const functionData = functionIconMap[func];
            const colorStyle = functionData ? `background-color: ${functionData.colorClass.replace('text-', '').replace('-600', '#6B7280').replace('-700', '#4B5563').replace('-800', '#374151')};` : '';
            return `<span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; ${colorStyle} margin-right: 3px; vertical-align: middle;" title="${func}"></span>`;
          })
          .join('');

        return `
          <tr>
            <td>${functionDisplayHtml}</td>
            <td>${item.name}</td>
            <td>${item.traceQuantity.toFixed(2)}</td>
            <td>${item.traceUnit}</td>
            <td>${item.proportion}</td>
            <td>R$ ${item.calculatedCost.toFixed(2).replace(".", ",")}</td>
          </tr>
        `;
      }).join('');

      if (includeCalVirgem) {
        const calVirgemFunctionData = functionIconMap['Plasticidade']; // Assuming Plasticidade for Cal Virgem
        const calVirgemColorStyle = calVirgemFunctionData ? `background-color: ${calVirgemFunctionData.colorClass.replace('text-', '').replace('-600', '#6B7280').replace('-700', '#4B5563').replace('-800', '#374151')};` : '';
        const calVirgemFunctionDisplay = `<span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; ${calVirgemColorStyle} margin-right: 3px; vertical-align: middle;" title="Plasticidade"></span>`;

        html += `
          <tr>
            <td>${calVirgemFunctionDisplay}</td>
            <td>Cal Virgem</td>
            <td>${calVirgemKg.toFixed(2)}</td>
            <td>kg</td>
            <td>${calVirgemProportionDisplay}</td>
            <td>R$ ${calVirgemCalculatedCost.toFixed(2).replace(".", ",")}</td>
          </tr>
        `;
      }
      return html;
    };

    const printContent = `
      <!DOCTYPE html>
      <html lang="pt-br">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Traço de Concreto - ${projectName || 'Projeto sem nome'}</title>
          <style>
              @page {
                  size: A4;
                  margin: 2cm;
              }
              body {
                  font-family: Arial, sans-serif;
                  line-height: 1.5;
                  color: #333;
                  max-width: 21cm;
                  margin: 0 auto;
              }
              .header {
                  text-align: center;
                  margin-bottom: 20px;
                  padding-bottom: 10px;
                  border-bottom: 2px solid #6967F4; /* Using primary color directly */
                  display: flex;
                  align-items: center;
                  justify-content: center;
              }
              .logo-container {
                  width: 80px;
                  height: 80px;
                  margin-right: 20px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
              }
              .logo-image {
                  max-width: 100%;
                  max-height: 100%;
                  object-fit: contain;
              }
              .header-text {
                  text-align: left;
              }
              .header-text h1 {
                  color: #6967F4; /* Using primary color directly */
                  margin-bottom: 5px;
              }
              .info {
                  display: flex;
                  justify-content: space-between;
                  margin-bottom: 20px;
              }
              .info-item {
                  flex: 1;
              }
              .section {
                  margin-bottom: 20px;
              }
              .section h2 {
                  color: #6967F4; /* Using primary color directly */
                  border-bottom: 1px solid #ddd;
                  padding-bottom: 5px;
                  margin-bottom: 10px;
              }
              table {
                  width: 100%;
                  border-collapse: collapse;
                  margin-bottom: 15px;
              }
              th, td {
                  border: 1px solid #ddd;
                  padding: 8px;
                  text-align: left;
              }
              th {
                  background-color: rgba(105, 103, 244, 0.05); /* Light primary background */
                  font-weight: bold;
              }
              tr:nth-child(even) {
                  background-color: #f9f9f9;
              }
              .summary {
                  background-color: rgba(105, 103, 244, 0.05);
                  padding: 15px;
                  border-radius: 5px;
                  margin-top: 20px;
                  text-align: center;
              }
              .summary h3 {
                  color: #6967F4; /* Using primary color directly */
                  margin-top: 0;
              }
              .summary p {
                  font-size: 18px;
                  font-weight: bold;
              }
              .footer {
                  text-align: center;
                  margin-top: 30px;
                  font-size: 12px;
                  color: #666;
                  border-top: 1px solid #ddd;
                  padding-top: 10px;
              }
          </style>
      </head>
      <body>
          <div class="header">
              <div class="logo-container">
                  <img src="https://i.postimg.cc/Wb34rfD0/concretize.png" alt="Concretize Logo" class="logo-image">
              </div>
              <div class="header-text">
                  <h1>Traço de Concreto Celular</h1>
                  <p>Concretize - Soluções Construtivas</p>
              </div>
          </div>

          <div class="info">
              <div class="info-item">
                  <strong>Projeto:</strong> ${projectName || 'N/A'}
              </div>
              <div class="info-item">
                  <strong>Data:</strong> ${projectDate}
              </div>
              <div class="info-item">
                  <strong>Tamanho da Forma:</strong> ${formSize.toFixed(1)} L
              </div>
          </div>

          <div class="section">
              <h2>Materiais Base</h2>
              <table>
                  <thead>
                      <tr>
                          <th>Função</th>
                          <th>Material</th>
                          <th>Quantidade</th>
                          <th>Unidade</th>
                          <th>Proporção</th>
                          <th>Custo</th>
                      </tr>
                  </thead>
                  <tbody>
                      ${getMaterialsHTML(basicMaterials, true)}
                      <tr>
                          <td></td>
                          <td><strong>Massa Base Total</strong></td>
                          <td><strong>${massaBaseTotal.toFixed(2)}</strong></td>
                          <td><strong>kg</strong></td>
                          <td><strong>100%</strong></td>
                          <td></td>
                      </tr>
                  </tbody>
              </table>
          </div>

          <div class="section">
              <h2>Agregados</h2>
              <table>
                  <thead>
                      <tr>
                          <th>Função</th>
                          <th>Material</th>
                          <th>Quantidade</th>
                          <th>Unidade</th>
                          <th>Proporção</th>
                          <th>Custo</th>
                      </tr>
                  </thead>
                  <tbody>
                      ${getMaterialsHTML(aggregates)}
                  </tbody>
              </table>
          </div>

          <div class="section">
              <h2>Aditivos</h2>
              <table>
                  <thead>
                      <tr>
                          <th>Função</th>
                          <th>Material</th>
                          <th>Quantidade</th>
                          <th>Unidade</th>
                          <th>Proporção</th>
                          <th>Custo</th>
                      </tr>
                  </thead>
                  <tbody>
                      ${getMaterialsHTML(additives)}
                  </tbody>
              </table>
          </div>

          <div class="summary">
              <h3>Proporções do Traço</h3>
              <p>1 : ${resumoPropAreia} : ${resumoPropGesso} : ${resumoPropFilito}</p>
              <p style="font-size: 12px; color: #666;">(Cimento : Areia : Gesso : Filito)</p>
              <h3 style="margin-top: 15px;">Custo Total do Traço</h3>
              <p>R$ ${totalTraceCost.toFixed(2).replace(".", ",")}</p>
          </div>

          <div class="footer">
              <p>© 2025 Archverso.3d - Soluções - 35 9 91362207</p>
              <p class="mt-1">Desenvolvido para cálculo de traços de concreto celular</p>
          </div>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  // Create a Material object for Cal Virgem to pass to openEditMaterialModal
  const calVirgemMaterial: Material = useMemo(() => {
    const defaultCalVirgem = allDefaultMaterials.find(m => m.id === 'calvirgem');
    return {
      id: 'calvirgem',
      name: 'Cal Virgem',
      traceQuantity: calVirgemKg, // Use calculated kg for display in modal
      traceUnit: 'kg',
      baseQuantity: defaultCalVirgem?.baseQuantity || 20,
      baseUnit: defaultCalVirgem?.baseUnit || 'kg',
      fullPrice: defaultCalVirgem?.fullPrice || 10.00,
      calculatedCost: calVirgemCalculatedCost,
      type: 'materiaisBasicos',
      isDefault: true,
      proportion: calVirgemProportionDisplay,
      description: defaultCalVirgem?.description || 'Utilizada para melhorar a plasticidade e reduzir a retração.',
      functionDescriptions: defaultCalVirgem?.functionDescriptions || ['Plasticidade'], // Changed to array
    };
  }, [calVirgemKg, calVirgemCalculatedCost, calVirgemProportionDisplay]);

  // Function to handle adding custom material from MaterialWall
  const handleAddCustomMaterialToCategory = (type: Material['type']) => {
    setNewCustomItemType(type); // Set the type based on which button was clicked
    setIsCustomMaterialModalOpen(true);
  };


  return (
    <div>
      Calculator Page Content
    </div> 
  );
};

export default CalculatorPage;