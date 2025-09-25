export interface Material {
  id: string;
  name: string;
  traceQuantity: number; // Quantity used in the current trace
  traceUnit: string;     // Unit for the traceQuantity
  baseQuantity: number;  // Quantity for which the fullPrice is given (e.g., 10 for 10kg)
  baseUnit: string;      // Unit for the baseQuantity (e.g., 'kg')
  fullPrice: number;     // Price for the baseQuantity
  calculatedCost: number; // Calculated cost for the traceQuantity
  type: 'materiaisBasicos' | 'agregados' | 'aditivos';
  isDefault: boolean;    // Indicates if it's a pre-defined material
  proportion: string;    // Calculated proportion for display
  description: string;   // Description of the material
  functionDescriptions?: string[]; // New: Allows multiple function descriptions
}

export interface SavedTrace {
  id: string;
  projectName: string;
  projectDate: string;
  formSize: number;
  basicMaterials: Material[];
  calVirgemProp: number;
  aggregates: Material[];
  additives: Material[];
}

export interface CustomFunction {
  name: string;
  iconName: string; // Name of a LucideIcon, e.g., 'Circle'
  colorClass: string; // Tailwind color class, e.g., 'text-gray-500'
}