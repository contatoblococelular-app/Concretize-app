import { useState, useEffect, useCallback, useMemo } from "react";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { Material, SavedTrace } from "@/types/materials";
import { functionIconMap } from "@/utils/functionIcons";
import { useAuth } from "@/contexts/AuthContext"; // Still need useAuth for user info, but not for Supabase data

// Helper function to get initial materials from the default list
const getInitialMaterials = (type: Material['type']) =>
  allDefaultMaterials.filter(m => m.type === type).map(m => ({ ...m, calculatedCost: 0 }));

// Helper to load from localStorage
const loadFromLocalStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const storedValue = localStorage.getItem(key);
    if (storedValue) {
      const parsedValue = JSON.parse(storedValue);
      console.log(`[useCalculatorState] Loaded "${key}" from localStorage:`, parsedValue); // Add this log
      return parsedValue;
    }
    console.log(`[useCalculatorState] No "${key}" found in localStorage, using default.`, defaultValue); // Add this log
    return defaultValue;
  } catch (error) {
    console.error(`Error loading from localStorage for key "${key}":`, error);
    return defaultValue;
  }
};

// Helper to save to localStorage
const saveToLocalStorage = <T>(key: string, value: T) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving to localStorage for key "${key}":`, error);
  }
};

export const useCalculatorState = () => {
  const { user, loading: authLoading } = useAuth(); // Get user from AuthContext
  const userId = user?.id; // Will be a mock ID now

  // Project Info State
  const [projectName, setProjectName] = useState<string>(() => loadFromLocalStorage("projectName", ""));
  const [projectDate, setProjectDate] = useState<string>(() => loadFromLocalStorage("projectDate", new Date().toISOString().split("T")[0]));
  const [formSize, setFormSize] = useState<number>(() => loadFromLocalStorage("formSize", 21));

  // Material States
  const [basicMaterials, setBasicMaterials] = useState<Material[]>(() => loadFromLocalStorage("basicMaterials", getInitialMaterials('materiaisBasicos')));
  const [aggregates, setAggregates] = useState<Material[]>(() => loadFromLocalStorage("aggregates", getInitialMaterials('agregados')));
  const [additives, setAdditives] = useState<Material[]>(() => loadFromLocalStorage("additives", getInitialMaterials('aditivos')));

  // Custom Materials (active and deleted)
  const [allUserCustomMaterials, setAllUserCustomMaterials] = useState<Material[]>(() => loadFromLocalStorage("allUserCustomMaterials", []));

  // Saved Traces State
  const [savedTraces, setSavedTraces] = useState<SavedTrace[]>(() => loadFromLocalStorage("savedTraces", []));

  // Calculated Totals
  const [massaBaseTotal, setMassaBaseTotal] = useState<number>(0);
  const [resumoPropAreia, setResumoPropAreia] = useState<string>("0.00");
  const [resumoPropGesso, setResumoPropGesso] = useState<string>("0.00");
  const [resumoPropFilito, setResumoPropFilito] = useState<string>("0.00");
  const [totalTraceCost, setTotalTraceCost] = useState<number>(0);

  // State for available functions (for modals)
  const [availableFunctions, setAvailableFunctions] = useState<string[]>(() => loadFromLocalStorage("availableFunctions", Object.keys(functionIconMap)));

  // Loading state (now just for initial local storage load)
  const [dataLoading, setDataLoading] = useState<boolean>(true);

  // Derived state for deleted custom materials
  const deletedCustomMaterials = useMemo(() => {
    return allUserCustomMaterials.filter(m => m.is_deleted);
  }, [allUserCustomMaterials]);

  // Active material IDs for the MaterialWall to know which are already added
  const activeMaterialIds = useMemo(() => {
    const ids = new Set<string>();
    basicMaterials.forEach(m => ids.add(m.id));
    aggregates.forEach(m => ids.add(m.id));
    additives.forEach(m => ids.add(m.id));
    return ids;
  }, [basicMaterials, aggregates, additives]);

  // Effect to save states to localStorage whenever they change
  useEffect(() => { saveToLocalStorage("projectName", projectName); }, [projectName]);
  useEffect(() => { saveToLocalStorage("projectDate", projectDate); }, [projectDate]);
  useEffect(() => { saveToLocalStorage("formSize", formSize); }, [formSize]);
  useEffect(() => { saveToLocalStorage("basicMaterials", basicMaterials); }, [basicMaterials]);
  useEffect(() => { saveToLocalStorage("aggregates", aggregates); }, [aggregates]);
  useEffect(() => { saveToLocalStorage("additives", additives); }, [additives]);
  useEffect(() => { saveToLocalStorage("allUserCustomMaterials", allUserCustomMaterials); }, [allUserCustomMaterials]);
  useEffect(() => { saveToLocalStorage("savedTraces", savedTraces); }, [savedTraces]);
  useEffect(() => { saveToLocalStorage("availableFunctions", availableFunctions); }, [availableFunctions]);

  // Initial data loading (now from localStorage)
  useEffect(() => {
    // Simulate loading delay if needed, or just set to false immediately
    setDataLoading(false);
  }, []);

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
    allUserCustomMaterials, setAllUserCustomMaterials,
    deletedCustomMaterials,
    savedTraces, setSavedTraces,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
    availableFunctions, setAvailableFunctions,
    activeMaterialIds,
    calculateTrace,
    dataLoading,
    userId,
  };
};