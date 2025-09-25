import { useState, useEffect, useCallback, useMemo } from "react";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { Material, SavedTrace } from "@/types/materials";
import { functionIconMap } from "@/utils/functionIcons";
import { useAuth } from "@/contexts/AuthContext"; // Import useAuth
import {
  fetchUserTraces,
  fetchUserCustomMaterials,
  insertUserCustomMaterial,
  updateUserCustomMaterial,
  permanentlyDeleteUserCustomMaterial,
} from "@/integrations/supabase/api"; // Import Supabase API functions
import { toast } from "sonner";

// Helper function to get initial materials from the default list
const getInitialMaterials = (type: Material['type']) =>
  allDefaultMaterials.filter(m => m.type === type).map(m => ({ ...m, calculatedCost: 0 }));

export const useCalculatorState = () => {
  const { user, loading: authLoading } = useAuth(); // Get user from AuthContext
  const userId = user?.id;

  // Project Info State
  const [projectName, setProjectName] = useState<string>("");
  const [projectDate, setProjectDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [formSize, setFormSize] = useState<number>(21);

  // Material States
  const [basicMaterials, setBasicMaterials] = useState<Material[]>([]);
  const [aggregates, setAggregates] = useState<Material[]>([]);
  const [additives, setAdditives] = useState<Material[]>([]);

  // Custom Materials (active and deleted)
  const [allUserCustomMaterials, setAllUserCustomMaterials] = useState<Material[]>([]);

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

  // Loading state for Supabase data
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

  // Load data from Supabase when user changes or on initial load
  useEffect(() => {
    const loadUserData = async () => {
      if (!userId) {
        // Clear all user-specific data if no user is logged in
        setSavedTraces([]);
        setAllUserCustomMaterials([]);
        setBasicMaterials(getInitialMaterials('materiaisBasicos'));
        setAggregates(getInitialMaterials('agregados'));
        setAdditives(getInitialMaterials('aditivos'));
        setDataLoading(false);
        return;
      }

      setDataLoading(true);
      try {
        // Fetch traces
        const traces = await fetchUserTraces(userId);
        setSavedTraces(traces);

        // Fetch custom materials
        const customMaterials = await fetchUserCustomMaterials(userId);
        setAllUserCustomMaterials(customMaterials);

        // Combine default materials with active custom materials
        const activeCustomMaterials = customMaterials.filter(m => !m.is_deleted);
        
        const initialBasic = getInitialMaterials('materiaisBasicos').map(defaultMat => {
          const customVersion = activeCustomMaterials.find(cm => cm.name === defaultMat.name && cm.type === defaultMat.type);
          return customVersion ? { ...customVersion, isDefault: false } : defaultMat;
        });
        const initialAggregates = getInitialMaterials('agregados').map(defaultMat => {
          const customVersion = activeCustomMaterials.find(cm => cm.name === defaultMat.name && cm.type === defaultMat.type);
          return customVersion ? { ...customVersion, isDefault: false } : defaultMat;
        });
        const initialAdditives = getInitialMaterials('aditivos').map(defaultMat => {
          const customVersion = activeCustomMaterials.find(cm => cm.name === defaultMat.name && cm.type === defaultMat.type);
          return customVersion ? { ...customVersion, isDefault: false } : defaultMat;
        });

        setBasicMaterials(initialBasic);
        setAggregates(initialAggregates);
        setAdditives(initialAdditives);

        toast.success("Dados do usuário carregados com sucesso!");
      } catch (error: any) {
        console.error("Erro ao carregar dados do usuário do Supabase:", error.message);
        toast.error("Erro ao carregar dados do usuário.");
        // Fallback to initial state on error
        setSavedTraces([]);
        setAllUserCustomMaterials([]);
        setBasicMaterials(getInitialMaterials('materiaisBasicos'));
        setAggregates(getInitialMaterials('agregados'));
        setAdditives(getInitialMaterials('aditivos'));
      } finally {
        setDataLoading(false);
      }
    };

    if (!authLoading) {
      loadUserData();
    }
  }, [userId, authLoading]); // Rerun when user or authLoading changes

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
    allUserCustomMaterials, setAllUserCustomMaterials, // Expose for MaterialActions
    deletedCustomMaterials, // Derived state
    savedTraces, setSavedTraces,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
    availableFunctions, setAvailableFunctions,
    activeMaterialIds,
    calculateTrace, // Expose for PDF generation
    dataLoading, // Expose loading state
    userId, // Expose userId
  };
};