import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { CustomMaterial, SavedTrace, MaterialPayload } from "@/types/materials";

// Importar os novos hooks modulares
import { useMaterialData } from "./data/useMaterialData";
import { useTraceData } from "./data/useTraceData";
import { useFunctionData } from "./data/useFunctionData";
import { useCsvOperations } from "./data/useCsvOperations";

interface UseCalculatorDataProps {
  isLoadingTrace: boolean;
  setIsLoadingTrace: React.Dispatch<React.SetStateAction<boolean>>;
}

export const useCalculatorData = ({ isLoadingTrace, setIsLoadingTrace }: UseCalculatorDataProps) => {
  console.log("[useCalculatorData] Hook initialized.");
  const { user } = useAuth();
  const userId = user?.id;

  // Usar os hooks modulares
  const {
    allUserCustomMaterials,
    setAllUserCustomMaterials,
    fetchCustomMaterials,
    saveCustomMaterialToSupabase,
    batchUpsertCustomMaterialsToSupabase,
    deleteCustomMaterialFromSupabase,
    resetMaterialLibrary,
  } = useMaterialData(userId);

  const {
    savedTraces,
    setSavedTraces,
    fetchSavedTraces,
    saveTraceToSupabase,
    deleteTraceFromSupabase,
  } = useTraceData(userId);

  const {
    availableFunctions,
    setAvailableFunctions,
  } = useFunctionData();

  const {
    importMaterialsFromCsv,
    exportMaterialsToCsv,
  } = useCsvOperations({
    userId,
    allUserCustomMaterials,
    batchUpsertCustomMaterialsToSupabase,
    fetchCustomMaterials,
  });

  const [dataLoading, setDataLoading] = useState<boolean>(true);

  const fetchUserData = useCallback(async () => {
    setDataLoading(true);
    try {
      await fetchCustomMaterials();
      await fetchSavedTraces();
      toast.success("Dados da calculadora carregados com sucesso!");
    } catch (error: any) {
      console.error("[useCalculatorData] Erro ao carregar dados do usuário:", error.message);
      toast.error("Erro ao carregar dados da calculadora.");
    } finally {
      setDataLoading(false);
    }
  }, [fetchCustomMaterials, fetchSavedTraces]);

  useEffect(() => {
    if (user !== undefined) {
      console.log("[useCalculatorData] User state changed, calling fetchUserData. User:", user ? user.id : 'null');
      fetchUserData();
    }
  }, [user, fetchUserData]);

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
    exportMaterialsToCsv,
  };
};