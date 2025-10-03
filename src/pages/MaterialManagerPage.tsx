import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, SquarePlus, RefreshCw, FileText, Upload } from "lucide-react";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import FunctionLegend from "@/components/calculator/FunctionLegend";
import MaterialTable from "@/components/MaterialTable";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { Material, CustomMaterial, MaterialPayload } from "@/types/materials"; // Import MaterialPayload
import MaterialModals from "@/components/calculator/MaterialModals";
import { toast } from "sonner";
import { isUUID } from "@/lib/utils";

const MaterialManagerPage: React.FC = () => {
  const calculatorState = useCalculatorState();
  const materialActions = useMaterialActions(calculatorState);
  const materialModals = useMaterialModals(calculatorState, materialActions);

  const { dataLoading, availableFunctions, allUserCustomMaterials, resetMaterialLibrary, userId, batchUpsertCustomMaterialsToSupabase, fetchUserData } = calculatorState;
  const { permanentlyDeleteItem } = materialActions;
  const { openEditMaterialModal, handleAddCustomMaterialToCategory } = materialModals;

  const combinedMaterials: (Material | CustomMaterial)[] = React.useMemo(() => {
    const materialsMap = new Map<string, Material>();

    // 1. Adiciona todos os materiais padrão ao mapa, inicialmente marcados como padrão
    allDefaultMaterials.forEach(material => {
      materialsMap.set(material.id, { ...material, isDefault: true });
    });

    // 2. Processa todos os materiais personalizados do usuário
    allUserCustomMaterials.forEach(customMat => {
      if (customMat.is_deleted) {
        // Se um material personalizado estiver marcado como excluído, remove seu material padrão correspondente (se existir)
        // Isso efetivamente "tombstones" o material padrão para este usuário.
        materialsMap.delete(customMat.id);
      } else {
        // Se um material personalizado estiver ativo, adiciona/sobrescreve-o no mapa.
        // Isso lida tanto com materiais padrão personalizados quanto com materiais personalizados totalmente novos.
        // Marca-o como não padrão, pois agora é gerenciado pelo usuário.
        materialsMap.set(customMat.id, { ...customMat, isDefault: false });
      }
    });

    // Converte os valores do mapa para um array e ordena por nome
    return Array.from(materialsMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [allUserCustomMaterials]);

  const handleResetLibrary = () => {
    if (window.confirm("Tem certeza que deseja resetar sua biblioteca? Todas as suas personalizações (edições, adições e exclusões) serão perdidas e os materiais padrão serão restaurados.")) {
      resetMaterialLibrary();
    }
  };

  const handleExportMaterials = () => {
    if (combinedMaterials.length === 0) {
      toast.info("Não há materiais para exportar.");
      return;
    }

    const headers = [
      "id", "name", "description", "functionDescriptions", "purchaseLinks",
      "traceQuantity", "traceUnit", "baseQuantity", "baseUnit", "fullPrice", "type"
    ];

    const csvRows = combinedMaterials.map(material => {
      const row: (string | number | boolean | undefined)[] = [
        material.id,
        material.name,
        material.description,
        material.functionDescriptions ? material.functionDescriptions.join('|') : '',
        material.purchaseLinks ? material.purchaseLinks.join('|') : '',
        material.traceQuantity,
        material.traceUnit,
        material.baseQuantity,
        material.baseUnit,
        material.fullPrice,
        material.type
      ];
      // Basic CSV escaping for fields that might contain commas
      return row.map(field => {
        if (typeof field === 'string' && field.includes(',')) {
          return `"${field.replace(/"/g, '""')}"`;
        }
        return field;
      }).join(',');
    });

    const csvContent = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'materiais_concretize.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Materiais exportados com sucesso para materiais_concretize.csv!");
  };

  const handleImportMaterials = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!userId) {
      toast.error("Você precisa estar logado para importar materiais.");
      return;
    }
    const file = event.target.files?.[0];
    if (!file) {
      toast.error("Nenhum arquivo selecionado.");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split('\n').filter(line => line.trim() !== '');
        if (lines.length < 2) {
          toast.error("O arquivo CSV está vazio ou não contém dados válidos.");
          return;
        }

        const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, '')).filter(h => h); // Filter out empty headers
        const requiredHeaders = ["name", "traceQuantity", "traceUnit", "baseQuantity", "baseUnit", "fullPrice", "type"];
        const missingHeaders = requiredHeaders.filter(h => !headers.includes(h));

        if (missingHeaders.length > 0) {
          toast.error(`Cabeçalhos CSV ausentes: ${missingHeaders.join(', ')}. Verifique o formato do arquivo.`);
          return;
        }

        const importedMaterials: MaterialPayload[] = []; // Usar MaterialPayload
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(v => v.trim().replace(/^"|"$/g, ''));
          const materialData: Partial<MaterialPayload> = {}; // Usar Partial<MaterialPayload>
          headers.forEach((header, index) => {
            const value = values[index];
            switch (header) {
              case 'id':
                // Se o ID do CSV for um UUID válido, use-o. Caso contrário, defina como undefined para Supabase gerar.
                materialData.id = (value && isUUID(value)) ? value : undefined;
                break;
              case 'name':
              case 'description':
              case 'traceUnit':
              case 'baseUnit':
                materialData[header] = value;
                break;
              case 'type':
                materialData[header] = value as Material['type'];
                break;
              case 'functionDescriptions':
              case 'purchaseLinks':
                // Garante que os arrays sejam de strings válidas, filtrando null, undefined e strings vazias
                materialData[header] = value
                  ? value.split('|')
                      .map(s => s ? String(s).trim() : '') // Converte para string e remove espaços, ou string vazia se nulo/indefinido
                      .filter(s => s !== '') // Filtra strings vazias resultantes
                  : [];
                break;
              case 'traceQuantity':
              case 'baseQuantity':
              case 'fullPrice':
                materialData[header] = parseFloat(value) || 0;
                break;
              case 'isDefault':
              case 'is_deleted':
                materialData[header] = value.toLowerCase() === 'true';
                break;
              case 'created_at':
              case 'updated_at':
                materialData[header] = value || undefined;
                break;
            }
          });

          if (!materialData.name || !materialData.type || materialData.traceQuantity === undefined || materialData.baseQuantity === undefined || materialData.fullPrice === undefined) {
            toast.error(`Linha ${i + 1}: Dados incompletos para o material. Verifique 'name', 'type', 'traceQuantity', 'baseQuantity', 'fullPrice'.`);
            continue;
          }

          const validTypes = ['materiaisBasicos', 'agregados', 'aditivos'];
          if (!validTypes.includes(materialData.type as string)) {
            toast.error(`Linha ${i + 1}: Tipo de material inválido '${materialData.type}'. Deve ser 'materiaisBasicos', 'agregados' ou 'aditivos'.`);
            continue;
          }

          importedMaterials.push({
            id: materialData.id, // Pode ser undefined, Supabase irá gerar
            user_id: userId,
            name: materialData.name,
            description: materialData.description || '',
            functionDescriptions: materialData.functionDescriptions ?? [], // Garantido como array
            purchaseLinks: materialData.purchaseLinks ?? [], // Garantido como array
            traceQuantity: materialData.traceQuantity,
            traceUnit: materialData.traceUnit || 'kg',
            baseQuantity: materialData.baseQuantity,
            baseUnit: materialData.baseUnit || 'kg',
            fullPrice: materialData.fullPrice,
            type: materialData.type as Material['type'],
            isDefault: materialData.isDefault ?? false,
            is_deleted: materialData.is_deleted ?? false,
            created_at: materialData.created_at,
            updated_at: materialData.updated_at,
          } as MaterialPayload);
        }

        if (importedMaterials.length > 0) {
          const loadingToast = toast.loading("Importando materiais...");
          await batchUpsertCustomMaterialsToSupabase(importedMaterials);
          await fetchUserData();
          toast.dismiss(loadingToast);
          toast.success(`${importedMaterials.length} materiais importados com sucesso!`);
        } else {
          toast.info("Nenhum material válido encontrado no arquivo para importação.");
        }

      } catch (error: any) {
        console.error("Erro ao processar arquivo CSV:", error);
        toast.error(`Erro ao importar materiais: ${error.message || 'Formato de arquivo inválido.'}`);
      }
    };
    reader.readAsText(file);
  };


  if (dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        Carregando seus dados...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center bg-background text-foreground p-6">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <header className="mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link to="/calculator">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
            </Button>
          </Link>
          <div className="text-center flex-grow">
            <h1 className="text-3xl font-bold text-primary">Gerenciar Materiais</h1>
            <p className="text-muted-foreground">Crie, edite e organize seus materiais para a calculadora.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="outline" className="px-3 py-1 text-sm" onClick={() => handleAddCustomMaterialToCategory('materiaisBasicos')}>
              <SquarePlus className="h-3 w-3 mr-1" /> Adicionar
            </Button>
            <Button variant="outline" className="px-3 py-1 text-sm" onClick={handleExportMaterials}>
              <FileText className="h-3 w-3 mr-1" /> Exportar CSV
            </Button>
            <input
              type="file"
              accept=".csv"
              onChange={handleImportMaterials}
              className="hidden"
              id="import-csv-file-input"
            />
            <label htmlFor="import-csv-file-input">
              <Button variant="outline" className="px-3 py-1 text-sm" asChild>
                <div>
                  <Upload className="h-3 w-3 mr-1" /> Importar CSV
                </div>
              </Button>
            </label>
            <Button variant="destructive" className="px-3 py-1 text-sm" onClick={handleResetLibrary}>
              <RefreshCw className="h-3 w-3 mr-1" /> Resetar Biblioteca
            </Button>
          </div>
        </header>

        <MaterialTable
          allMaterials={combinedMaterials}
          onEdit={openEditMaterialModal}
          onPermanentlyDelete={(id, type) => permanentlyDeleteItem(id, type)}
        />

        <FunctionLegend availableFunctions={availableFunctions} />

        <footer className="text-center text-muted-foreground text-sm mt-8">
          <p>© 2025 Archverso.3d - Soluções - 35 9 91362207</p>
          <p className="mt-1">Desenvolvido para cálculo de traços de concreto celular</p>
        </footer>
      </div>

      <MaterialModals modalState={materialModals} calculatorState={calculatorState} materialActions={materialActions} />
    </div>
  );
};

export default MaterialManagerPage;