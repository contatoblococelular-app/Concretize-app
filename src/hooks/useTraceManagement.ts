import { useCallback } from "react";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { Material, SavedTrace, CustomMaterial, MaterialPayload } from "@/types/materials";
import { functionIconSVGMap } from "@/utils/functionIconSVGs";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const useTraceManagement = (calculatorState: ReturnType<typeof useCalculatorState>) => {
  const {
    userId,
    projectName, setProjectName,
    projectDate, setProjectDate,
    formSize, setFormSize,
    observations, setObservations,
    basicMaterials, setBasicMaterials,
    aggregates, setAggregates,
    additives, setAdditives,
    setAllUserCustomMaterials,
    savedTraces, setSavedTraces,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
    calculateTrace,
    saveCustomMaterialToSupabase,
    saveTraceToSupabase,
    deleteTraceFromSupabase,
    fetchUserData,
    setIsLoadingTrace, // Adicionado
  } = calculatorState;

  const resetForm = useCallback(() => {
    console.log("[useTraceManagement] 🔄 Resetting form...");
    setProjectName("");
    setProjectDate(new Date().toISOString().split("T")[0]);
    setFormSize(21);
    setObservations("");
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
        return;
      }
    }

    const traceData = {
      id: existingTrace?.id,
      user_id: userId,
      project_name: projectName.trim(),
      project_date: projectDate,
      form_size: formSize,
      basic_materials: basicMaterials,
      aggregates: aggregates,
      additives: additives,
      observations: observations.trim(),
    };

    try {
      const savedTrace = await saveTraceToSupabase(traceData);
      if (savedTrace) {
        await fetchUserData();
        resetForm();
      }
    } catch (error: any) {
      console.error("Error saving trace:", error.message);
      toast.error("Erro ao salvar traço.");
    }
  }, [userId, projectName, projectDate, formSize, observations, basicMaterials, aggregates, additives, savedTraces, saveTraceToSupabase, fetchUserData, resetForm]);

  const loadTrace = useCallback((trace: SavedTrace) => {
    if (!userId) {
      toast.error("Você precisa estar logado para carregar traços.");
      return;
    }
    console.log("[useTraceManagement] 📥 Loading trace:", trace.project_name, "ID:", trace.id);
    console.log("[useTraceManagement] Trace data received:", JSON.stringify(trace, null, 2));

    setIsLoadingTrace(true); // Define a flag para indicar que um traço está sendo carregado

    setProjectName(trace.project_name);
    setProjectDate(trace.project_date);
    setFormSize(trace.form_size);
    setObservations(trace.observations || "");
    
    // Helper para garantir que todos os campos do Material estejam presentes, fornecendo padrões se ausentes
    const hydrateMaterial = (m: any): Material => ({
      id: m.id,
      user_id: m.user_id || userId, // Garante que user_id esteja presente
      name: m.name || '',
      description: m.description || '',
      // Verifica tanto snake_case (como salvo no DB) quanto camelCase (como no frontend)
      functionDescriptions: m.function_descriptions || m.functionDescriptions || [], 
      purchaseLinks: m.purchase_links || m.purchaseLinks || [], 
      traceQuantity: m.trace_quantity ?? m.traceQuantity ?? 0,
      traceUnit: m.trace_unit || m.traceUnit || 'kg',
      baseQuantity: m.base_quantity ?? m.baseQuantity ?? 0,
      baseUnit: m.base_unit || m.baseUnit || 'kg',
      fullPrice: m.full_price ?? m.fullPrice ?? 0,
      calculatedCost: 0, // Sempre recalcular no carregamento
      type: m.type || 'materiaisBasicos',
      isDefault: m.is_default ?? m.isDefault ?? false,
      is_deleted: m.is_deleted ?? m.is_deleted ?? false,
      created_at: m.created_at || new Date().toISOString(),
      updated_at: m.updated_at || new Date().toISOString(),
    });

    const loadedBasicMaterials = (trace.basic_materials || []).map(hydrateMaterial);
    const loadedAggregates = (trace.aggregates || []).map(hydrateMaterial);
    const loadedAdditives = (trace.additives || []).map(hydrateMaterial);

    console.log("[useTraceManagement] Setting basic materials:", loadedBasicMaterials);
    console.log("[useTraceManagement] Setting aggregates:", loadedAggregates);
    console.log("[useTraceManagement] Setting additives:", loadedAdditives);

    setBasicMaterials(loadedBasicMaterials);
    setAggregates(loadedAggregates);
    setAdditives(loadedAdditives);

    // Define a flag de volta para false após definir os materiais
    // Um pequeno atraso pode ser necessário para garantir que o React processe as atualizações de estado
    // antes que o useEffect no CalculatorContext seja reavaliado.
    setTimeout(() => setIsLoadingTrace(false), 50); 

    toast.success(`Traço "${trace.project_name}" carregado com sucesso!`);
  }, [userId, setProjectName, setProjectDate, setFormSize, setObservations, setBasicMaterials, setAggregates, setAdditives, setIsLoadingTrace]);

  const deleteSavedTrace = useCallback(async (idToDelete: string) => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir traços.");
      return;
    }
    try {
      await deleteTraceFromSupabase(idToDelete);
      await fetchUserData();
    } catch (error: any) {
      console.error("Error deleting saved trace:", error.message);
      toast.error("Erro ao deletar traço.");
    }
  }, [userId, deleteTraceFromSupabase, fetchUserData]);

  const clearAllSavedTraces = useCallback(async () => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir todos os traços.");
      return;
    }
    if (window.confirm("Tem certeza que deseja excluir TODOS os traços salvos? Esta ação é irreversível.")) {
      try {
        const { error } = await supabase
          .from('traces')
          .delete()
          .eq('user_id', userId);

        if (error) {
          throw error;
        }
        await fetchUserData();
        toast.success("Todos os traços salvos foram excluídos.");
      } catch (error: any) {
        console.error("Erro ao excluir todos os traços:", error.message);
        toast.error("Erro ao excluir todos os traços.");
      }
    }
  }, [userId, fetchUserData]);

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

    const materialsToUpsert: MaterialPayload[] = allMaterialsFromTrace.map(material => ({
      ...material,
      user_id: userId,
      isDefault: false,
      is_deleted: false,
      updated_at: new Date().toISOString(),
      created_at: (material as CustomMaterial).created_at || new Date().toISOString(),
      functionDescriptions: material.functionDescriptions || [],
      purchaseLinks: material.purchaseLinks || [],
    }));

    try {
      await supabase.from('custom_materials').upsert(materialsToUpsert, { onConflict: 'id, user_id' });
      toast.dismiss(loadingToast);
      toast.success("Suas quantidades padrão foram atualizadas com sucesso!");
      await fetchUserData();
    } catch (error: any) {
      toast.dismiss(loadingToast);
      console.error("Erro ao definir traço como padrão:", error.message);
      toast.error("Falha ao atualizar os padrões.");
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

    const materialsToUpsert: MaterialPayload[] = allCurrentMaterials.map(material => ({
      ...material,
      user_id: userId,
      isDefault: false,
      is_deleted: false,
      updated_at: new Date().toISOString(),
      created_at: (material as CustomMaterial).created_at || new Date().toISOString(),
      functionDescriptions: material.functionDescriptions || [],
      purchaseLinks: material.purchaseLinks || [],
    }));

    try {
      await supabase.from('custom_materials').upsert(materialsToUpsert, { onConflict: 'id, user_id' });
      toast.dismiss(loadingToast);
      toast.success("Seu traço padrão foi salvo com sucesso!");
      await fetchUserData();
    } catch (error: any) {
      toast.dismiss(loadingToast);
      console.error("Erro ao salvar traço padrão:", error.message);
      toast.error("Falha ao salvar o traço padrão.");
    }
  }, [userId, basicMaterials, aggregates, additives, fetchUserData]);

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

    const chartHtml = chartImageDataUrl ? `<div class="radar-chart-box"><h2>Perfil Funcional do Traço</h2><img src="${chartImageDataUrl}" alt="Gráfico de Perfil Funcional" class="chart-image" /></div>` : '<div class="radar-chart-box"><h2>Perfil Funcional do Traço</h2><p>Gráfico não disponível ou sem dados.</p></div>';

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Relatório de Traço - ${projectName}</title>
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
        <style>
          @media print {
            @page { size: A4; margin: 10mm; }
          }
          body { font-family: 'Poppins', Arial, sans-serif; margin: 0; color: #333; font-size: 8pt; line-height: 1.2; }
          .header { text-align: center; border-bottom: 2px solid #6A67F3; padding-bottom: 5px; margin-bottom: 10px; }
          .header h1 { color: #6A67F3; margin: 0; font-size: 15pt; font-weight: 700; }
          .header p { margin: 2px 0 0; font-size: 7.5pt; color: #555; }

          .rpg-sheet-container {
            width: 190mm;
            margin: 0 auto;
            border: 1px solid #ccc;
            border-radius: 8px;
            padding: 10px;
            background-color: #fdfdfd;
            box-shadow: 0 2px 5px rgba(0,0,0,0.05);
            margin-bottom: 12px;
          }

          .project-chart-row {
            display: flex;
            flex-wrap: nowrap;
            gap: 8px;
            margin-bottom: 12px;
            page-break-inside: avoid;
          }
          .project-info-box {
            width: calc(40% - 4px);
            flex-shrink: 0;
            border: 1px solid #eee;
            border-radius: 6px;
            padding: 7px;
            background-color: #fff;
            page-break-inside: avoid;
          }
          .radar-chart-box {
            width: calc(60% - 4px);
            flex-shrink: 0;
            height: 80mm;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            border: 1px solid #eee;
            border-radius: 6px;
            padding: 7px;
            background-color: #fff;
            page-break-inside: avoid;
          }
          .project-info-box h2, .radar-chart-box h2 {
            font-size: 9.5pt;
            color: #6A67F3;
            border-bottom: 1px solid #eee;
            padding-bottom: 3px;
            margin-top: 0;
            margin-bottom: 5px;
            font-weight: 600;
            text-align: center;
          }
          .project-info-box table {
            width: 100%;
            border-collapse: collapse;
          }
          .project-info-box th, .project-info-box td {
            border: none;
            padding: 1px 0;
            font-size: 8pt;
          }
          .project-info-box th {
            text-align: left;
            font-weight: 600;
            color: #555;
            width: 90px;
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
            white-space: pre-wrap;
          }


          .chart-image {
            max-width: 100%;
            height: auto;
            flex-grow: 1;
            display: block;
            margin-top: 0;
            border: 1px solid #ddd;
            border-radius: 5px;
            object-fit: contain;
          }

          .section { margin-bottom: 12px; page-break-inside: avoid; }
          .section h2 { font-size: 10.5pt; color: #6A67F3; border-bottom: 1px solid #ddd; padding-bottom: 2px; margin-bottom: 7px; font-weight: 600; }
          .section h3 { font-size: 9pt; margin-top: 10px; margin-bottom: 5px; color: #444; font-weight: 600; }
          table { width: 100%; border-collapse: collapse; font-size: 7.5pt; margin-bottom: 7px; }
          th, td { border: 1px solid #eee; padding: 3px; text-align: left; }
          th { background-color: #f8f8f8; font-weight: 600; color: #444; }
          td.icon-cell { width: 25px; text-align: center; }
          td { color: #333; }

          .summary-table { width: 100%; margin: 10px 0; border: 1px solid #ddd; border-radius: 6px; background-color: #fff; page-break-inside: avoid; }
          .summary-table td { border: none; padding: 5px 8px; font-size: 8.5pt; }
          .summary-table tr:first-child td { border-bottom: 1px solid #eee; }
          .summary-table strong { color: #555; }
          .total { font-weight: 700; font-size: 1em; color: #6A67F3; }

          .legend-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(90px, 1fr));
            gap: 5px 8px;
            margin-top: 7px;
          }
          .legend-item { display: flex; align-items: center; font-size: 7.5pt; color: #555; }
          .legend-item svg { margin-right: 3px; flex-shrink: 0; }

          footer { text-align: center; font-size: 7pt; color: #777; margin-top: 15px; }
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
        </div>
        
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
    setTimeout(() => { printWindow.print(); }, 500);
  }, [calculateTrace, projectName, projectDate, formSize, observations, basicMaterials, aggregates, additives, massaBaseTotal, resumoPropAreia, resumoPropGesso, resumoPropFilito, totalTraceCost]);

  return {
    resetForm,
    saveTrace,
    loadTrace,
    deleteSavedTrace,
    clearAllSavedTraces,
    generatePDF,
    setTraceAsDefault,
    saveCurrentTraceAsDefault,
  };
};