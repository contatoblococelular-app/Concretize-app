import { useCallback } from "react";
import { toast } from "sonner";
import Papa from 'papaparse';
import { parseCsvMaterial } from "@/utils/csvParser";
import { MaterialPayload, CustomMaterial } from "@/types/materials";

interface UseCsvOperationsProps {
  userId: string | null;
  allUserCustomMaterials: CustomMaterial[];
  batchUpsertCustomMaterialsToSupabase: (materials: MaterialPayload[]) => Promise<void>;
  fetchCustomMaterials: () => Promise<CustomMaterial[]>;
}

export const useCsvOperations = ({
  userId,
  allUserCustomMaterials,
  batchUpsertCustomMaterialsToSupabase,
  fetchCustomMaterials,
}: UseCsvOperationsProps) => {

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
        encoding: 'utf8',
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
      await fetchCustomMaterials(); // Refresh data after import
      toast.dismiss(loadingToast);
      toast.success(`${materialsToImport.length} materiais importados com sucesso!`);

    } catch (error: any) {
      toast.dismiss(loadingToast);
      console.error("[importMaterialsFromCsv] Erro ao importar materiais do CSV:", error.message);
      toast.error("Erro ao importar materiais do CSV.");
    }
  }, [userId, batchUpsertCustomMaterialsToSupabase, fetchCustomMaterials]);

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
      .filter(m => !m.is_deleted)
      .map(material => ({
        'Nome do Material': material.name,
        'Descrição': material.description || '',
        'Quantidade Traço': material.traceQuantity,
        'Unidade Traço': material.traceUnit,
        'Quantidade Base': material.baseQuantity,
        'Unidade Base': material.baseUnit,
        'Preço Total': material.fullPrice.toFixed(2).replace('.', ','),
        'Funções': (material.functionDescriptions || []).join(', '),
        'Link de Compra 1': (material.purchaseLinks && material.purchaseLinks.length > 0) ? material.purchaseLinks[0] : '',
        'Link de Compra 2': (material.purchaseLinks && material.purchaseLinks.length > 1) ? material.purchaseLinks[1] : '',
        'Tipo': material.type === 'materiaisBasicos' ? 'Materiais Básicos' : material.type === 'agregados' ? 'Agregados' : 'Aditivos',
        'É Padrão': material.isDefault ? 'Sim' : 'Não',
        'Está Deletado': material.is_deleted ? 'Sim' : 'Não',
      }));

    const csv = Papa.unparse(dataToExport, {
      quotes: true,
      delimiter: ';',
      header: true,
      encoding: 'utf8',
    });

    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'meus_materiais_personalizados.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("Materiais exportados com sucesso para CSV!");
  }, [userId, allUserCustomMaterials]);

  return {
    importMaterialsFromCsv,
    exportMaterialsToCsv,
  };
};