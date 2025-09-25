import { supabase } from "./client";
import { Material, SavedTrace } from "@/types/materials";

// --- Funções para Traces ---

export const fetchUserTraces = async (userId: string): Promise<SavedTrace[]> => {
  const { data, error } = await supabase
    .from("traces")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erro ao buscar traços do usuário:", error.message);
    throw error;
  }
  return data as SavedTrace[];
};

export const saveUserTrace = async (userId: string, trace: Omit<SavedTrace, 'id' | 'created_at'>): Promise<SavedTrace> => {
  const { data, error } = await supabase
    .from("traces")
    .insert({ ...trace, user_id: userId })
    .select()
    .single();

  if (error) {
    console.error("Erro ao salvar traço do usuário:", error.message);
    throw error;
  }
  return data as SavedTrace;
};

export const deleteUserTrace = async (traceId: string): Promise<void> => {
  const { error } = await supabase
    .from("traces")
    .delete()
    .eq("id", traceId);

  if (error) {
    console.error("Erro ao deletar traço do usuário:", error.message);
    throw error;
  }
};

export const clearAllUserTraces = async (userId: string): Promise<void> => {
  const { error } = await supabase
    .from("traces")
    .delete()
    .eq("user_id", userId);

  if (error) {
    console.error("Erro ao limpar todos os traços do usuário:", error.message);
    throw error;
  }
};

// --- Funções para Custom Materials ---

export const fetchUserCustomMaterials = async (userId: string): Promise<Material[]> => {
  const { data, error } = await supabase
    .from("custom_materials")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erro ao buscar materiais personalizados do usuário:", error.message);
    throw error;
  }
  return data as Material[];
};

export const insertUserCustomMaterial = async (userId: string, material: Omit<Material, 'id' | 'calculatedCost' | 'proportion' | 'isDefault' | 'created_at'>): Promise<Material> => {
  const { data, error } = await supabase
    .from("custom_materials")
    .insert({ ...material, user_id: userId, is_deleted: false })
    .select()
    .single();

  if (error) {
    console.error("Erro ao inserir material personalizado:", error.message);
    throw error;
  }
  return { ...data, calculatedCost: 0, proportion: '0.00%', isDefault: false } as Material;
};

export const updateUserCustomMaterial = async (materialId: string, updates: Partial<Omit<Material, 'id' | 'calculatedCost' | 'proportion' | 'isDefault' | 'created_at'>> & { is_deleted?: boolean }): Promise<Material> => {
  const { data, error } = await supabase
    .from("custom_materials")
    .update(updates)
    .eq("id", materialId)
    .select()
    .single();

  if (error) {
    console.error("Erro ao atualizar material personalizado:", error.message);
    throw error;
  }
  return { ...data, calculatedCost: 0, proportion: '0.00%', isDefault: false } as Material;
};

export const permanentlyDeleteUserCustomMaterial = async (materialId: string): Promise<void> => {
  const { error } = await supabase
    .from("custom_materials")
    .delete()
    .eq("id", materialId);

  if (error) {
    console.error("Erro ao excluir material personalizado permanentemente:", error.message);
    throw error;
  }
};