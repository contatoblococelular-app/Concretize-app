import { useCallback } from "react";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { Material, SavedTrace, CustomMaterial } from "@/types/materials";
import { functionIconSVGMap } from "@/utils/functionIconSVGs"; // Importando os SVGs
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client"; // Importar supabase

export const useTraceManagement = (calculatorState: ReturnType<typeof useCalculatorState>) => {
  const {
    userId,
    projectName, setProjectName,
    projectDate, setProjectDate,
    formSize, setFormSize,
    observations, setObservations, // NEW: Destructure observations
    basicMaterials, setBasicMaterials,
    aggregates, setAggregates,
    additives, setAdditives,
    setAllUserCustomMaterials, // To reset custom materials
    savedTraces, setSavedTraces,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
    calculateTrace, // Need to call this before PDF generation
    saveCustomMaterialToSupabase, // Importar função de salvar material do useCalculatorState
    deleteCustomMaterialFromSupabase, // Importar função de deletar material do useCalculatorState
    saveTraceToSupabase, // Importar função de salvar traço do useCalculatorState
    deleteTraceFromSupabase, // Importar função de deletar traço do useCalculatorState
    fetchUserData, // Importar para recarregar dados
  } = calculatorState;

  // Reset Function
  const resetForm = useCallback(() => {
    console.log("[useTraceManagement] 🔄 Resetting form...");
    setProjectName("");
    setProjectDate(new Date().toISOString().split("T")[0]);
    setFormSize(21);
    setObservations(""); // NEW: Reset observations
    setBasicMaterials([]);
    setAggregates([]);
    setAdditives([]);
    toast.info("Formulário resetado.");
    console.log("[useTraceManagement] ✅ Form reset complete.");
  }, [setProjectName, setProjectDate, setFormSize, setObservations, setBasicMaterials, setAggregates, setAdditives]);

  const saveTrace = useCallback(async () => {
    if (!userId) {
      toast.error("Você precisa estar logado para salvar um traço.");
      return;
    }
    if (!projectName.trim()) {
      toast.error("Por favor, insira um nome para o projeto antes de salvar.");
      return;
    }

    const existingTrace = savedTraces.find(trace => trace.project_name.toLowerCase() === projectName.trim().toLowerCase());

    if (existingTrace) {
      if (!window.confirm(`Já existe um traço com o nome "${projectName}". Deseja sobrescrevê-lo?`)) {
        return; // User cancelled
      }
    }

    const traceData = {
      id: existingTrace?.id, // Pass ID for upsert if it exists
      user_id: userId,
      project_name: projectName.trim(),
      project_date: projectDate,
      form_size: formSize,
      basic_materials: basicMaterials,
      aggregates: aggregates,
      additives: additives,
      observations: observations.trim(), // NEW: Include observations
    };

    const savedTrace = await saveTraceToSupabase(traceData);

    if (savedTrace) {
      if (existingTrace) {
        // Replace existing trace in local state
        setSavedTraces(prev => prev.map(t => t.id === savedTrace.id ? savedTrace : t));
      } else {
        // Add new trace to local state
        setSavedTraces(prev => [...prev, savedTrace]);
      }
      resetForm();
    }
  }, [userId, projectName, projectDate, formSize, observations, basicMaterials, aggregates, additives, savedTraces, setSavedTraces, resetForm, saveTraceToSupabase]);

  const loadTrace = useCallback((trace: SavedTrace) => {
    setProjectName(trace.project_name);
    setProjectDate(trace.project_date);
    setFormSize(trace.form_size);
    setObservations(trace.observations || ""); // NEW: Load observations
    setBasicMaterials(trace.basic_materials.map(m => ({ ...m, calculatedCost: 0 })));
    setAggregates(trace.aggregates.map(m => ({ ...m, calculatedCost: 0 })));
    setAdditives(trace.additives.map(m => ({ ...m, calculatedCost: 0 })));
    toast.success(`Traço "${trace.project_name}" carregado com sucesso!`);
  }, [setProjectName, setProjectDate, setFormSize, setObservations, setBasicMaterials, setAggregates, setAdditives]);

  const deleteSavedTrace = useCallback(async (idToDelete: string) => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir traços.");
      return;
    }
    // Delete from Supabase
    await deleteTraceFromSupabase(idToDelete);
    // Update local state after successful Supabase delete
    setSavedTraces(prev => prev.filter(trace => trace.id !== idToDelete));
  }, [userId, setSavedTraces, deleteTraceFromSupabase]);

  const clearAllSavedTraces = useCallback(async () => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir todos os traços.");
      return;
    }
    if (window.confirm("Tem certeza que deseja excluir TODOS os traços salvos? Esta ação é irreversível.")) {
      // Delete all traces for the user from Supabase
      const { error } = await supabase
        .from('traces')
        .delete()
        .eq('user_id', userId);

      if (error) {
        console.error("Erro ao excluir todos os traços:", error.message);
        toast.error("Erro ao excluir todos os traços.");
      } else {
        setSavedTraces([]);
        toast.success("Todos os traços salvos foram excluídos.");
      }
    }
  }, [userId, setSavedTraces]);

  const setTraceAsDefault = useCallback(async (trace: SavedTrace) => {
    if (!userId) {
      toast.error("Você precisa estar logado para definir padrões.");
      return;
    }
    if (!window.confirm(`Deseja usar as quantidades do traço "${trace.project_name}" como os novos padrões para estes materiais?`)) {
      return;
    }

    const loadingToast = toast.loading("Atualizando seus padrões...");

    const allMaterialsFromTrace = [
      ...trace.basic_materials,
      ...trace.aggregates,
      ...trace.additives,
    ];

    const materialsToUpsert = allMaterialsFromTrace.map(material => ({
      ...material,
      user_id: userId,
      isDefault: false, // It's now a user-defined default
      is_deleted: false,
      updated_at: new Date().toISOString(),
    }));

    const { error } = await supabase.from('custom_materials').upsert(materialsToUpsert, { onConflict: 'id, user_id' });

    toast.dismiss(loadingToast);

    if (error) {
      console.error("Erro ao definir traço como padrão:", error.message);
      toast.error("Falha ao atualizar os padrões.");
    } else {
      toast.success("Suas quantidades padrão foram atualizadas com sucesso!");
      await fetchUserData(); // Recarrega todos os dados para refletir as mudanças
    }
  }, [userId, fetchUserData]);

  const saveCurrentTraceAsDefault = useCallback(async () => {
    if (!userId) {
      toast.error("Você precisa estar logado para salvar um traço padrão.");
      return;
    }
    const allCurrentMaterials = [...basicMaterials, ...aggregates, ...additives];
    if (allCurrentMaterials.length === 0) {
      toast.info("Adicione pelo menos um material ao cálculo para salvar como padrão.");
      return;
    }
    if (!window.confirm("Deseja salvar as quantidades atuais como seus novos padrões para os materiais listados?")) {
      return;
    }

    const loadingToast = toast.loading("Salvando seu traço padrão...");

    const materialsToUpsert = allCurrentMaterials.map(material => ({
      ...material,
      user_id: userId,
      isDefault: false,
      is_deleted: false,
      updated_at: new Date().toISOString(),
    }));

    const { error } = await supabase.from('custom_materials').upsert(materialsToUpsert, { onConflict: 'id, user_id' });

    toast.dismiss(loadingToast);

    if (error) {
      console.error("Erro ao salvar traço padrão:", error.message);
      toast.error("Falha ao salvar o traço padrão.");
    } else {
      toast.success("Seu traço padrão foi salvo com sucesso!");
      await fetchUserData();
    }
  }, [userId, basicMaterials, aggregates, additives, fetchUserData]);

  // PDF Generation
  const generatePDF = useCallback((chartImageDataUrl?: string) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Por favor, permita pop-ups para gerar o PDF.');
      return;
    }
    calculateTrace(basicMaterials, aggregates, additives, formSize);

    const getMaterialsHTML = (materials: Material[]) => {
      return materials.map(item => {
        const functionDisplayHtml = (item.functionDescriptions || [])
          .map(func => {
            const iconData = functionIconSVGMap[func];
            if (!iconData) return '';
            const coloredSvg = iconData.svg.replace('stroke="currentColor"', `stroke="${iconData.color}"`);
            return `<span title="${func}" style="display: inline-block; vertical-align: middle; margin-right: 2px;">${coloredSvg}</span>`;
          }).join('');
        return `<tr><td class="icon-cell">${functionDisplayHtml}</td><td>${item.name}</td><td>${item.traceQuantity.toFixed(2)}</td><td>${item.traceUnit}</td><td>${item.proportion}</td><td>R$ ${item.calculatedCost.toFixed(2).replace(".", ",")}</td></tr>`;
      }).join('');
    };

    const getLegendHTML = () => {
      const allMaterials = [...basicMaterials, ...aggregates, ...additives];
      const usedFunctions = [...new Set(allMaterials.flatMap(m => m.functionDescriptions || []))];
      usedFunctions.sort();

      return usedFunctions.map(func => {
        const iconData = functionIconSVGMap[func];
        if (!iconData) return '';
        const coloredSvg = iconData.svg.replace('stroke="currentColor"', `stroke="${iconData.color}"`);
        return `<div class="legend-item">${coloredSvg}<span>${func}</span></div>`;
      }).join('');
    };

    const chartHtml = chartImageDataUrl ? `<div class="radar-chart-box"><h2>Perfil Funcional do Traço</h2><img src="${chartImageDataUrl}" alt="Gráfico de Perfil Funcional" class="chart-image" /></div>` : '<div class="radar-chart-box"><h2>Perfil Funcional do Traço</h2><p>Gráfico não disponível ou sem dados.</p></div>'; // Updated message for no chart

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Relatório de Traço - ${projectName}</title>
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
        <style>
          @media print {
            @page { size: A4; margin: 10mm; } /* Reduced margin */
          }
          body { font-family: 'Poppins', Arial, sans-serif; margin: 0; color: #333; font-size: 8pt; line-height: 1.2; } /* Reduced font size and line height */
          .header { text-align: center; border-bottom: 2px solid #6A67F3; padding-bottom: 5px; margin-bottom: 10px; } /* Reduced padding/margin */
          .header h1 { color: #6A67F3; margin: 0; font-size: 15pt; font-weight: 700; } /* Reduced font size */
          .header p { margin: 2px 0 0; font-size: 7.5pt; color: #555; } /* Reduced font size */

          .rpg-sheet-container {
            width: 190mm; /* A4 width (210mm) - 2*10mm margin */
            margin: 0 auto; /* Center the container */
            border: 1px solid #ccc;
            border-radius: 8px;
            padding: 10px; /* Reduced padding */
            background-color: #fdfdfd;
            box-shadow: 0 2px 5px rgba(0,0,0,0.05);
            margin-bottom: 12px; /* Reduced margin */
          }

          .project-chart-row {
            display: flex;
            flex-wrap: nowrap; /* Ensure they stay side-by-side */
            gap: 8px; /* Reduced gap */
            margin-bottom: 12px; /* Reduced margin */
            page-break-inside: avoid; /* Keep this row together */
          }
          .project-info-box {
            width: calc(40% - 4px); /* Adjusted width to 40% */
            flex-shrink: 0; /* Prevent shrinking */
            border: 1px solid #eee;
            border-radius: 6px;
            padding: 7px; /* Reduced padding */
            background-color: #fff;
            page-break-inside: avoid;
          }
          .radar-chart-box {
            width: calc(60% - 4px); /* Adjusted width to 60% */
            flex-shrink: 0; /* Prevent shrinking */
            height: 80mm; /* Fixed height for the chart container */
            display: flex;
            flex-direction: column; /* Stack title and image */
            align-items: center;
            justify-content: center; /* Changed from flex-start to center */
            border: 1px solid #eee;
            border-radius: 6px;
            padding: 7px; /* Reduced padding */
            background-color: #fff;
            page-break-inside: avoid;
          }
          .project-info-box h2, .radar-chart-box h2 {
            font-size: 9.5pt; /* Reduced font size */
            color: #6A67F3;
            border-bottom: 1px solid #eee;
            padding-bottom: 3px; /* Reduced padding */
            margin-top: 0;
            margin-bottom: 5px; /* Reduced margin */
            font-weight: 600;
            text-align: center; /* Added text-align center for the title */
          }
          .project-info-box table {
            width: 100%;
            border-collapse: collapse;
          }
          .project-info-box th, .project-info-box td {
            border: none;
            padding: 1px 0; /* Reduced padding */
            font-size: 8pt; /* Reduced font size */
          }
          .project-info-box th {
            text-align: left;
            font-weight: 600;
            color: #555;
            width: 90px; /* Fixed width for labels */
          }
          .project-info-box td {
            text-align: right;
            color: #333;
          }
          .project-info-box .observations-row {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            margin-top: 5px;
          }
          .project-info-box .observations-label {
            font-weight: 600;
            color: #555;
            margin-bottom: 2px;
            font-size: 8pt;
          }
          .project-info-box .observations-text {
            text-align: left;
            color: #333;
            font-size: 8pt;
            width: 100%;
            white-space: pre-wrap; /* Preserve whitespace and wrap text */
          }


          .chart-image {
            max-width: 100%;
            height: auto; /* Let height adjust based on aspect ratio */
            flex-grow: 1; /* Allow image to take available space */
            display: block;
            margin-top: 0; /* Remove top margin, already handled by h2 margin-bottom */
            border: 1px solid #ddd;
            border-radius: 5px;
            object-fit: contain; /* Ensure image scales without cropping */
          }

          .section { margin-bottom: 12px; page-break-inside: avoid; } /* Reduced margin */
          .section h2 { font-size: 10.5pt; color: #6A67F3; border-bottom: 1px solid #ddd; padding-bottom: 2px; margin-bottom: 7px; font-weight: 600; } /* Reduced font size and padding/margin */
          .section h3 { font-size: 9pt; margin-top: 10px; margin-bottom: 5px; color: #444; font-weight: 600; } /* Reduced font size and margin */
          table { width: 100%; border-collapse: collapse; font-size: 7.5pt; margin-bottom: 7px; } /* Reduced font size and margin */
          th, td { border: 1px solid #eee; padding: 3px; text-align: left; } /* Reduced padding */
          th { background-color: #f8f8f8; font-weight: 600; color: #444; }
          td.icon-cell { width: 25px; text-align: center; } /* Adjusted width */
          td { color: #333; }

          .summary-table { width: 100%; margin: 10px 0; border: 1px solid #ddd; border-radius: 6px; background-color: #fff; page-break-inside: avoid; } /* Reduced margin */
          .summary-table td { border: none; padding: 5px 8px; font-size: 8.5pt; } /* Reduced padding and font size */
          .summary-table tr:first-child td { border-bottom: 1px solid #eee; }
          .summary-table strong { color: #555; }
          .total { font-weight: 700; font-size: 1em; color: #6A67F3; } /* Slightly reduced font size */

          .legend-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(90px, 1fr)); /* Adjusted minmax */
            gap: 5px 8px; /* Reduced gap */
            margin-top: 7px; /* Reduced margin */
          }
          .legend-item { display: flex; align-items: center; font-size: 7.5pt; color: #555; } /* Reduced font size */
          .legend-item svg { margin-right: 3px; flex-shrink: 0; } /* Reduced margin */

          footer { text-align: center; font-size: 7pt; color: #777; margin-top: 15px; } /* Reduced font size and margin */
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Relatório de Traço de Concreto</h1>
          <p>Concretize - Soluções Construtivas</p>
        </div>

        <div class="rpg-sheet-container">
          <div class="project-chart-row">
            <div class="project-info-box">
              <h2>Informações do Projeto</h2>
              <table>
                <tr><th>Nome do Projeto</th><td>${projectName || 'Não especificado'}</td></tr>
                <tr><th>Data</th><td>${new Date(projectDate + 'T00:00:00').toLocaleDateString('pt-BR')}</td></tr>
                <tr><th>Tamanho da Forma</th><td>${formSize} L</td></tr>
                <tr><th>Massa Base Total</th><td>${massaBaseTotal.toFixed(2)} kg</td></tr>
              </table>
              ${observations.trim() ? `
                <div class="observations-row">
                  <span class="observations-label">Observações:</span>
                  <span class="observations-text">${observations.trim()}</span>
                </div>
              ` : ''}
            </div>
            ${chartHtml}
          </div>

          <div class="section">
            <h2>Resultados do Cálculo</h2>
            ${basicMaterials.length > 0 ? `<h3>Materiais Básicos</h3><table><thead><tr><th class="icon-cell">Funções</th><th>Nome</th><th>Quant.</th><th>Unid.</th><th>Proporção</th><th>Custo</th></tr></thead><tbody>${getMaterialsHTML(basicMaterials)}</tbody></table>` : ''}
            ${aggregates.length > 0 ? `<h3>Agregados</h3><table><thead><tr><th class="icon-cell">Funções</th><th>Nome</th><th>Quant.</th><th>Unid.</th><th>Proporção</th><th>Custo</th></tr></thead><tbody>${getMaterialsHTML(aggregates)}</tbody></table>` : ''}
            ${additives.length > 0 ? `<h3>Aditivos</h3><table><thead><tr><th class="icon-cell">Funções</th><th>Nome</th><th>Quant.</th><th>Unid.</th><th>Proporção</th><th>Custo</th></tr></thead><tbody>${getMaterialsHTML(additives)}</tbody></table>` : ''}
            <table class="summary-table">
              <tr><td><strong>Proporção do Traço (Cimento:Areia:Gesso:Filito):</strong></td><td>1 : ${resumoPropAreia} : ${resumoPropGesso} : ${resumoPropFilito}</td></tr>
              <tr><td><strong>Custo Total do Traço:</strong></td><td class="total">R$ ${totalTraceCost.toFixed(2).replace(".", ",")}</td></tr>
            </table>
          </div>

          <div class="section">
            <h2>Legenda de Funções</h2>
            <div class="legend-grid">${getLegendHTML()}</div>
          </div>
        </div> <!-- End rpg-sheet-container -->
        
        <footer>
          <p>www.concretizebloco.com.br</p>
          <p>© 2025 Archverso.3d - Soluções - 35 9 91362207</p>
        </footer>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); }, 500); // Timeout to ensure content loads
  }, [calculateTrace, projectName, projectDate, formSize, observations, basicMaterials, aggregates, additives, massaBaseTotal, resumoPropAreia, resumoPropGesso, resumoPropFilito, totalTraceCost]);

  return {
    resetForm,
    saveTrace,
    loadTrace,
    deleteSavedTrace,
    clearAllSavedTraces,
    generatePDF,
    setTraceAsDefault,
    saveCurrentTraceAsDefault, // Exportar a nova função
  };
};
</dyad-command>
<dyad-write path="src/components/calculator/MaterialWall.tsx" description="Ajustando a lógica de carregamento de materiais para priorizar personalizados.">
import React from "react";
import { Material, CustomMaterial } from "@/types/materials";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusSquare, Pencil, Circle, XCircle, SquarePlus, Trash2 } from "lucide-react"; // Import Trash2
import { cn } from "@/lib/utils";
import { functionIconMap } from "@/utils/functionIcons";
import { allDefaultMaterials } from "@/data/defaultMaterials";

interface MaterialWallProps {
  allUserCustomMaterials: CustomMaterial[];
  activeMaterialIds: Set<string>;
  onAddMaterial: (material: Material) => void;
  onDeleteCustomMaterial: (materialId: string, type: Material['type']) => void; // Renomeado para clareza
  onOpenEditMaterialModal: (material: Material) => void;
    onAddCustomMaterial: (type: Material['type']) => void;
}

const MaterialWall: React.FC<MaterialWallProps> = ({
  allUserCustomMaterials,
  activeMaterialIds,
  onAddMaterial,
  onDeleteCustomMaterial,
  onOpenEditMaterialModal,
  onAddCustomMaterial,
}) => {
  const availableMaterials = React.useMemo(() => {
    const materialsMap = new Map<string, Material>();

    // Add default materials first
    allDefaultMaterials.forEach(material => materialsMap.set(material.id, material));

    // Override with active custom materials (not soft-deleted)
    allUserCustomMaterials
      .filter(m => !m.is_deleted)
      .forEach(customMaterial => {
        materialsMap.set(customMaterial.id, { ...customMaterial, isDefault: false });
      });

    return Array.from(materialsMap.values());
  }, [allUserCustomMaterials]);

  const renderFunctionIcons = (functionDescriptions?: string[]) => {
    if (!functionDescriptions || functionDescriptions.length === 0) return <span className="w-4 h-4 inline-block"></span>;
    return (
      <div className="flex flex-wrap gap-1 justify-center">
        {functionDescriptions.map((func, index) => {
          const functionData = functionIconMap[func];
          const IconComponent = functionData ? functionData.icon : Circle;
          const iconColorClass = functionData ? functionData.colorClass : 'text-gray-500';
          return (
            <span key={index} className="flex items-center justify-center" title={func}>
              <IconComponent size={16} className={cn(iconColorClass)} />
            </span>
          );
        })}
      </div>
    );
  };

  const handleMaterialClick = (material: Material) => {
    // This function now only handles adding/removing from the *active* list
    // It uses the `onAddMaterial` prop which is mapped to a different function in CalculatorPage
    onAddMaterial(material);
  };

  return (
    <Card className="bg-card rounded-lg shadow-md p-4 border border-border">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-lg font-semibold text-primary">Todos os Materiais Disponíveis</CardTitle>
        <Button variant="outline" className="px-3 py-1 text-sm" onClick={() => onAddCustomMaterial('materiaisBasicos')}>
          <SquarePlus className="h-3 w-3 mr-1" /> Adicionar Novo Material
        </Button>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-4">
        {availableMaterials.length === 0 ? (
          <p className="text-muted-foreground col-span-full text-sm">Nenhum material disponível.</p>
        ) : (
          availableMaterials.map((material) => {
            const isAddedToCalculator = activeMaterialIds.has(material.id);
            return (
              <div key={material.id} className="relative group">
                <Button
                  variant={isAddedToCalculator ? "default" : "outline"}
                  className={cn(
                    "w-full h-auto py-2 px-3 flex items-center justify-between text-left text-sm font-medium",
                    "transition-all duration-200 ease-in-out",
                    isAddedToCalculator ? "bg-primary text-primary-foreground hover:bg-primary-dark" : "hover:bg-primary/10 hover:border-primary/50",
                  )}
                  onClick={() => handleMaterialClick(material)}
                >
                  <div className="flex items-center gap-2">
                    {renderFunctionIcons(material.functionDescriptions)}
                    <span className="truncate">{material.name}</span>
                  </div>
                  {isAddedToCalculator ? <XCircle className="h-4 w-4" /> : <PlusSquare className="h-4 w-4" />}
                </Button>
                <div className="absolute -top-2 -right-2 h-6 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 rounded-full bg-accent text-foreground hover:bg-accent/80"
                    onClick={() => onOpenEditMaterialModal(material)}
                    title={`Editar ${material.name}`}
                  >
                    <Pencil className="h-3 w-3" />
                  </Button>
                  {!material.isDefault && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 rounded-full bg-destructive/80 text-white hover:bg-destructive"
                      onClick={() => onDeleteCustomMaterial(material.id, material.type)}
                      title={`Excluir ${material.name} da biblioteca`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
};

export default MaterialWall;