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
  is_deleted?: boolean; // Added for soft delete of custom materials
  purchaseLinks?: string[]; // NEW: Array to store purchase links
}

export interface SavedTrace {
  id: string;
  project_name: string; // Changed from projectName
  project_date: string; // Changed from projectDate
  form_size: number; // Changed from formSize
  basic_materials: Material[]; // Changed from basicMaterials
  calVirgemProp?: number; // Optional, as it's not always present or used
  aggregates: Material[]; // Changed from aggregates
  additives: Material[]; // Changed from additives
  created_at: string; // Added for consistency with useTraceManagement
}

export interface CustomFunction {
  name: string;
  iconName: string; // Name of a LucideIcon, e.g., 'Circle'
  colorClass: string; // Tailwind color class, e.g., 'text-gray-500'
}