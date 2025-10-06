import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { functionIconMap } from "@/utils/functionIcons";
import { toSnakeCaseKeys, isUUID } from "@/lib/utils";
import { Material, SavedTrace, CustomMaterial, MaterialPayload } from "@/types/materials";
import Papa from 'papaparse'; // Importar PapaParse
import { parseCsvMaterial } from "@/utils/csvParser"; // Importar o utilitário de parsing

interface UseCalculatorDataProps {
  isLoadingTrace: boolean;
  setIsLoadingTrace: React.Dispatch<React.SetStateAction<boolean>>;
}

export const useCalculatorData = ({ isLoadingTrace, setIsLoadingTrace }: UseCalculatorDataProps) => {
  console.log("[useCalculatorData] Hook initialized.");
  const { user } = useAuth();
  const userId = user?.id;

  const [allUserCustomMaterials, setAllUserCustomMaterials] = useState<CustomMaterial[]>([]);
  const [savedTraces, setSavedTraces] = useState<SavedTrace[]>([]);
  const [availableFunctions, setAvailableFunctions] = useState<string[]>(Object.keys(functionIconMap));
  const [dataLoading, setDataLoading] = useState<boolean>(true);

  const batchUpsertCustomMaterialsToSupabase = useCallback(async (materials: MaterialPayload[]) => {
    if (!userId || materials.length === 0) return;

    const materialsToUpsert = materials.map(material => {
      if (material === null || material === undefined) {
        console.warn("[batchUpsertCustomMaterialsToSupabase] Skipping null/undefined material in batch upsert.");
        return null;
      }

      const materialWithUserId: MaterialPayload = {
        ...material, // Usar o materialPayload diretamente, já deve ter user_id
        user_id: userId, // Garantir que o user_id seja o do usuário logado
        created_at: material.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      let transformedMaterial: Record<string, any> = {};
      try {
        transformedMaterial = toSnakeCaseKeys(materialWithUserId);
      } catch (e: any) {
        console.error("[batchUpsertCustomMaterialsToSupabase] Error during toSnakeCaseKeys transformation:", e.message || e, "for material:", materialWithUserId);
        toast.error("Erro interno ao processar material para importação.");
        return null;
      }
      
      if (transformedMaterial === null || typeof transformedMaterial !== 'object' || Array.isArray(transformedMaterial)) {
        console.error("[batchUpsertCustomMaterialsToSupabase] CRITICAL ERROR: toSnakeCaseKeys returned non-object or null:", transformedMaterial, "for material:", materialWithUserId);
        return null;
      }

      if (!material.id || !isUUID(material.id)) { 
        delete transformedMaterial.id;
      } else {
        transformedMaterial.id = material.id;
      }

      return transformedMaterial;
    }).filter(m => m !== null);

    if (materialsToUpsert.length === 0) {
      console.warn("[batchUpsertCustomMaterialsToSupabase] No valid materials to upsert after cleaning and transformation.");
      return;
    }

    console.log("[batchUpsertCustomMaterialsToSupabase] Materials before upsert (final filtered list):", JSON.stringify(materialsToUpsert, null, 2));
    const { data, error } = await supabase.from('custom_materials').upsert(materialsToUpsert, { onConflict: 'id' }).select();
    if (error) {
      toast.error("Erro ao salvar materiais personalizados em lote.");
      console.error("[batchUpsertCustomMaterialsToSupabase] Supabase batch upsert custom materials error:", error.message, error.details, error.hint, "Payload:", materialsToUpsert);
      throw new Error(error.message);
    } else {
      console.log("[batchUpsertCustomMaterialsToSupabase] Materials batch saved successfully (Supabase response):", data);
    }
  }, [userId]);

  // NEW FUNCTION: Import default materials for a new user
  const importDefaultMaterialsForUser = useCallback(async (currentUserId: string) => {
    console.log("[useCalculatorData] Importing default materials for user:", currentUserId);
    const materialsToImport: MaterialPayload[] = allDefaultMaterials.map(material => ({
      id: material.id, // Preserve original ID for default materials
      user_id: currentUserId,
      name: material.name,
      description: material.description,
      functionDescriptions: material.functionDescriptions,
      traceQuantity: material.traceQuantity,
      traceUnit: material.traceUnit,
      baseQuantity: material.baseQuantity,
      baseUnit: material.baseUnit,
      fullPrice: material.fullPrice,
      type: material.type,
      isDefault: true, // Mark as system default
      is_deleted: false,
      purchaseLinks: material.purchaseLinks,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));

    try {
      await batchUpsertCustomMaterialsToSupabase(materialsToImport);
      console.log("[useCalculatorData] Default materials imported successfully for user:", currentUserId);
    } catch (error: any) {
      console.error("[useCalculatorData] Error importing default materials:", error.message);
      toast.error("Erro ao importar materiais padrão.");
      throw error;
    }
  }, [batchUpsertCustomMaterialsToSupabase]);


  const fetchUserData = useCallback(async () => {
    setDataLoading(true);
    let userCustomMaterials: CustomMaterial[] = [];
    let userSavedTraces: SavedTrace[] = [];

    if (userId) {
      try {
        const { data: customMaterialsData, error: customMaterialsError } = await supabase
          .from('custom_materials')
          .select('*')
          .eq('user_id', userId);
        if (customMaterialsError) throw customMaterialsError;
        
        // Check if custom materials are empty for this user and import defaults if so
        if (!customMaterialsData || customMaterialsData.length === 0) {
          console.log("[useCalculatorData] No custom materials found for user. Importing defaults...");
          await importDefaultMaterialsForUser(userId);
          // Re-fetch after import
          const { data: refetchedCustomMaterialsData, error: refetchError } = await supabase
            .from('custom_materials')
            .select('*')
            .eq('user_id', userId);
          if (refetchError) throw refetchError;
          userCustomMaterials = (refetchedCustomMaterialsData || []).map(m => ({
            id: m.id,
            user_id: m.user_id,
            name: m.name || '',
            description: m.description || '',
            functionDescriptions: m.function_descriptions || [],
            purchaseLinks: m.purchase_links || [],
            traceQuantity: m.trace_quantity ?? 0,
            traceUnit: m.trace_unit || 'kg',
            baseQuantity: m.base_quantity ?? 0,
            baseUnit: m.base_unit || 'kg',
            fullPrice: m.full_price ?? 0,
            calculatedCost: 0,
            type: m.type || 'materiaisBasicos',
            isDefault: m.is_default ?? false, // This will be true for imported defaults
            is_deleted: m.is_deleted ?? false,
            created_at: m.created_at || new Date().toISOString(),
            updated_at: m.updated_at || new Date().toISOString(),
          })) as CustomMaterial[];
        } else {
          userCustomMaterials = (customMaterialsData || []).map(m => ({
            id: m.id,
            user_id: m.user_id,
            name: m.name || '',
            description: m.description || '',
            functionDescriptions: m.function_descriptions || [],
            purchaseLinks: m.purchase_links || [],
            traceQuantity: m.trace_quantity ?? 0,
            traceUnit: m.trace_unit || 'kg',
            baseQuantity: m.base_quantity ?? 0,
            baseUnit: m.base_unit || 'kg',
            fullPrice: m.full_price ?? 0,
            calculatedCost: 0,
            type: m.type || 'materiaisBasicos',
            isDefault: m.is_default ?? false, // This will be true for imported defaults
            is_deleted: m.is_deleted ?? false,
            created_at: m.created_at || new Date().toISOString(),
            updated_at: m.updated_at || new Date().toISOString(),
          })) as CustomMaterial[];
        }
        
        console.log("[useCalculatorData] Fetched custom materials from Supabase:", userCustomMaterials);
        setAllUserCustomMaterials(userCustomMaterials);
        console.log("[useCalculatorData] allUserCustomMaterials state after fetch:", userCustomMaterials);

        const { data: tracesData, error: tracesError } = await supabase
          .from('traces')
          .select('*')
          .eq('user_id', userId);
        if (tracesError) throw tracesError;
        
        userSavedTraces = (tracesData || []).map(trace => ({
          id: trace.id,
          user_id: trace.user_id,
          project_name: trace.project_name || '',
          project_date: trace.project_date || new Date().toISOString().split("T")[0],
          form_size: trace.form_size ?? 0,
          observations: trace.observations || '',
          created_at: trace.created_at || new Date().toISOString(),
          basic_materials: (trace.basic_materials || []).map((m: any) => ({
            id: m.id,
            user_id: m.user_id || userId, // Garantir user_id para materiais dentro do traço
            name: m.name || '',
            description: m.description || '',
            functionDescriptions: m.function_descriptions || [],
            purchaseLinks: m.purchase_links || [],
            traceQuantity: m.trace_quantity ?? 0,
            traceUnit: m.trace_unit || 'kg',
            baseQuantity: m.base_quantity ?? 0,
            baseUnit: m.base_unit || 'kg',
            fullPrice: m.full_price ?? 0,
            calculatedCost: 0,
            type: m.type || 'materiaisBasicos',
            isDefault: m.is_default ?? false,
            is_deleted: m.is_deleted ?? false,
            created_at: m.created_at || new Date().toISOString(),
            updated_at: m.updated_at || new Date().toISOString(),
          })),
          aggregates: (trace.aggregates || []).map((m: any) => ({
            id: m.id,
            user_id: m.user_id || userId, // Garantir user_id para materiais dentro do traço
            name: m.name || '',
            description: m.description || '',
            functionDescriptions: m.function_descriptions || [],
            purchaseLinks: m.purchase_links || [],
            traceQuantity: m.trace_quantity ?? 0,
            traceUnit: m.trace_unit || 'kg',
            baseQuantity: m.base_quantity ?? 0,
            baseUnit: m.base_unit || 'kg',
            fullPrice: m.full_price ?? 0,
            calculatedCost: 0,
            type: m.type || 'materiaisBasicos',
            isDefault: m.is_default ?? false,
            is_deleted: m.is_deleted ?? false,
            created_at: m.created_at || new Date().toISOString(),
            updated_at: m.updated_at || new Date().toISOString(),
          })),
          additives: (trace.additives || []).map((m: any) => ({
            id: m.id,
            user_id: m.user_id || userId, // Garantir user_id para materiais dentro do traço
            name: m.name || '',
            description: m.description || '',
            functionDescriptions: m.function_descriptions || [],
            purchaseLinks: m.purchase_links || [],
            traceQuantity: m.trace_quantity ?? 0,
            traceUnit: m.trace_unit || 'kg',
            baseQuantity: m.base_quantity ?? 0,
            baseUnit: m.base_unit || 'kg',
            fullPrice: m.full_price ?? 0,
            calculatedCost: 0,
            type: m.type || 'materiaisBasicos',
            isDefault: m.is_default ?? false,
            is_deleted: m.is_deleted ?? false,
            created_at: m.created_at || new Date().toISOString(),
            updated_at: m.updated_at || new Date().toISOString(),
          })),
        })) as SavedTrace[];

        toast.success("Dados da calculadora carregados com sucesso!");
      } catch (error: any) {
        console.error("[useCalculatorData] Erro ao carregar dados do usuário:", error.message);
        toast.error("Erro ao carregar dados da calculadora.");
      }
    } else {
      setAllUserCustomMaterials([]);
      console.log("[useCalculatorData] User not logged in, allUserCustomMaterials reset.");
    }

    setSavedTraces(userSavedTraces);
    setAvailableFunctions(Object.keys(functionIconMap));
    setDataLoading(false);
  }, [userId, importDefaultMaterialsForUser]);

  useEffect(() => {
    if (user !== undefined) {
      console.log("[useCalculatorData] User state changed, calling fetchUserData. User:", user ? user.id : 'null');
      fetchUserData();
    }
  }, [user, fetchUserData]);

  const resetMaterialLibrary = useCallback(async () => {
    if (!userId) {
      toast.error("Você precisa estar logado para resetar a biblioteca.");
      return;
    }
    const { error } = await supabase.from('custom_materials').delete().eq('user_id', userId);
    if (error) {
      toast.error("Erro ao resetar a biblioteca de materiais.");
      console.error("[useCalculatorData] Reset error:", error.message);
    } else {
      toast.success("Biblioteca de materiais resetada para os padrões.");
      await fetchUserData();
    }
  }, [userId, fetchUserData]);

  const saveCustomMaterialToSupabase = useCallback(async (material: MaterialPayload) => {
    if (!userId) {
      console.warn("[saveCustomMaterialToSupabase] No userId, cannot save material.");
      throw new Error("User not authenticated.");
    }
    
    const isUpdating = material.id && isUUID(material.id);

    const cleanedMaterial: MaterialPayload = {
      ...material, // Usar o materialPayload diretamente, já deve ter user_id
      user_id: userId, // Garantir que o user_id seja o do usuário logado
      created_at: material.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    let snakeCaseMaterial = toSnakeCaseKeys(cleanedMaterial);

    if (isUpdating) {
      snakeCaseMaterial.id = material.id;
      query = supabase.from('custom_materials').upsert(snakeCaseMaterial, { onConflict: 'id' });
      console.log("[saveCustomMaterialToSupabase] Preparing to UPDATE material with ID:", material.id);
    } else {
      delete snakeCaseMaterial.id;
      query = supabase.from('custom_materials').insert(snakeCaseMaterial);
      console.log("[saveCustomMaterialToSupabase] Preparing to INSERT new material (ID will be generated).");
    }

    console.log("[saveCustomMaterialToSupabase] Final payload before Supabase call:", JSON.stringify(snakeCaseMaterial, null, 2));

    const { data, error } = await query.select();

    if (error) {
      toast.error("Erro ao salvar material personalizado.");
      console.error("[saveCustomMaterialToSupabase] Supabase save custom material error:", error.message, error.details, error.hint, "Payload sent:", JSON.stringify(snakeCaseMaterial, null, 2));
      throw new Error(error.message);
    } else if (data && data.length > 0) {
      console.log("[saveCustomMaterialToSupabase] Material saved successfully (Supabase response data):", data);
    } else {
      console.warn("[saveCustomMaterialToSupabase] No data returned or no rows affected by save operation. This might indicate an issue with the ID or data. Payload:", JSON.stringify(snakeCaseMaterial, null, 2));
      toast.error("Falha ao salvar material: Nenhuma alteração aplicada ou ID inválido.");
      throw new Error("No rows affected by save operation or invalid ID.");
    }
  }, [userId]);

  const batchUpsertCustomMaterialsToSupabase = useCallback(async (materials: MaterialPayload[]) => {
    if (!userId || materials.length === 0) return;

    const materialsToUpsert = materials.map(material => {
      if (material === null || material === undefined) {
        console.warn("[batchUpsertCustomMaterialsToSupabase] Skipping null/undefined material in batch upsert.");
        return null;
      }

      const materialWithUserId: MaterialPayload = {
        ...material, // Usar o materialPayload diretamente, já deve ter user_id
        user_id: userId, // Garantir que o user_id seja o do usuário logado
        created_at: material.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      let transformedMaterial: Record<string, any> = {};
      try {
        transformedMaterial = toSnakeCaseKeys(materialWithUserId);
      } catch (e: any) {
        console.error("[batchUpsertCustomMaterialsToSupabase] Error during toSnakeCaseKeys transformation:", e.message || e, "for material:", materialWithUserId);
        toast.error("Erro interno ao processar material para importação.");
        return null;
      }
      
      if (transformedMaterial === null || typeof transformedMaterial !== 'object' || Array.isArray(transformedMaterial)) {
        console.error("[batchUpsertCustomMaterialsToSupabase] CRITICAL ERROR: toSnakeCaseKeys returned non-object or null:", transformedMaterial, "for material:", materialWithUserId);
        return null;
      }

      if (!material.id || !isUUID(material.id)) { 
        delete transformedMaterial.id;
      } else {
        transformedMaterial.id = material.id;
      }

      return transformedMaterial;
    }).filter(m => m !== null);

    if (materialsToUpsert.length === 0) {
      console.warn("[batchUpsertCustomMaterialsToSupabase] No valid materials to upsert after cleaning and transformation.");
      return;
    }

    console.log("[batchUpsertCustomMaterialsToSupabase] Materials before upsert (final filtered list):", JSON.stringify(materialsToUpsert, null, 2));
    const { data, error } = await supabase.from('custom_materials').upsert(materialsToUpsert, { onConflict: 'id' }).select();
    if (error) {
      toast.error("Erro ao salvar materiais personalizados em lote.");
      console.error("[batchUpsertCustomMaterialsToSupabase] Supabase batch upsert custom materials error:", error.message, error.details, error.hint, "Payload:", materialsToUpsert);
      throw new Error(error.message);
    } else {
      console.log("[batchUpsertCustomMaterialsToSupabase] Materials batch saved successfully (Supabase response):", data);
    }
  }, [userId]);

  console.log("[useCalculatorData] Defining deleteCustomMaterialFromSupabase...");
  const deleteCustomMaterialFromSupabase = useCallback(async (materialId: string) => {
    if (!userId) {
      console.warn("[deleteCustomMaterialFromSupabase] No userId, cannot delete material.");
      throw new Error("User not authenticated.");
    }
    console.log("[deleteCustomMaterialFromSupabase] Deleting custom material from Supabase:", materialId);
    const { error } = await supabase.from('custom_materials').delete().eq('id', materialId).eq('user_id', userId);
    if (error) {
      toast.error("Erro ao deletar material personalizado.");
      console.error("[deleteCustomMaterialFromSupabase] Supabase delete custom material error:", error.message);
      throw new Error(error.message);
    } else {
      console.log("[deleteCustomMaterialFromSupabase] Custom material deleted successfully:", materialId);
    }
  }, [userId]);

  console.log("[useCalculatorData] Defining saveTraceToSupabase...");
  const saveTraceToSupabase = useCallback(async (trace: Omit<SavedTrace, 'created_at'> & { id?: string }) => {
    console.log("[saveTraceToSupabase] Attempting to save trace to Supabase:", trace);
    if (!userId) {
      console.warn("[saveTraceToSupabase] No userId, cannot save trace.");
      throw new Error("User not authenticated.");
    }

    const isUpdating = trace.id && isUUID(trace.id);

    const tracePayload = {
      ...trace,
      user_id: userId,
      created_at: trace.created_at || new Date().toISOString(),
      observations: trace.observations || '',
    };

    let snakeCaseTrace = toSnakeCaseKeys(tracePayload);

    if (!isUpdating) {
      delete snakeCaseTrace.id;
      console.log("[saveTraceToSupabase] ID removed for new trace insert. Supabase will generate.");
    } else {
      snakeCaseTrace.id = trace.id;
      console.log("[saveTraceToSupabase] ID preserved for trace update:", snakeCaseTrace.id);
    }

    console.log("[saveTraceToSupabase] Final trace payload before Supabase call:", JSON.stringify(snakeCaseTrace, null, 2));

    const { data, error } = await supabase
      .from('traces')
      .upsert(snakeCaseTrace, { onConflict: 'id' })
      .select();

    if (error) {
      toast.error("Erro ao salvar traço.");
      console.error("[saveTraceToSupabase] Supabase save trace error:", error.message, error.details, error.hint, "Payload sent:", JSON.stringify(snakeCaseTrace, null, 2));
      throw new Error(error.message);
    } else if (data && data.length > 0) {
      console.log("[saveTraceToSupabase] Trace saved successfully (Supabase response):", data);
      return data[0] as SavedTrace;
    } else {
      console.warn("[saveTraceToSupabase] No data returned or no rows affected by save trace operation. Payload:", JSON.stringify(snakeCaseTrace, null, 2));
      toast.error("Falha ao salvar traço: Nenhuma alteração aplicada ou ID inválido.");
      throw new Error("No rows affected by save trace operation or invalid ID.");
    }
  }, [userId]);

  const deleteTraceFromSupabase = useCallback(async (traceId: string) => {
    if (!userId) {
      console.warn("[deleteTraceFromSupabase] No userId, cannot delete trace.");
      throw new Error("User not authenticated.");
    }
    console.log("[deleteTraceFromSupabase] Deleting trace from Supabase:", traceId);
    const { error } = await supabase.from('traces').delete().eq('id', traceId).eq('user_id', userId);
    if (error) {
      toast.error("Erro ao deletar traço salvo.");
      console.error("[deleteTraceFromSupabase] Supabase delete trace error:", error.message);
      throw new Error(error.message);
    } else {
      console.log("[deleteTraceFromSupabase] Trace deleted successfully:", traceId);
    }
  }, [userId]);

  const importMaterialsFromCsv = useCallback(async (csvString: string) => {
    if (!userId) {
      toast.error("Você precisa estar logado para importar materiais.");
      return;
    }

    const loadingToast = toast.loading("Importando materiais do CSV...");

    try {
      const { data, errors } = Papa.parse(csvString, {
        header: true,
        skipEmptyLines: true,
        encoding: 'utf8', // Ensure correct encoding
      });

      if (errors.length > 0) {
        console.error("[importMaterialsFromCsv] CSV parsing errors:", errors);
        toast.error("Erro ao parsear o CSV. Verifique o formato.");
        return;
      }

      const materialsToImport: MaterialPayload[] = [];
      for (const row of data) {
        const material = parseCsvMaterial(row, userId);
        if (material) {
          materialsToImport.push(material);
        }
      }

      if (materialsToImport.length === 0) {
        toast.dismiss(loadingToast);
        toast.info("Nenhum material válido encontrado no CSV para importar.");
        return;
      }

      await batchUpsertCustomMaterialsToSupabase(materialsToImport);
      await fetchUserData(); // Refresh data after import
      toast.dismiss(loadingToast);
      toast.success(`${materialsToImport.length} materiais importados com sucesso!`);

    } catch (error: any) {
      toast.dismiss(loadingToast);
      console.error("[importMaterialsFromCsv] Erro ao importar materiais do CSV:", error.message);
      toast.error("Erro ao importar materiais do CSV.");
    }
  }, [userId, batchUpsertCustomMaterialsToSupabase, fetchUserData]);

  const exportMaterialsToCsv = useCallback(() => {
    if (!userId) {
      toast.error("Você precisa estar logado para exportar materiais.");
      return;
    }

    if (allUserCustomMaterials.length === 0) {
      toast.info("Não há materiais personalizados para exportar.");
      return;
    }

    const dataToExport = allUserCustomMaterials
      .filter(m => !m.is_deleted) // Exportar apenas materiais ativos
      .map(material => ({
        'Nome do Material': material.name,
        'Descrição': material.description || '',
        'Quantidade Traço': material.traceQuantity,
        'Unidade Traço': material.traceUnit,
        'Quantidade Base': material.baseQuantity,
        'Unidade Base': material.baseUnit,
        'Preço Total': material.fullPrice.toFixed(2).replace('.', ','), // Formatar para moeda brasileira
        'Funções': (material.functionDescriptions || []).join(', '),
        'Link de Compra 1': (material.purchaseLinks && material.purchaseLinks.length > 0) ? material.purchaseLinks[0] : '',
        'Link de Compra 2': (material.purchaseLinks && material.purchaseLinks.length > 1) ? material.purchaseLinks[1] : '',
        'Tipo': material.type === 'materiaisBasicos' ? 'Materiais Básicos' : material.type === 'agregados' ? 'Agregados' : 'Aditivos',
        'É Padrão': material.isDefault ? 'Sim' : 'Não',
        'Está Deletado': material.is_deleted ? 'Sim' : 'Não',
      }));

    const csv = Papa.unparse(dataToExport, {
      quotes: true,
      delimiter: ';', // Usar ponto e vírgula como delimitador para compatibilidade com Excel em PT-BR
      header: true,
      encoding: 'utf8',
    });

    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csv], { type: 'text/csv;charset=utf-8;' }); // Adicionar BOM para UTF-8
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'meus_materiais_personalizados.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("Materiais exportados com sucesso para CSV!");
  }, [userId, allUserCustomMaterials]);

  return {
    userId,
    allUserCustomMaterials,
    setAllUserCustomMaterials,
    savedTraces,
    setSavedTraces,
    availableFunctions,
    setAvailableFunctions,
    dataLoading,
    fetchUserData,
    resetMaterialLibrary,
    saveCustomMaterialToSupabase,
    batchUpsertCustomMaterialsToSupabase,
    deleteCustomMaterialFromSupabase,
    saveTraceToSupabase,
    deleteTraceFromSupabase,
    importMaterialsFromCsv,
    exportMaterialsToCsv, // Expor a nova função
  };
};