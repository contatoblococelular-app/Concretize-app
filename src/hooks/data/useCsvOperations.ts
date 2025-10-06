import { useCallback } from "react";
import { toast } from "sonner";
import { MaterialPayload, CustomMaterial } from "@/types/materials";
import { allDefaultMaterials } from "@/data/defaultMaterials";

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

    const lines = csvString.trim().split('\n');
    if (lines.length < 2) {
      toast.error("O arquivo CSV está vazio ou não tem cabeçalho.");
      return;
    }

    const headers = lines[0].split(',').map(h => h.trim());
    const requiredHeaders = [
      "Nome do Material", "Descrição", "Quantidade Traço", "Unidade Traço",
      "Quantidade Base", "Unidade Base", "Preço Total", "Funções", "Tipo"
    ];

    const missingHeaders = requiredHeaders.filter(rh => !headers.includes(rh));
    if (missingHeaders.length > 0) {
      toast.error(`Cabeçalhos CSV faltando: ${missingHeaders.join(', ')}`);
      return;
    }

    const materialsToImport: MaterialPayload[] = [];
    const existingMaterialNames = new Set(allUserCustomMaterials.map(m => m.name.toLowerCase()));
    const defaultMaterialNames = new Set(allDefaultMaterials.map(m => m.name.toLowerCase()));

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      if (values.length < headers.length) {
        console.warn(`Linha ${i + 1} ignorada devido a formato inválido: ${lines[i]}`);
        continue;
      }

      const materialData: { [key: string]: string } = {};
      headers.forEach((header, index) => {
        materialData[header] = values[index] ? values[index].trim().replace(/^"|"$/g, '') : '';
      });

      const name = materialData["Nome do Material"];
      if (!name) {
        console.warn(`Linha ${i + 1} ignorada: Nome do Material está vazio.`);
        continue;
      }

      const normalizedName = name.toLowerCase();
      if (existingMaterialNames.has(normalizedName) || defaultMaterialNames.has(normalizedName)) {
        toast.info(`Material "${name}" já existe e será ignorado.`);
        continue;
      }

      const typeMap: { [key: string]: 'materiaisBasicos' | 'agregados' | 'aditivos' } = {
        "materiais básicos": "materiaisBasicos",
        "agregados": "agregados",
        "aditivos": "aditivos",
        "materiaisbasicos": "materiaisBasicos", // Handle variations
      };
      const materialType = typeMap[materialData["Tipo"].toLowerCase()] || 'materiaisBasicos';

      const purchaseLinks = [];
      if (materialData["Link de Compra 1"]) purchaseLinks.push(materialData["Link de Compra 1"]);
      if (materialData["Link de Compra 2"]) purchaseLinks.push(materialData["Link de Compra 2"]);
      // Add more links if needed

      materialsToImport.push({
        name: name,
        description: materialData["Descrição"],
        traceQuantity: parseFloat(materialData["Quantidade Traço"].replace(',', '.')) || 0,
        traceUnit: materialData["Unidade Traço"],
        baseQuantity: parseFloat(materialData["Quantidade Base"].replace(',', '.')) || 0,
        baseUnit: materialData["Unidade Base"],
        fullPrice: parseFloat(materialData["Preço Total"].replace(',', '.')) || 0,
        type: materialType,
        functionDescriptions: materialData["Funções"].split(',').map(f => f.trim()).filter(f => f),
        purchaseLinks: purchaseLinks,
        isDefault: materialData["É Padrão"].toLowerCase() === 'sim',
        is_deleted: materialData["Está Deletado"].toLowerCase() === 'sim',
        user_id: userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }

    if (materialsToImport.length === 0) {
      toast.info("Nenhum material válido encontrado para importar no CSV.");
      return;
    }

    const loadingToast = toast.loading(`Importando ${materialsToImport.length} materiais...`);
    try {
      await batchUpsertCustomMaterialsToSupabase(materialsToImport);
      await fetchCustomMaterials(); // Refresh the material list
      toast.dismiss(loadingToast);
      toast.success(`${materialsToImport.length} materiais importados com sucesso!`);
    } catch (error: any) {
      toast.dismiss(loadingToast);
      console.error("Erro ao importar materiais do CSV:", error.message);
      toast.error("Erro ao importar materiais do CSV.");
    }
  }, [userId, allUserCustomMaterials, batchUpsertCustomMaterialsToSupabase, fetchCustomMaterials]);

  const exportMaterialsToCsv = useCallback(() => {
    const headers = [
      "Nome do Material", "Descrição", "Quantidade Traço", "Unidade Traço",
      "Quantidade Base", "Unidade Base", "Preço Total", "Funções",
      "Link de Compra 1", "Link de Compra 2", "Tipo", "É Padrão", "Está Deletado"
    ];

    const csvRows = allUserCustomMaterials.map(material => {
      const functions = (material.functionDescriptions || []).join(', ');
      const links = material.purchaseLinks || [];
      const link1 = links[0] || '';
      const link2 = links[1] || ''; // Only supports up to 2 links for now

      return [
        `"${material.name}"`,
        `"${material.description || ''}"`,
        material.traceQuantity.toFixed(2).replace('.', ','),
        material.traceUnit,
        material.baseQuantity.toFixed(2).replace('.', ','),
        material.baseUnit,
        material.fullPrice.toFixed(2).replace('.', ','),
        `"${functions}"`,
        `"${link1}"`,
        `"${link2}"`,
        material.type,
        material.isDefault ? 'Sim' : 'Não',
        material.is_deleted ? 'Sim' : 'Não',
      ].join(',');
    });

    const csvContent = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'meus_materiais_personalizados.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Materiais exportados para CSV!");
    } else {
      toast.error("Seu navegador não suporta download de arquivos.");
    }
  }, [allUserCustomMaterials]);

  return {
    importMaterialsFromCsv,
    exportMaterialsToCsv,
  };
};