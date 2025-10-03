export type MaterialType = "materiaisBasicos" | "agregados" | "aditivos";

export interface Material {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  functionDescriptions: string[];
  traceQuantity: number;
  traceUnit: string;
  baseQuantity: number;
  baseUnit: string;
  fullPrice: number;
  type: MaterialType;
  isDefault: boolean;
  is_deleted: boolean;
  purchaseLinks?: string[];
  created_at: string;
  updated_at: string;
}

export interface MaterialPayload {
  id?: string; // Optional for new materials
  name: string;
  description?: string;
  functionDescriptions: string[];
  traceQuantity: number;
  traceUnit: string;
  baseQuantity: number;
  baseUnit: string;
  fullPrice: number;
  type: MaterialType;
  isDefault: boolean;
  is_deleted: boolean;
  purchaseLinks?: string[];
  created_at?: string; // Optional for new materials
  updated_at?: string;
}