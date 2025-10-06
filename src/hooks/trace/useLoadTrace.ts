import { useCallback } from "react";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { Material, SavedTrace } from "@/types/materials";
import { toast } from "sonner";

export const useLoadTrace = (calculatorState: ReturnType<typeof useCalculatorState>) => {
  const {
    userId,
    setProjectName,
    setProjectDate,
    setFormSize,
    setObservations,
    setActiveBasicMaterials, // Corrigido para setActiveBasicMaterials
    setActiveAggregates,     // Corrigido para setActiveAggregates
    setActiveAdditives,      // Corrigido para setActiveAdditives
    setIsLoadingTrace,
  } = calculatorState;

  const hydrateMaterial = useCallback((m: any, currentUserId: string | undefined): Material => ({
    id: m.id,
    user_id: m.user_id || currentUserId,
    name: m.name || '',
    description: m.description || '',
    functionDescriptions: m.function_descriptions || m.functionDescriptions || [],
    purchaseLinks: m.purchase_links || m.purchaseLinks || [],
    traceQuantity: m.trace_quantity ?? m.traceQuantity ?? 0,
    traceUnit: m.trace_unit || m.traceUnit || 'kg',
    baseQuantity: m.base_quantity ?? m.baseQuantity ?? 0,
    baseUnit: m.base_unit || m.baseUnit || 'kg',
    fullPrice: m.full_price ?? m.fullPrice ?? 0,
    calculatedCost: 0,
    type: m.type || 'materiaisBasicos',
    isDefault: m.is_default ?? m.isDefault ?? false,
    is_deleted: m.is_deleted ?? m.is_deleted ?? false,
    created_at: m.created_at || new Date().toISOString(),
    updated_at: m.updated_at || new Date().toISOString(),
  }), []);

  const loadTrace = useCallback((trace: SavedTrace) => {
    if (!userId) {
      toast.error("Você precisa estar logado para carregar traços.");
      return;
    }
    console.log("[useLoadTrace] 📥 Loading trace:", trace.project_name, "ID:", trace.id);
    console.log("[useLoadTrace] Trace data received:", JSON.stringify(trace, null, 2));

    setIsLoadingTrace(true);

    setProjectName(trace.project_name);
    setProjectDate(trace.project_date);
    setFormSize(trace.form_size);
    setObservations(trace.observations || "");
    
    const loadedBasicMaterials = (trace.basic_materials || []).map(m => hydrateMaterial(m, userId));
    const loadedAggregates = (trace.aggregates || []).map(m => hydrateMaterial(m, userId));
    const loadedAdditives = (trace.additives || []).map(m => hydrateMaterial(m, userId));

    console.log("[useLoadTrace] Setting basic materials:", loadedBasicMaterials);
    console.log("[useLoadTrace] Setting aggregates:", loadedAggregates);
    console.log("[useLoadTrace] Setting additives:", loadedAdditives);

    setActiveBasicMaterials(loadedBasicMaterials); // Corrigido
    setActiveAggregates(loadedAggregates);         // Corrigido
    setActiveAdditives(loadedAdditives);           // Corrigido

    setTimeout(() => setIsLoadingTrace(false), 50); 

    toast.success(`Traço "${trace.project_name}" carregado com sucesso!`);
  }, [userId, setProjectName, setProjectDate, setFormSize, setObservations, setActiveBasicMaterials, setActiveAggregates, setActiveAdditives, setIsLoadingTrace, hydrateMaterial]);

  return {
    loadTrace,
  };
};