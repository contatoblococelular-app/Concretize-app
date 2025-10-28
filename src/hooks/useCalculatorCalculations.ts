import { useCallback, useMemo } from "react";
import { Material } from "@/types/materials";
import { calculateMaterialProportionsAndCosts } from "@/utils/calculatorUtils";

interface CalculatorCalculationsProps {
  basicMaterials: Material[];
  aggregates: Material[];
  additives: Material[];
  formSize: number;
}

export const useCalculatorCalculations = ({ basicMaterials, aggregates, additives, formSize }: CalculatorCalculationsProps) => {

  // Esta função realiza o cálculo real com base nos argumentos fornecidos.
  const calculateTrace = useCallback(
    (
      currentBasicMaterials: Material[],
      currentAggregates: Material[],
      currentAdditives: Material[],
      currentFormSize: number
    ) => {
      return calculateMaterialProportionsAndCosts(
        currentBasicMaterials,
        currentAggregates,
        currentAdditives,
        currentFormSize
      );
    },
    [] // Este array de dependências está vazio porque a função usa apenas seus argumentos e uma utilidade pura.
  );

  // Usa useMemo para chamar calculateTrace com o estado atual do hook
  // para fornecer os valores calculados mais recentes ao contexto.
  const {
    basicMaterials: updatedBasicMaterials,
    aggregates: updatedAggregates,
    additives: updatedAdditives,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
  } = useMemo(() => {
    return calculateTrace(basicMaterials, aggregates, additives, formSize);
  }, [calculateTrace, basicMaterials, aggregates, additives, formSize]);


  return {
    updatedBasicMaterials,
    updatedAggregates,
    updatedAdditives,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
    calculateTrace, // Expõe a função de cálculo
  };
};