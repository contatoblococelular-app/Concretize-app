import { useState, useEffect, useCallback, useMemo } from "react";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { Material, SavedTrace } from "@/types/materials";
import { functionIconMap } from "@/utils/functionIcons";

// Helper function to get initial materials from the default list, excluding 'calvirgem'
const getInitialMaterials = (type: Material['type']) =>
  allDefaultMaterials.filter(m => m.type === type && m.id !== 'calvirgem').map(m => ({ ...m, calculatedCost: 0 }));

export const useCalculatorState = () => {
  // Project Info State
  const [projectName, setProjectName] = useState<string>("");
  const [projectDate, setProjectDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [formSize, setFormSize] = useState<number>(21);

  // Material States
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

  // Filter default materials to display in the wall
  const displayableDefaultMaterials = useMemo(() => {
    return allDefaultMaterials.filter(m => m.id !== 'calvirgem' && !hiddenDefaultMaterialIds.has(m.id));
  }, [hiddenDefaultMaterialIds]);

  // Load saved data from localStorage on component mount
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

  // Calculate Cal Virgem
  const calculateCalVirgem = useCallback(() => {
    const cimentoVal = basicMaterials.find(item => item.id === 'cimento')?.traceQuantity || 0;
    const areiaVal = basicMaterials.find(item => item.id === 'areia')?.traceQuantity || 0;
    const gessoVal = basicMaterials.find(item => item.id === 'gesso')?.traceQuantity || 0;
    const filitoVal = basicMaterials.find(item => item.id === 'filito')?.traceQuantity || 0;
    const aguaVal = basicMaterials.find(item => item.id === 'agua')?.traceQuantity || 0;

    let otherBasicMaterialsSum = 0;
    basicMaterials.filter(item => !item.isDefault && item.id !== 'cimento' && item.id !== 'areia' && item.id !== 'gesso' && item.id !== 'filito' && item.id !== 'agua').forEach(item => {
      otherBasicMaterialsSum += item.traceQuantity;
    });

    const massaBaseSemCal = cimentoVal + areiaVal + gessoVal + filitoVal + aguaVal + otherBasicMaterialsSum;

    let cal = 0;
    if (calVirgemProp > 0 && calVirgemProp < 100) {
      cal = ((calVirgemProp / 100) * massaBaseSemCal) / (1 - calVirgemProp / 100);
    } else if (calVirgemProp >= 100) {
      cal = massaBaseSemCal;
    }
    setCalVirgemKg(cal);

    const calVirgemDefault = allDefaultMaterials.find(m => m.id === 'calvirgem');
    if (calVirgemDefault && calVirgemDefault.baseQuantity > 0 && cal > 0) {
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
    currentMassaBase += calVirgemKg;

    setMassaBaseTotal(currentMassaBase);

    let currentTotalCost = 0;

    setBasicMaterials(prev => prev.map(item => {
      const propPercent = currentMassaBase !== 0 ? (item.traceQuantity / currentMassaBase * 100).toFixed(2) + '%' : '0.00%';
      const cost = item.baseQuantity > 0 ? (item.traceQuantity / item.baseQuantity) * item.fullPrice : 0;
      currentTotalCost += cost;
      return { ...item, proportion: propPercent, calculatedCost: cost };
    }));
    setCalVirgemProportionDisplay(currentMassaBase !== 0 && calVirgemKg > 0 ? (calVirgemKg / currentMassaBase * 100).toFixed(2) + '%' : '0.00%');
    currentTotalCost += calVirgemCalculatedCost;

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
  }, [formSize, basicMaterials, aggregates, additives, calVirgemKg, calVirgemCalculatedCost]);

  useEffect(() => {
    calculateCalVirgem();
  }, [calculateCalVirgem]);

  useEffect(() => {
    calculateTrace();
  }, [calculateTrace]);

  // Create a Material object for Cal Virgem to pass to openEditMaterialModal
  const calVirgemMaterial: Material = useMemo(() => {
    const defaultCalVirgem = allDefaultMaterials.find(m => m.id === 'calvirgem');
    return {
      id: 'calvirgem',
      name: 'Cal Virgem',
      traceQuantity: calVirgemKg,
      traceUnit: 'kg',
      baseQuantity: defaultCalVirgem?.baseQuantity || 20,
      baseUnit: defaultCalVirgem?.baseUnit || 'kg',
      fullPrice: defaultCalVirgem?.fullPrice || 10.00,
      calculatedCost: calVirgemCalculatedCost,
      type: 'materiaisBasicos',
      isDefault: true,
      proportion: calVirgemProportionDisplay,
      description: defaultCalVirgem?.description || 'Utilizada para melhorar a plasticidade e reduzir a retração.',
      functionDescriptions: defaultCalVirgem?.functionDescriptions || ['Plasticidade'],
    };
  }, [calVirgemKg, calVirgemCalculatedCost, calVirgemProportionDisplay]);

  return {
    projectName, setProjectName,
    projectDate, setProjectDate,
    formSize, setFormSize,
    basicMaterials, setBasicMaterials,
    calVirgemProp, setCalVirgemProp,
    calVirgemKg,
    calVirgemProportionDisplay,
    calVirgemCalculatedCost,
    aggregates, setAggregates,
    additives, setAdditives,
    deletedCustomMaterials, setDeletedCustomMaterials,
    hiddenDefaultMaterialIds, setHiddenDefaultMaterialIds,
    savedTraces, setSavedTraces,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
    availableFunctions, setAvailableFunctions,
    activeMaterialIds,
    displayableDefaultMaterials,
    calVirgemMaterial,
    calculateTrace, // Expose for PDF generation
  };
};