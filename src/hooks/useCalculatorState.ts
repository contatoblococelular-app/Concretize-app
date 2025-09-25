import { useState, useEffect, useCallback, useMemo } from "react";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { Material, SavedTrace } from "@/types/materials";
import { functionIconMap } from "@/utils/functionIcons";

// Helper function to get initial materials from the default list
const getInitialMaterials = (type: Material['type']) =>
  allDefaultMaterials.filter(m => m.type === type).map(m => ({ ...m, calculatedCost: 0 }));

export const useCalculatorState = () => {
  // Project Info State
  const [projectName, setProjectName] = useState<string>("");
  const [projectDate, setProjectDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [formSize, setFormSize] = useState<number>(21);

  // Material States
  const [basicMaterials, setBasicMaterials] = useState<Material[]>(getInitialMaterials('materiaisBasicos'));
  const [aggregates, setAggregates] = useState<Material[]>(getInitialMaterials('agregados'));
  const [additives, setAdditives] = useState<Material[]>(getInitialMaterials('aditivos'));

  // Deleted Materials State (for custom materials and removed default materials)
  const [deletedCustomMaterials, setDeletedCustomMaterials] = useState<Material[]>([]);

  // Saved Traces State
  const [savedTraces, setSavedTraces] = useState<SavedTrace[]>([]);

  // Calculated Totals
  const [massaBaseTotal, setMassaBaseTotal] = useState<number>(0);
  const [resumoPropAreia, setResumoPropAreia] = useState<string>("0.00");
  const [resumoPropGesso, setResumoPropGesso] = useState<string>("0.00");
  const [resumoPropFilito, setResumoPropFilito] = useState<string>("0.00");
  const [totalTraceCost, setTotalTraceCost] = useState<number>(0);

  // State for available functions (for modals)
  const [availableFunctions, setAvailableFunctions] = useState<string[]>(Object.keys(functionIconMap));

  // Active material IDs for the MaterialWall to know which are already added
  const activeMaterialIds = useMemo(() => {
    const ids = new Set<string>();
    basicMaterials.forEach(m => ids.add(m.id));
    aggregates.forEach(m => ids.add(m.id));
    additives.forEach(m => ids.add(m.id));
    return ids;
  }, [basicMaterials, aggregates, additives]);

  // Load saved data from localStorage on component mount
  useEffect(() => {
    console.log("[useCalculatorState] 🔄 Attempting to load savedTraces and deletedCustomMaterials from localStorage...");
    try {
      const storedTraces = localStorage.getItem('savedTraces');
      if (storedTraces) {
        const parsedTraces = JSON.parse(storedTraces);
        setSavedTraces(parsedTraces);
        console.log("[useCalculatorState] ✅ Successfully loaded savedTraces from localStorage:", parsedTraces);
      } else {
        console.log("[useCalculatorState] ⚠️ No savedTraces found in localStorage. Initializing with empty array.");
        setSavedTraces([]); // Initialize with empty array if nothing found
      }

      const storedDeletedMaterials = localStorage.getItem('deletedCustomMaterials');
      if (storedDeletedMaterials) {
        const parsedDeletedMaterials = JSON.parse(storedDeletedMaterials);
        setDeletedCustomMaterials(parsedDeletedMaterials);
        console.log("[useCalculatorState] ✅ Successfully loaded deletedCustomMaterials from localStorage:", parsedDeletedMaterials);
      } else {
        console.log("[useCalculatorState] ⚠️ No deletedCustomMaterials found in localStorage. Initializing with empty array.");
        setDeletedCustomMaterials([]); // Initialize with empty array if nothing found
      }

    } catch (error) {
      console.error("[useCalculatorState] ❌ Failed to load data from localStorage. Initializing with empty arrays.", error);
      setSavedTraces([]); // Ensure state is clean on error
      setDeletedCustomMaterials([]); // Ensure state is clean on error
    }
  }, []); // Empty dependency array means it runs once on mount

  // Persist savedTraces to localStorage whenever it changes
  useEffect(() => {
    if (savedTraces.length > 0) {
      console.log("[useCalculatorState] 💾 savedTraces state updated, persisting to localStorage:", savedTraces);
      localStorage.setItem('savedTraces', JSON.stringify(savedTraces));
    } else {
      // If savedTraces becomes empty, clear it from localStorage
      console.log("[useCalculatorState] 🗑️ savedTraces state is empty, clearing from localStorage.");
      localStorage.removeItem('savedTraces');
    }
  }, [savedTraces]);

  // Persist deletedCustomMaterials to localStorage whenever it changes
  useEffect(() => {
    if (deletedCustomMaterials.length > 0) {
      console.log("[useCalculatorState] 💾 deletedCustomMaterials state updated, persisting to localStorage:", deletedCustomMaterials);
      localStorage.setItem('deletedCustomMaterials', JSON.stringify(deletedCustomMaterials));
    } else {
      console.log("[useCalculatorState] 🗑️ deletedCustomMaterials state is empty, clearing from localStorage.");
      localStorage.removeItem('deletedCustomMaterials');
    }
  }, [deletedCustomMaterials]);

  // Main Calculation Function
  const calculateTrace = useCallback(() => {
    const formSizeVal = formSize;
    const cimentoVal = basicMaterials.find(item => item.id === 'cimento')?.traceQuantity || 0;

    let currentMassaBase = 0;
    basicMaterials.forEach(item => {
      currentMassaBase += item.traceQuantity;
    });

    setMassaBaseTotal(currentMassaBase);

    let currentTotalCost = 0;

    setBasicMaterials(prev => prev.map(item => {
      const propPercent = currentMassaBase !== 0 ? (item.traceQuantity / currentMassaBase * 100).toFixed(2) + '%' : '0.00%';
      const cost = item.baseQuantity > 0 ? (item.traceQuantity / item.baseQuantity) * item.fullPrice : 0;
      currentTotalCost += cost;
      return { ...item, proportion: propPercent, calculatedCost: cost };
    }));
    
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

    const cimentoForRatio = basicMaterials.find(item => item.id === 'cimento')?.traceQuantity || 0;
    const areiaForRatio = basicMaterials.find(item => item.id === 'areia')?.traceQuantity || 0;
    const gessoForRatio = basicMaterials.find(item => item.id === 'gesso')?.traceQuantity || 0;
    const filitoForRatio = basicMaterials.find(item => item.id === 'filito')?.traceQuantity || 0;

    setResumoPropAreia(cimentoForRatio !== 0 ? (areiaForRatio / cimentoForRatio).toFixed(2) : '0.00');
    setResumoPropGesso(cimentoForRatio !== 0 ? (gessoForRatio / cimentoForRatio).toFixed(2) : '0.00');
    setResumoPropFilito(cimentoForRatio !== 0 ? (filitoForRatio / cimentoForRatio).toFixed(2) : '0.00');
  }, [formSize, basicMaterials, aggregates, additives]);

  useEffect(() => {
    calculateTrace();
  }, [calculateTrace]);

  return {
    projectName, setProjectName,
    projectDate, setProjectDate,
    formSize, setFormSize,
    basicMaterials, setBasicMaterials,
    aggregates, setAggregates,
    additives, setAdditives,
    deletedCustomMaterials, setDeletedCustomMaterials,
    savedTraces, setSavedTraces,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
    availableFunctions, setAvailableFunctions,
    activeMaterialIds,
    calculateTrace, // Expose for PDF generation
  };
};