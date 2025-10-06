// Helper function to convert units to a base value (g for mass, ml for volume)
export const convertToBaseUnitValue = (quantity: number, unit: string): number => {
  if (typeof unit !== 'string') {
    console.warn(`Invalid unit type received: ${unit}. Returning original quantity.`);
    return quantity;
  }
  const lowerUnit = unit.toLowerCase();
  if (lowerUnit === 'kg') return quantity * 1000;
  if (lowerUnit === 'g') return quantity;
  if (lowerUnit === 'l') return quantity * 1000;
  if (lowerUnit === 'ml') return quantity;
  return quantity; // Return as is if unit is unknown
};

// Helper to convert any unit to KG, assuming 1kg/L for liquids
export const convertToKg = (quantity: number, unit: string): number => {
  if (typeof unit !== 'string') {
    console.warn(`Invalid unit type received: ${unit}. Returning original quantity.`);
    return quantity;
  }
  const lowerUnit = unit.toLowerCase();
  if (lowerUnit === 'kg') return quantity;
  if (lowerUnit === 'g') return quantity / 1000;
  if (lowerUnit === 'l') return quantity; // Assuming density of 1 kg/L
  if (lowerUnit === 'ml') return quantity / 1000; // Assuming density of 1 kg/L
  return quantity; // Fallback for unknown units
};

// NEW: Exporting the main calculation function
export const calculateMaterialProportionsAndCosts = (
  basicMaterials: any[],
  aggregates: any[],
  additives: any[],
  formSize: number
) => {
  let totalTraceCost = 0;
  let massaBaseTotal = 0;

  const updatedBasicMaterials = basicMaterials.map(item => {
    const costPerBaseUnit = item.fullPrice / item.baseQuantity;
    const calculatedCost = costPerBaseUnit * item.traceQuantity;
    totalTraceCost += calculatedCost;
    massaBaseTotal += convertToKg(item.traceQuantity, item.traceUnit);
    return { ...item, calculatedCost };
  });

  const updatedAggregates = aggregates.map(item => {
    const costPerBaseUnit = item.fullPrice / item.baseQuantity;
    const calculatedCost = costPerBaseUnit * item.traceQuantity;
    totalTraceCost += calculatedCost;
    massaBaseTotal += convertToKg(item.traceQuantity, item.traceUnit);
    return { ...item, calculatedCost };
  });

  const updatedAdditives = additives.map(item => {
    const costPerBaseUnit = item.fullPrice / item.baseQuantity;
    const calculatedCost = costPerBaseUnit * item.traceQuantity;
    totalTraceCost += calculatedCost;
    massaBaseTotal += convertToKg(item.traceQuantity, item.traceUnit);
    return { ...item, calculatedCost };
  });

  // Calculate proportions based on Cimento CPII (ID: cimento-cpii)
  const cimentoCpii = updatedBasicMaterials.find(m => m.id === 'cimento-cpii');
  const areiaFina = updatedBasicMaterials.find(m => m.id === 'areia-fina');
  const gesso = updatedBasicMaterials.find(m => m.id === 'gesso');
  const filito = updatedBasicMaterials.find(m => m.id === 'filito');

  const cimentoCpiiKg = cimentoCpii ? convertToKg(cimentoCpii.traceQuantity, cimentoCpii.traceUnit) : 0;
  const areiaFinaKg = areiaFina ? convertToKg(areiaFina.traceQuantity, areiaFina.traceUnit) : 0;
  const gessoKg = gesso ? convertToKg(gesso.traceQuantity, gesso.traceUnit) : 0;
  const filitoKg = filito ? convertToKg(filito.traceQuantity, filito.traceUnit) : 0;

  let resumoPropAreia = '0.00';
  let resumoPropGesso = '0.00';
  let resumoPropFilito = '0.00';

  if (cimentoCpiiKg > 0) {
    resumoPropAreia = (areiaFinaKg / cimentoCpiiKg).toFixed(2);
    resumoPropGesso = (gessoKg / cimentoCpiiKg).toFixed(2);
    resumoPropFilito = (filitoKg / cimentoCpiiKg).toFixed(2);
  }

  // Update proportions for display
  const updateProportions = (materials: any[], cimentoKg: number) => {
    return materials.map(item => {
      if (item.id === 'areia-fina') {
        return { ...item, proportion: `${(convertToKg(item.traceQuantity, item.traceUnit) / cimentoKg).toFixed(2)}` };
      }
      if (item.id === 'gesso') {
        return { ...item, proportion: `${(convertToKg(item.traceQuantity, item.traceUnit) / cimentoKg).toFixed(2)}` };
      }
      if (item.id === 'filito') {
        return { ...item, proportion: `${(convertToKg(item.traceQuantity, item.traceUnit) / cimentoKg).toFixed(2)}` };
      }
      // For other materials, calculate proportion based on total mass if applicable
      if (cimentoKg > 0) {
        const proportionOfTotalMass = (convertToKg(item.traceQuantity, item.traceUnit) / massaBaseTotal) * 100;
        return { ...item, proportion: `${proportionOfTotalMass.toFixed(2)}%` };
      }
      return { ...item, proportion: '0.00%' };
    });
  };

  const finalBasicMaterials = cimentoCpiiKg > 0 ? updateProportions(updatedBasicMaterials, cimentoCpiiKg) : updatedBasicMaterials.map(m => ({ ...m, proportion: '0.00%' }));
  const finalAggregates = cimentoCpiiKg > 0 ? updateProportions(updatedAggregates, cimentoCpiiKg) : updatedAggregates.map(m => ({ ...m, proportion: '0.00%' }));
  const finalAdditives = cimentoCpiiKg > 0 ? updateProportions(updatedAdditives, cimentoCpiiKg) : updatedAdditives.map(m => ({ ...m, proportion: '0.00%' }));


  return {
    basicMaterials: finalBasicMaterials,
    aggregates: finalAggregates,
    additives: finalAdditives,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
  };
};