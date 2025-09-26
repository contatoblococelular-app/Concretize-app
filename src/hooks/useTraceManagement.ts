import { useCallback } from "react";
import { useCalculatorState } from "./useCalculatorState";
import { Material, SavedTrace, CustomMaterial } from "@/types/materials";
import { functionIconMap } from "@/utils/functionIcons";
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
            const functionData = functionIconMap[func];
            let hexColor = '#6B7280';
            if (functionData) {
              const colorMap: { [key: string]: string } = {
                'purple-600': '#9333ea', 'gray-600': '#4b5563', 'orange-600': '#ea580c',
                'green-600': '#16a34a', 'blue-600': '#2563eb', 'lime-600': '#65a30d',
                'cyan-600': '#06b6d4', 'red-600': '#dc2626', 'yellow-600': '#eab308',
                'indigo-600': '#4f46e5', 'amber-700': '#b45309', 'teal-600': '#0d9488',
                'red-700': '#b91c1c', 'amber-600': '#d97706', 'red-800': '#991b1b',
                'blue-800': '#1e40af', 'sky-600': '#0284c7', 'fuchsia-600': '#c026d3',
                'emerald-600': '#059669', 'blue-500': '#3b82f6', 'orange-800': '#9a3412',
                'stone-500': '#78716c', 'sky-500': '#0ea5e9', 'pink-500': '#ec4899',
              };
              hexColor = colorMap[functionData.colorClass.replace('text-', '')] || hexColor;
            }
            return `<span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background-color: ${hexColor}; margin-right: 3px; vertical-align: middle;" title="${func}"></span>`;
          }).join('');
        return `<tr><td>${functionDisplayHtml}</td><td>${item.name}</td><td>${item.traceQuantity.toFixed(2)}</td><td>${item.traceUnit}</td><td>${item.proportion}</td><td>R$ ${item.calculatedCost.toFixed(2).replace(".", ",")}</td></tr>`;
      }).join('');
    };

    const getLegendHTML = () => {
      const allMaterials = [...basicMaterials, ...aggregates, ...additives];
      const usedFunctions = [...new Set(allMaterials.flatMap(m => m.functionDescriptions || []))];
      usedFunctions.sort();

      return usedFunctions.map(func => {
        const functionData = functionIconMap[func];
        let hexColor = '#6B7280';
        if (functionData) {
          const colorMap: { [key: string]: string } = {
            'purple-600': '#9333ea', 'gray-600': '#4b5563', 'orange-600': '#ea580c',
            'green-600': '#16a34a', 'blue-600': '#2563eb', 'lime-600': '#65a30d',
            'cyan-600': '#06b6d4', 'red-600': '#dc2626', 'yellow-600': '#eab308',
            'indigo-600': '#4f46e5', 'amber-700': '#b45309', 'teal-600': '#0d9488',
            'red-700': '#b91c1c', 'amber-600': '#d97706', 'red-800': '#991b1b',
            'blue-800': '#1e40af', 'sky-600': '#0284c7', 'fuchsia-600': '#c026d3',
            'emerald-600': '#059669', 'blue-500': '#3b82f6', 'orange-800': '#9a3412',
            'stone-500': '#78716c', 'sky-500': '#0ea5e9', 'pink-500': '#ec4899',
          };
          hexColor = colorMap[functionData.colorClass.replace('text-', '')] || hexColor;
        }
        return `<div class="legend-item"><span class="legend-icon" style="background-color: ${hexColor};"></span>${func}</div>`;
      }).join('');
    };

    const chartHtml = chartImageDataUrl ? `<div class="section"><h2>Perfil Funcional do Traço</h2><div style="text-align: center; margin-top: 20px;"><img src="${chartImageDataUrl}" alt="Gráfico de Perfil Funcional" style="max-width: 100%; height: auto; border: 1px solid #ddd; border-radius: 5px;" /></div></div>` : '';

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Relatório de Traço - ${projectName}</title>
        <style>
          @media print {
            @page { size: A4; margin: 20mm; }
          }
          body { font-family: Arial, sans-serif; margin: 0; color: #333; font-size: 10pt; }
          .header { text-align: center; border-bottom: 2px solid #6A67F3; padding-bottom: 10px; margin-bottom: 20px; }
          .header h1 { color: #6A67F3; margin: 0; font-size: 18pt; }
          .header p { margin: 5px 0 0; }
          .section { margin-bottom: 25px; page-break-inside: avoid; }
          .section h2 { font-size: 14pt; color: #6A67F3; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-bottom: 15px; }
          .section h3 { font-size: 12pt; margin-top: 20px; margin-bottom: 10px; }
          table { width: 100%; border-collapse: collapse; font-size: 9pt; }
          th, td { border: 1px solid #ddd; padding: 6px; text-align: left; }
          th { background-color: #f2f2f2; font-weight: bold; }
          .summary-table { width: auto; margin: 20px auto; border: none; }
          .summary-table td { border: none; padding: 5px 10px; font-size: 11pt; }
          .total { font-weight: bold; font-size: 1.2em; }
          .legend-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
          .legend-item { display: flex; align-items: center; }
          .legend-icon { display: inline-block; width: 12px; height: 12px; border-radius: 50%; margin-right: 8px; flex-shrink: 0; }
          footer { text-align: center; font-size: 8pt; color: #777; position: fixed; bottom: 10mm; width: 100%; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Relatório de Traço de Concreto</h1>
          <p>Concretize - Soluções Construtivas</p>
        </div>

        <div class="section">
          <h2>Informações do Projeto</h2>
          <table>
            <tr><th>Nome do Projeto</th><td>${projectName || 'Não especificado'}</td></tr>
            <tr><th>Data</th><td>${new Date(projectDate + 'T00:00:00').toLocaleDateString('pt-BR')}</td></tr>
            <tr><th>Tamanho da Forma</th><td>${formSize} L</td></tr>
            <tr><th>Massa Base Total</th><td>${massaBaseTotal.toFixed(2)} kg</td></tr>
          </table>
        </div>

        <div class="section">
          <h2>Resultados do Cálculo</h2>
          ${basicMaterials.length > 0 ? `<h3>Materiais Básicos</h3><table><thead><tr><th>Funções</th><th>Nome</th><th>Quant.</th><th>Unid.</th><th>Proporção</th><th>Custo</th></tr></thead><tbody>${getMaterialsHTML(basicMaterials)}</tbody></table>` : ''}
          ${aggregates.length > 0 ? `<h3>Agregados</h3><table><thead><tr><th>Funções</th><th>Nome</th><th>Quant.</th><th>Unid.</th><th>Proporção</th><th>Custo</th></tr></thead><tbody>${getMaterialsHTML(aggregates)}</tbody></table>` : ''}
          ${additives.length > 0 ? `<h3>Aditivos</h3><table><thead><tr><th>Funções</th><th>Nome</th><th>Quant.</th><th>Unid.</th><th>Proporção</th><th>Custo</th></tr></thead><tbody>${getMaterialsHTML(additives)}</tbody></table>` : ''}
          <table class="summary-table">
            <tr><td><strong>Proporção do Traço (Cimento:Areia:Gesso:Filito):</strong></td><td>1 : ${resumoPropAreia} : ${resumoPropGesso} : ${resumoPropFilito}</td></tr>
            <tr><td><strong>Custo Total do Traço:</strong></td><td class="total">R$ ${totalTraceCost.toFixed(2).replace(".", ",")}</td></tr>
          </table>
        </div>

        ${chartHtml}

        <div class="section">
          <h2>Legenda de Funções</h2>
          <div class="legend-grid">${getLegendHTML()}</div>
        </div>
        
        <footer>© 2025 Archverso.3d - Soluções - 35 9 91362207</footer>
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