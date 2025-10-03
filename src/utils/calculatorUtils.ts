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