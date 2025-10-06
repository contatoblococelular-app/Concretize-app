export interface Material {
  id: string;
  user_id: string; // Adicionado para garantir que o ID do usuário esteja sempre presente
  name: string;
  description?: string;
  functionDescriptions?: string[];
  traceQuantity: number;
  traceUnit: string;
  baseQuantity: number;
  baseUnit: string;
  fullPrice: number;
  type: 'materiaisBasicos' | 'agregados' | 'aditivos';
  isDefault: boolean;
  is_deleted: boolean;
  purchaseLinks?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface CustomMaterial extends Material {
  // Custom materials might have additional properties or just extend Material
}

export interface SavedTrace {
  id: string;
  user_id: string;
  project_name: string;
  project_date: string;
  form_size: number;
  observations?: string;
  basic_materials: Material[];
  aggregates: Material[];
  additives: Material[];
  created_at: string;
}