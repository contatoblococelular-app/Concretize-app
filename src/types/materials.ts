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

export interface CustomMaterial extends Material {
  user_id: string; // Adicionado para vincular ao usuário no Supabase
  created_at: string;
  updated_at: string;
}

// Interface para os dados que são enviados/recebidos do Supabase (sem campos calculados)
export interface MaterialPayload {
  id?: string; // Opcional para novas inserções (Supabase gera), obrigatório para updates
  user_id: string;
  name: string;
  description?: string;
  functionDescriptions: string[]; // Alterado para ser obrigatório
  purchaseLinks: string[]; // Alterado para ser obrigatório
  traceQuantity: number;
  traceUnit: string;
  baseQuantity: number;
  baseUnit: string;
  fullPrice: number;
  type: 'materiaisBasicos' | 'agregados' | 'aditivos';
  isDefault: boolean;
  is_deleted: boolean;
  created_at?: string; // Opcional, Supabase lida com o default
  updated_at?: string; // Opcional, Supabase lida com o default
}

export interface SavedTrace {
  id: string;
  user_id: string; // Adicionado para vincular ao usuário no Supabase
  project_name: string;
  project_date: string;
  form_size: number;
  basic_materials: Material[];
  aggregates: Material[];
  additives: Material[];
  created_at: string;
  observations?: string; // NEW: Added for project observations
}

export interface CustomFunction {
  name: string;
  iconName: string; // Name of a LucideIcon, e.g., 'Circle'
  colorClass: string; // Tailwind color class, e.g., 'text-gray-500'
}