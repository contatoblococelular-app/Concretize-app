import { useCallback, useMemo } from "react";
import { Material } from "@/types/materials";
import { convertToBaseUnitValue, convertToKg } from "@/utils/calculatorUtils";

interface CalculatorCalculationProps {
  basicMaterials: Material[];
  aggregates: Material[];
  additives: Material[];
  formSize: number;
}

export const useCalculatorCalculations = ({
  basicMaterials,
  aggregates,
  additives,
  formSize,
}: CalculatorCalculationProps) => {

  const calculateTracePure = useCallback((
    currentBasicMaterials: Material[],
    currentAggregates: Material[],
    currentAdditives: Material[],
    currentFormSize: number
  ) => {
    const formSizeVal = currentFormSize;

    const cimentoItem = currentBasicMaterials.find(item => item.id === 'cimento-cpii');
    const cimentoValInKg = cimentoItem ? convertToKg(cimentoItem.traceQuantity, cimentoItem.traceUnit) : 0;

    const currentMassaBase = currentBasicMaterials.reduce((sum, item) => {
      return sum + convertToKg(item.traceQuantity, item.traceUnit);
    }, 0);

    let currentTotalCost = 0;

    const calculateProperties = (materials: Material[], isAdditiveOrAggregate: boolean) => {
      return materials.map(item => {
        let propText = '0.00%';
        const itemMassInKg = convertToKg(item.traceQuantity, item.traceUnit);

        if (isAdditiveOrAggregate) {
          if (item.traceUnit === 'L') {
            propText = formSizeVal !== 0 ? `${(item.traceQuantity / formSizeVal * 100).toFixed(2)}%` : '0.00%';
          } else if (item.traceUnit === 'g') {
            propText = cimentoValInKg !== 0 ? `${(item.traceQuantity / cimentoValInKg).toFixed(2)} g/kg` : '0.00 g/kg';
          } else if (item.traceUnit === 'ml') {
            propText = cimentoValInKg !== 0 ? `${(item.traceQuantity / cimentoValInKg).toFixed(2)} ml/kg` : '0.00 ml/kg';
          } else { // 'kg'
            propText = currentMassaBase !== 0 ? `${(itemMassInKg / currentMassaBase * 100).toFixed(2)}%` : '0.00%';
          }
        } else { // Basic materials
          propText = currentMassaBase !== 0 ? `${(itemMassInKg / currentMassaBase * 100).toFixed(2)}%` : '0.00%';
        }
        
        const traceValueInBaseUnits = convertToBaseUnitValue(item.traceQuantity, item.traceUnit);
        const baseValueInBaseUnits = convertToBaseUnitValue(item.baseQuantity, item.baseUnit);
        
        const cost = baseValueInBaseUnits > 0 ? (traceValueInBaseUnits / baseValueInBaseUnits) * item.fullPrice : 0;
        currentTotalCost += cost;
        return { ...item, proportion: propText, calculatedCost: cost };
      });
    };

    const updatedBasicMaterials = calculateProperties(currentBasicMaterials, false);
    const updatedAggregates = calculateProperties(currentAggregates, true);
    const updatedAdditives = calculateProperties(currentAdditives, true);

    const getMaterialMassInKg = (materials: Material[], id: string) => {
        const material = materials.find(item => item.id === id);
        return material ? convertToKg(material.traceQuantity, material.traceUnit) : 0;
    };

    const cimentoForRatio = getMaterialMassInKg(updatedBasicMaterials, 'cimento-cpii');
    const areiaForRatio = getMaterialMassInKg(updatedBasicMaterials, 'areia-fina');
    const gessoForRatio = getMaterialMassInKg(updatedBasicMaterials, 'gesso');
    const filitoForRatio = getMaterialMassInKg(updatedBasicMaterials, 'filito');

    return {
      updatedBasicMaterials,
      updatedAggregates,
      updatedAdditives,
      massaBaseTotal: currentMassaBase,
      resumoPropAreia: cimentoForRatio !== 0 ? (areiaForRatio / cimentoForRatio).toFixed(2) : '0.00',
      resumoPropGesso: cimentoForRatio !== 0 ? (gessoForRatio / cimentoForRatio).toFixed(2) : '0.00',
      resumoPropFilito: cimentoForRatio !== 0 ? (filitoForRatio / cimentoForRatio).toFixed(2) : '0.00',
      totalTraceCost: currentTotalCost,
    };
  }, []);

  const calculationResults = useMemo(() => {
    return calculateTracePure(basicMaterials, aggregates, additives, formSize);
  }, [basicMaterials, aggregates, additives, formSize, calculateTracePure]);

  return {
    ...calculationResults,
    calculateTrace: calculateTracePure,
  };
};