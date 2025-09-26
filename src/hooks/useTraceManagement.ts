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

  // PDF Generation (remains mostly the same, but ensures data is up-to-date)
  const generatePDF = useCallback((chartImageDataUrl?: string) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Por favor, permita pop-ups para gerar o PDF.');
      return;
    }

    // Ensure calculations are up-to-date before generating PDF
    calculateTrace(basicMaterials, aggregates, additives, formSize);

    const getMaterialsHTML = (materials: Material[]) => {
      return materials.map(item => {
        const functionDisplayHtml = (item.functionDescriptions || [])
          .map(func => {
            const functionData = functionIconMap[func];
            // Map Tailwind color classes to hex for PDF styling
            let hexColor = '#6B7280'; // Default gray
            if (functionData) {
              const tailwindColor = functionData.colorClass.replace('text-', '');
              // Simple mapping for common Tailwind colors, extend as needed
              const colorMap: { [key: string]: string } = {
                'purple-600': '#9333ea', 'gray-600': '#4b5563', 'orange-600': '#ea580c',
                'green-600': '#16a34a', 'blue-600': '#2563eb', 'lime-600': '#65a30d',
                'cyan-600': '#06b6d4', 'red-600': '#dc2626', 'yellow-600': '#eab308',
                'indigo-600': '#4f46e5', 'brown-600': '#8b4513', 'teal-600': '#0d9488',
                'red-700': '#b91c1c', 'amber-600': '#d97706', 'red-800': '#991b1b',
                'blue-800': '#1e40af', 'sky-600': '#0284c7', 'fuchsia-600': '#c026d3',
                'emerald-600': '#059669', 'blue-500': '#3b82f6',
              };
              hexColor = colorMap[tailwindColor] || hexColor;
            }
            return `<span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background-color: ${hexColor}; margin-right: 3px; vertical-align: middle;" title="${func}"></span>`;
          })
          .join('');

        return `
          <tr>
            <td>${functionDisplayHtml}</td>
            <td>${item.name}</td>
            <td>${item.traceQuantity.toFixed(2)}</td>
            <td>${item.traceUnit}</td>
            <td>${item.proportion}</td>
            <td>R$ ${item.calculatedCost.toFixed(2).replace(".", ",")}</td>
          </tr>
        `;
      }).join('');
    };

    const chartHtml = chartImageDataUrl
      ? `
        <div class="section">
            <h2>Perfil Funcional do Traço</h2>
            <div style="text-align: center; margin-top: 20px;">
                <img src="${chartImageDataUrl}" alt="Gráfico de Perfil Funcional" style="max-width: 100%; height: auto; border: 1px solid #ddd; border-radius: 5px;" />
            </div>
        </div>
      `
      : '';

    const printContent = `
      <!DOCTYPE html>
      <html lang="pt-br">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Traço de Concreto - ${projectName || 'Projeto sem nome'}</title>
          <style>
              @page {
                  size: A4;
                  margin: 2cm;
              }
              body {
                  font-family: Arial, sans-serif;
                  line-height: 1.5;
                  color: #333;
                  max-width: 21cm;
                  margin: 0 auto;
              }
              .header {
                  text-align: center;
                  margin-bottom: 20px;
                  padding-bottom: 10px;
                  border-bottom: 2px solid #6967F4;
                  display: flex;
                  align-items: center;
                  justify-content: center;
              }
              .logo-container {
                  width: 80px;
                  height: 80px;
                  margin-right: 20px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
              }
              .logo-image {
                  max-width: 100%;
                  max-height: 100%;
                  object-fit: contain;
              }
              .header-text {
                  text-align: left;
              }
              .header-text h1 {
                  color: #6967F4;
                  margin-bottom: 5px;
              }
              .info {
                  display: flex;
                  justify-content: space-between;
                  margin-bottom: 20px;
              }
              .info-item {
                  flex: 1;
              }
              .section {
                  margin-bottom: 20px;
              }
              .section h2 {
                  color: #6967F4;
                  border-bottom: 1px solid #ddd;
                  padding-bottom: 5px;
                  margin-bottom: 10px;
              }
              table {
                  width: 100%;
                  border-collapse: collapse;
                  margin-bottom: 15px;
              }
              th, td {
                  border: 1px solid #ddd;
                  padding: 8px;
                  text-align: left;
              }
              th {
                  background-color: rgba(105, 103, 244, 0.05);
                  font-weight: bold;
              }
              tr:nth-child(even) {
                  background-color: #f9f9f9;
              }
              .summary {
                  background-color: rgba(105, 103, 244, 0.05);
                  padding: 15px;
                  border-radius: 5px;
                  margin-top: 20px;
                  text-align: center;
              }
              .summary h3 {
                  color: #6967F4;
                  margin-top: 0;
              }
              .summary p {
                  font-size: 18px;
                  font-weight: bold;
              }
              .footer {
                  text-align: center;
                  margin-top: 30px;
                  font-size: 12px;
                  color: #666;
                  border-top: 1px solid #ddd;
                  padding-top: 10px;
              }
          </style>
      </head>
      <body>
          <div class="header">
              <div class="logo-container">
                  <img src="https://i.postimg.cc/Wb34rfD0/concretize.png" alt="Concretize Logo" class="logo-image">
              </div>
              <div class="header-text">
                  <h1>Traço de Concreto Celular</h1>
                  <p>Concretize - Soluções Construtivas</p>
              </div>
          </div>

          <div class="info">
              <div class="info-item">
                  <strong>Projeto:</strong> ${projectName || 'N/A'}
              </div>
              <div class="info-item">
                  <strong>Data:</strong> ${projectDate}
              </div>
              <div class="info-item">
                  <strong>Tamanho da Forma:</strong> ${formSize.toFixed(1)} L
              </div>
          </div>

          <div class="section">
              <h2>Materiais Base</h2>
              <table>
                  <thead>
                      <tr>
                          <th>Função</th>
                          <th>Material</th>
                          <th>Quantidade</th>
                          <th>Unidade</th>
                          <th>Proporção</th>
                          <th>Custo</th>
                      </tr>
                  </thead>
                  <tbody>
                      ${getMaterialsHTML(basicMaterials)}
                      <tr>
                          <td></td>
                          <td><strong>Massa Base Total</strong></td>
                          <td><strong>${massaBaseTotal.toFixed(2)}</strong></td>
                          <td><strong>kg</strong></td>
                          <td><strong>100%</strong></td>
                          <td></td>
                      </tr>
                  </tbody>
              </table>
          </div>

          <div class="section">
              <h2>Agregados</h2>
              <table>
                  <thead>
                      <tr>
                          <th>Função</th>
                          <th>Material</th>
                          <th>Quantidade</th>
                          <th>Unidade</th>
                          <th>Proporção</th>
                          <th>Custo</th>
                      </tr>
                  </thead>
                  <tbody>
                      ${getMaterialsHTML(aggregates)}
                  </tbody>
              </table>
          </div>

          <div class="section">
              <h2>Aditivos</h2>
              <table>
                  <thead>
                      <tr>
                          <th>Função</th>
                          <th>Material</th>
                          <th>Quantidade</th>
                          <th>Unidade</th>
                          <th>Proporção</th>
                          <th>Custo</th>
                      </tr>
                  </thead>
                  <tbody>
                      ${getMaterialsHTML(additives)}
                  </tbody>
              </table>
          </div>

          <div class="summary">
              <h3>Proporções do Traço</h3>
              <p>1 : ${resumoPropAreia} : ${resumoPropGesso} : ${resumoPropFilito}</p>
              <p style="font-size: 12px; color: #666;">(Cimento : Areia : Gesso : Filito)</p>
              <h3 style="margin-top: 15px;">Custo Total do Traço</h3>
              <p>R$ ${totalTraceCost.toFixed(2).replace(".", ",")}</p>
          </div>
          
          ${chartHtml}

          <div class="footer">
              <p>© 2025 Archverso.3d - Soluções - 35 9 91362207</p>
              <p class="mt-1">Desenvolvido para cálculo de traços de concreto celular</p>
          </div>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }, [calculateTrace, projectName, projectDate, formSize, basicMaterials, aggregates, additives, massaBaseTotal, resumoPropAreia, resumoPropGesso, resumoPropFilito, totalTraceCost]);

  return {
    resetForm,
    saveTrace,
    loadTrace,
    deleteSavedTrace,
    clearAllSavedTraces,
    generatePDF,
    setTraceAsDefault, // Exportar a nova função
  };
};