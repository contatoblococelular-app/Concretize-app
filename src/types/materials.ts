export type MaterialType = 'materiaisBasicos' | 'agregados' | 'aditivos';

export interface Material {
  id: string;
  name: string;
  description?: string;
  type: MaterialType;
  trace_quantity: number;
  trace_unit: string;
  base_quantity: number;
  base_unit: string;
  full_price: number;
  is_default: boolean;
  is_deleted: boolean;
  purchase_links?: string[];
  function_descriptions?: Record<string, string>; // Ou um tipo mais específico se conhecido
  calculatedCost: number;
  proportion: string;
}

export interface CustomMaterial extends Material {
  user_id?: string; // Para materiais personalizados de um usuário
}