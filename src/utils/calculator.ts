import { Material } from "@/types/materials";

export const calculateMaterialProportions = (materials: Material[], formSize: number) => {
  if (materials.length === 0 || formSize <= 0) {
    return { materialsWithProportions: materials.map(m => ({ ...m, proportion: '0.00%', calculatedCost: 0 })), totalCost: 0 };
  }

  const totalTraceQuantity = materials.reduce((sum, m) => sum + m.trace_quantity, 0);

  const materialsWithProportions = materials.map(m => {
    const proportion = totalTraceQuantity > 0 ? (m.trace_quantity / totalTraceQuantity) * 100 : 0;
    const calculatedCost = (m.full_price / m.base_quantity) * m.trace_quantity * formSize; // Simplified calculation
    return {
      ...m,
      proportion: `${proportion.toFixed(2)}%`,
      calculatedCost: calculatedCost,
    };
  });

  const totalCost = materialsWithProportions.reduce((sum, m) => sum + m.calculatedCost, 0);

  return { materialsWithProportions, totalCost };
};

export const calculateTotalCost = (materials: Material[], formSize: number) => {
  const { totalCost } = calculateMaterialProportions(materials, formSize);
  return totalCost;
};