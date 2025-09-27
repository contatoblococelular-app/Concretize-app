import { useCallback } from "react";
import { useCalculatorState } from "./useCalculatorState";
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
    setBasicMaterials([]);
    setAggregates([]);
    setAdditives([]);
    toast.info("Formulário resetado.");
    console.log("[useTraceManagement] ✅ Form reset complete.");
  }, [setProjectName, setProjectDate, setFormSize, setBasicMaterials, setAggregates, setAdditives]);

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
  }, [userId, projectName, projectDate, formSize, basicMaterials, aggregates, additives, savedTraces, setSavedTraces, resetForm, saveTraceToSupabase]);

  const loadTrace = useCallback((trace: SavedTrace) => {
    setProjectName(trace.project_name);
    setProjectDate(trace.project_date);
    setFormSize(trace.form_size);
    setBasicMaterials(trace.basic_materials.map(m => ({ ...m, calculatedCost: 0 })));
    setAggregates(trace.aggregates.map(m => ({ ...m, calculatedCost: 0 })));
    setAdditives(trace.additives.map(m => ({ ...m, calculatedCost: 0 })));
    toast.success(`Traço "${trace.project_name}" carregado com sucesso!`);
  }, [setProjectName, setProjectDate, setFormSize, setBasicMaterials, setAggregates, setAdditives]);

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

    const chartHtml = chartImageDataUrl ? `<div class="radar-chart-box"><h2>Perfil Funcional do Traço</h2><img src="${chartImageDataUrl}" alt="Gráfico de Perfil Funcional" class="chart-image" /></div>` : '<div class="radar-chart-box"><p>Gráfico não disponível.</p></div>';

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Relatório de Traço - ${projectName}</title>
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
        <style>
          @media print {
            @page { size: A4; margin: 15mm; }
          }
          body { font-family: 'Poppins', Arial, sans-serif; margin: 0; color: #333; font-size: 9pt; line-height: 1.4; }
          .header { text-align: center; border-bottom: 2px solid #6A67F3; padding-bottom: 8px; margin-bottom: 15px; }
          .header h1 { color: #6A67F3; margin: 0; font-size: 18pt; font-weight: 700; }
          .header p { margin: 4px 0 0; font-size: 9pt; color: #555; }

          .rpg-sheet-container {
            border: 1px solid #ccc;
            border-radius: 8px;
            padding: 15px;
            background-color: #fdfdfd;
            box-shadow: 0 2px 5px rgba(0,0,0,0.05);
            margin-bottom: 20px;
          }

          .project-chart-row {
            display: flex;
            flex-wrap: wrap; /* Allows stacking on very small screens, though PDF is fixed width */
            gap: 20px;
            margin-bottom: 20px;
          }
          .project-info-box, .radar-chart-box {
            flex: 1;
            min-width: 250px; /* Ensure they don't get too small */
            border: 1px solid #eee;
            border-radius: 6px;
            padding: 12px;
            background-color: #fff;
            page-break-inside: avoid;
          }
          .project-info-box h2, .radar-chart-box h2 {
            font-size: 11pt;
            color: #6A67F3;
            border-bottom: 1px solid #eee;
            padding-bottom: 5px;
            margin-top: 0;
            margin-bottom: 10px;
            font-weight: 600;
          }
          .project-info-box table {
            width: 100%;
            border-collapse: collapse;
          }
          .project-info-box th, .project-info-box td {
            border: none;
            padding: 3px 0;
            font-size: 9pt;
          }
          .project-info-box th {
            text-align: left;
            font-weight: 600;
            color: #555;
            width: 120px; /* Fixed width for labels */
          }
          .project-info-box td {
            text-align: right;
            color: #333;
          }

          .radar-chart-box {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
          }
          .chart-image {
            max-width: 100%;
            height: auto;
            display: block;
            margin-top: 10px;
            border: 1px solid #ddd;
            border-radius: 5px;
          }

          .section { margin-bottom: 20px; page-break-inside: avoid; }
          .section h2 { font-size: 12pt; color: #6A67F3; border-bottom: 1px solid #ddd; padding-bottom: 4px; margin-bottom: 10px; font-weight: 600; }
          .section h3 { font-size: 10pt; margin-top: 15px; margin-bottom: 8px; color: #444; font-weight: 600; }
          table { width: 100%; border-collapse: collapse; font-size: 8.5pt; margin-bottom: 10px; }
          th, td { border: 1px solid #eee; padding: 5px; text-align: left; }
          th { background-color: #f8f8f8; font-weight: 600; color: #444; }
          td.icon-cell { width: 50px; text-align: center; } /* Adjusted width */
          td { color: #333; }

          .summary-table { width: 100%; margin: 15px 0; border: 1px solid #ddd; border-radius: 6px; background-color: #fff; }
          .summary-table td { border: none; padding: 8px 12px; font-size: 10pt; }
          .summary-table tr:first-child td { border-bottom: 1px solid #eee; }
          .summary-table strong { color: #555; }
          .total { font-weight: 700; font-size: 1.2em; color: #6A67F3; }

          .legend-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); /* Responsive grid for legend */
            gap: 8px 15px;
            margin-top: 10px;
          }
          .legend-item { display: flex; align-items: center; font-size: 8.5pt; color: #555; }
          .legend-item svg { margin-right: 5px; flex-shrink: 0; }

          footer { text-align: center; font-size: 8pt; color: #777; margin-top: 30px; }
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
  }, [calculateTrace, projectName, projectDate, formSize, basicMaterials, aggregates, additives, massaBaseTotal, resumoPropAreia, resumoPropGesso, resumoPropFilito, totalTraceCost]);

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