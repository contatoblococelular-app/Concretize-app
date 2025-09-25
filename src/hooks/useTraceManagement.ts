import { useCallback } from "react";
import { useCalculatorState } from "./useCalculatorState";
import { Material, SavedTrace } from "@/types/materials";
import { functionIconMap } from "@/utils/functionIcons"; // Import functionIconMap
import { allDefaultMaterials } from "@/data/defaultMaterials"; // Import allDefaultMaterials

export const useTraceManagement = (calculatorState: ReturnType<typeof useCalculatorState>) => {
  const {
    projectName, setProjectName,
    projectDate, setProjectDate,
    formSize, setFormSize,
    basicMaterials, setBasicMaterials,
    aggregates, setAggregates,
    additives, setAdditives,
    deletedCustomMaterials, setDeletedCustomMaterials,
    savedTraces, setSavedTraces,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
    calculateTrace, // Need to call this before PDF generation
  } = calculatorState;

  // Helper to get initial materials from the default list
  const getInitialMaterials = (type: Material['type']) =>
    allDefaultMaterials.filter(m => m.type === type).map(m => ({ ...m, calculatedCost: 0 }));

  // Reset Function
  const resetForm = useCallback(() => {
    console.log("[useTraceManagement] 🔄 Resetting form...");
    setProjectName("");
    setProjectDate(new Date().toISOString().split("T")[0]);
    setFormSize(21);
    setBasicMaterials(getInitialMaterials('materiaisBasicos').map(m => ({ ...m, traceQuantity: m.baseQuantity, traceUnit: m.baseUnit, calculatedCost: 0, proportion: '0.00%' })));
    setAggregates(getInitialMaterials('agregados').map(m => ({ ...m, traceQuantity: m.baseQuantity, traceUnit: m.baseUnit, calculatedCost: 0, proportion: '0.00%' })));
    setAdditives(getInitialMaterials('aditivos').map(m => ({ ...m, traceQuantity: m.baseQuantity, traceUnit: m.baseUnit, calculatedCost: 0, proportion: '0.00%' })));
    setDeletedCustomMaterials([]);
    console.log("[useTraceManagement] ✅ Form reset complete.");
  }, [setProjectName, setProjectDate, setFormSize, setBasicMaterials, setAggregates, setAdditives, setDeletedCustomMaterials]);

  const saveTrace = useCallback(() => {
    console.log("[useTraceManagement] 💾 Attempting to save trace...");
    if (!projectName.trim()) {
      alert("Por favor, insira um nome para o projeto antes de salvar.");
      console.warn("[useTraceManagement] ❌ Save aborted: Project name is empty.");
      return;
    }

    const newTrace: SavedTrace = {
      id: `trace-${Date.now()}`,
      projectName,
      projectDate,
      formSize,
      basicMaterials,
      // calVirgemProp removed
      aggregates,
      additives,
    };

    const updatedTraces = [...savedTraces, newTrace];
    
    // --- CRITICAL FIX: Explicitly save to localStorage BEFORE updating state and resetting form ---
    localStorage.setItem('savedTraces', JSON.stringify(updatedTraces));
    console.log("[useTraceManagement] ✅ Saved new trace to localStorage directly:", newTrace);
    // --- END CRITICAL FIX ---

    setSavedTraces(updatedTraces); // This will still update the state, and the useEffect in useCalculatorState will also run.
    
    console.log("[useTraceManagement] ✅ Saved new trace to state:", newTrace);
    console.log("[useTraceManagement] All saved traces after save (before localStorage update):", updatedTraces);
    alert(`Traço "${projectName}" salvo com sucesso!`);
    resetForm();
  }, [projectName, projectDate, formSize, basicMaterials, aggregates, additives, savedTraces, setSavedTraces, resetForm]);

  const loadTrace = useCallback((trace: SavedTrace) => {
    console.log("[useTraceManagement] 📥 Attempting to load trace:", trace.projectName, "ID:", trace.id);
    setProjectName(trace.projectName);
    setProjectDate(trace.projectDate);
    setFormSize(trace.formSize);
    setBasicMaterials(trace.basicMaterials.map(m => ({ ...m, calculatedCost: 0 })));
    // calVirgemProp removed
    setAggregates(trace.aggregates.map(m => ({ ...m, calculatedCost: 0 })));
    setAdditives(trace.additives.map(m => ({ ...m, calculatedCost: 0 })));
    setDeletedCustomMaterials([]);
    console.log("[useTraceManagement] ✅ Trace loaded successfully.");
  }, [setProjectName, setProjectDate, setFormSize, setBasicMaterials, setAggregates, setAdditives, setDeletedCustomMaterials]);

  const deleteSavedTrace = useCallback((idToDelete: string) => {
    console.log("[useTraceManagement] 🗑️ Attempting to delete saved trace with ID:", idToDelete);
    const updatedTraces = savedTraces.filter(trace => trace.id !== idToDelete);
    
    // --- CRITICAL FIX: Explicitly save to localStorage after deleting ---
    localStorage.setItem('savedTraces', JSON.stringify(updatedTraces));
    console.log("[useTraceManagement] ✅ Deleted trace from localStorage directly. Remaining traces:", updatedTraces);
    // --- END CRITICAL FIX ---

    setSavedTraces(updatedTraces); // This will still update the state, and the useEffect in useCalculatorState will also run.
    console.log("[useTraceManagement] ✅ Saved trace deleted from state. Remaining traces:", updatedTraces);
    alert("Traço salvo excluído com sucesso!");
  }, [savedTraces, setSavedTraces]);

  const clearAllSavedTraces = useCallback(() => {
    if (window.confirm("Tem certeza que deseja excluir TODOS os traços salvos? Esta ação é irreversível.")) {
      console.log("[useTraceManagement] 🗑️🗑️ Attempting to clear ALL saved traces...");
      localStorage.removeItem('savedTraces'); // Clear from localStorage
      setSavedTraces([]); // Clear from state
      console.log("[useTraceManagement] ✅ ALL saved traces cleared.");
      alert("Todos os traços salvos foram excluídos.");
    }
  }, [setSavedTraces]);

  // PDF Generation
  const generatePDF = useCallback(() => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Por favor, permita pop-ups para gerar o PDF.');
      return;
    }

    // Ensure calculations are up-to-date before generating PDF
    calculateTrace();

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
    clearAllSavedTraces, // Expondo a nova função
    generatePDF,
  };
};