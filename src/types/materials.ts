export interface Material {
  id: string;
  name: string;
  value: number;
  unit: string;
  type: 'materiaisBasicos' | 'agregados' | 'aditivos';
  isDefault: boolean; // Indicates if it's a pre-defined material
  proportion: string; // Calculated proportion for display
  description: string; // Added description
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