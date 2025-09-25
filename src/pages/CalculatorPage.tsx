import React, { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useCalculatorState } from "@/hooks/useCalculatorState";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import ProjectInfoSection from "@/components/calculator/ProjectInfoSection";
import MaterialInputSection from "@/components/calculator/MaterialInputSection";
import CalculationResultsSection from "@/components/calculator/CalculationResultsSection";
import SavedTracesSection from "@/components/calculator/SavedTracesSection";
import MaterialModals from "@/components/calculator/MaterialModals";
import FunctionLegend from "@/components/calculator/FunctionLegend";
import MaterialWall from "@/components/MaterialWall";
import { Material, SavedTrace } from "@/types/materials";
import { functionIconMap } from "@/utils/functionIcons";

const CalculatorPage: React.FC = () => {
  const navigate = useNavigate();
  const calculatorState = useCalculatorState();
  const materialActions = useMaterialActions(calculatorState);
  const materialModals = useMaterialModals(calculatorState, materialActions);

  const {
    projectName, setProjectName,
    projectDate, setProjectDate,
    formSize, setFormSize,
    basicMaterials, setBasicMaterials,
    calVirgemProp, setCalVirgemProp,
    calVirgemKg,
    calVirgemProportionDisplay,
    calVirgemCalculatedCost,
    aggregates, setAggregates,
    additives, setAdditives,
    deletedCustomMaterials, setDeletedCustomMaterials,
    hiddenDefaultMaterialIds, setHiddenDefaultMaterialIds,
    savedTraces, setSavedTraces,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
    availableFunctions,
    activeMaterialIds,
    displayableDefaultMaterials,
    calVirgemMaterial,
    calculateTrace,
  } = calculatorState;

  const {
    handleAddMaterial,
    removeItem,
    restoreCustomItem,
    permanentlyDeleteCustomItem,
    hideDefaultMaterial,
    restoreDefaultMaterial,
    handleMaterialValueChange,
  } = materialActions;

  const {
    handleAddCustomMaterialToCategory,
    openEditMaterialModal,
  } = materialModals;

  // Reset Function
  const resetForm = useCallback(() => {
    setProjectName("");
    setProjectDate(new Date().toISOString().split("T")[0]);
    setFormSize(21);
    setBasicMaterials(prev => prev.map(m => ({ ...m, traceQuantity: m.baseQuantity, traceUnit: m.baseUnit, calculatedCost: 0, proportion: '0.00%' })));
    setCalVirgemProp(1.64);
    setAggregates(prev => prev.map(m => ({ ...m, traceQuantity: m.baseQuantity, traceUnit: m.baseUnit, calculatedCost: 0, proportion: '0.00%' })));
    setAdditives(prev => prev.map(m => ({ ...m, traceQuantity: m.baseQuantity, traceUnit: m.baseUnit, calculatedCost: 0, proportion: '0.00%' })));
    setDeletedCustomMaterials([]);
    setHiddenDefaultMaterialIds(new Set());
  }, [setProjectName, setProjectDate, setFormSize, setBasicMaterials, setCalVirgemProp, setAggregates, setAdditives, setDeletedCustomMaterials, setHiddenDefaultMaterialIds]);

  const saveTrace = useCallback(() => {
    if (!projectName.trim()) {
      alert("Por favor, insira um nome para o projeto antes de salvar.");
      return;
    }

    const newTrace: SavedTrace = {
      id: `trace-${Date.now()}`,
      projectName,
      projectDate,
      formSize,
      basicMaterials,
      calVirgemProp,
      aggregates,
      additives,
    };

    const updatedTraces = [...savedTraces, newTrace];
    setSavedTraces(updatedTraces);
    localStorage.setItem('savedTraces', JSON.stringify(updatedTraces));
    alert(`Traço "${projectName}" salvo com sucesso!`);
    resetForm();
  }, [projectName, projectDate, formSize, basicMaterials, calVirgemProp, aggregates, additives, savedTraces, setSavedTraces, resetForm]);

  const loadTrace = useCallback((trace: SavedTrace) => {
    setProjectName(trace.projectName);
    setProjectDate(trace.projectDate);
    setFormSize(trace.formSize);
    setBasicMaterials(trace.basicMaterials.map(m => ({ ...m, calculatedCost: 0 })));
    setCalVirgemProp(trace.calVirgemProp);
    setAggregates(trace.aggregates.map(m => ({ ...m, calculatedCost: 0 })));
    setAdditives(trace.additives.map(m => ({ ...m, calculatedCost: 0 })));
    setDeletedCustomMaterials([]);
    setHiddenDefaultMaterialIds(new Set());
  }, [setProjectName, setProjectDate, setFormSize, setBasicMaterials, setCalVirgemProp, setAggregates, setAdditives, setDeletedCustomMaterials, setHiddenDefaultMaterialIds]);

  const deleteSavedTrace = useCallback((idToDelete: string) => {
    const updatedTraces = savedTraces.filter(trace => trace.id !== idToDelete);
    setSavedTraces(updatedTraces);
    localStorage.setItem('savedTraces', JSON.stringify(updatedTraces));
    alert("Traço salvo excluído com sucesso!");
  }, [savedTraces, setSavedTraces]);

  // PDF Generation
  const generatePDF = useCallback(() => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Por favor, permita pop-ups para gerar o PDF.');
      return;
    }

    // Ensure calculations are up-to-date before generating PDF
    calculateTrace();

    const getMaterialsHTML = (materials: Material[], includeCalVirgem: boolean = false) => {
      let html = materials.map(item => {
        const functionDisplayHtml = (item.functionDescriptions || [])
          .map(func => {
            const functionData = functionIconMap[func];
            const colorStyle = functionData ? `background-color: ${functionData.colorClass.replace('text-', '').replace('-600', '#6B7280').replace('-700', '#4B5563').replace('-800', '#374151')};` : '';
            return `<span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; ${colorStyle} margin-right: 3px; vertical-align: middle;" title="${func}"></span>`;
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

      if (includeCalVirgem) {
        const calVirgemFunctionData = functionIconMap['Plasticidade'];
        const calVirgemColorStyle = calVirgemFunctionData ? `background-color: ${calVirgemFunctionData.colorClass.replace('text-', '').replace('-600', '#6B7280').replace('-700', '#4B5563').replace('-800', '#374151')};` : '';
        const calVirgemFunctionDisplay = `<span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; ${calVirgemColorStyle} margin-right: 3px; vertical-align: middle;" title="Plasticidade"></span>`;

        html += `
          <tr>
            <td>${calVirgemFunctionDisplay}</td>
            <td>Cal Virgem</td>
            <td>${calVirgemKg.toFixed(2)}</td>
            <td>kg</td>
            <td>${calVirgemProportionDisplay}</td>
            <td>R$ ${calVirgemCalculatedCost.toFixed(2).replace(".", ",")}</td>
          </tr>
        `;
      }
      return html;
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
                      ${getMaterialsHTML(basicMaterials, true)}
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
  }, [calculateTrace, projectName, projectDate, formSize, basicMaterials, calVirgemKg, calVirgemProportionDisplay, calVirgemCalculatedCost, aggregates, additives, massaBaseTotal, resumoPropAreia, resumoPropGesso, resumoPropFilito, totalTraceCost]);


  return (
    <div className="min-h-screen flex flex-col items-center bg-background text-foreground p-6">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <header className="mb-8 flex flex-col sm:flex-row items-center justify-center">
          <div className="w-20 h-20 mr-0 sm:mr-5 mb-4 sm:mb-0 flex items-center justify-center">
            <img src="https://i.postimg.cc/Wb34rfD0/concretize.png" alt="Concretize Logo" className="max-w-full max-h-full object-contain" />
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-bold text-primary">Calculadora de Traço de Concreto</h1>
            <p className="text-muted-foreground">Concretize - Soluções Construtivas</p>
          </div>
        </header>

        <ProjectInfoSection
          projectName={projectName}
          setProjectName={setProjectName}
          projectDate={projectDate}
          setProjectDate={setProjectDate}
          formSize={formSize}
          setFormSize={setFormSize}
          massaBaseTotal={massaBaseTotal}
          resetForm={resetForm}
          saveTrace={saveTrace}
          generatePDF={generatePDF}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="flex flex-col gap-6">
            <MaterialInputSection
              title="Materiais Básicos"
              materials={basicMaterials}
              calVirgemMaterial={calVirgemMaterial}
              calVirgemProp={calVirgemProp}
              setCalVirgemProp={setCalVirgemProp}
              calVirgemKg={calVirgemKg}
              calVirgemCalculatedCost={calVirgemCalculatedCost}
              calVirgemProportionDisplay={calVirgemProportionDisplay}
              onMaterialValueChange={handleMaterialValueChange}
              onRemoveItem={removeItem}
              onOpenEditMaterialModal={openEditMaterialModal}
              onAddCustomMaterial={handleAddCustomMaterialToCategory}
              type="materiaisBasicos"
            />

            <MaterialInputSection
              title="Agregados"
              materials={aggregates}
              onMaterialValueChange={handleMaterialValueChange}
              onRemoveItem={removeItem}
              onOpenEditMaterialModal={openEditMaterialModal}
              onAddCustomMaterial={handleAddCustomMaterialToCategory}
              type="agregados"
            />

            <MaterialInputSection
              title="Aditivos"
              materials={additives}
              onMaterialValueChange={handleMaterialValueChange}
              onRemoveItem={removeItem}
              onOpenEditMaterialModal={openEditMaterialModal}
              onAddCustomMaterial={handleAddCustomMaterialToCategory}
              type="aditivos"
            />

            {deletedCustomMaterials.length > 0 && (
              <div className="bg-card rounded-lg shadow-md p-6 border border-border">
                <div className="font-semibold text-primary mb-3 pb-1 border-b border-border flex justify-between items-center">
                  <span>Materiais Personalizados Excluídos</span>
                </div>
                <div className="space-y-1">
                  {deletedCustomMaterials.map(item => (
                    <div key={item.id} className="flex items-center py-1 justify-between bg-gray-50 rounded-md pr-2">
                      <span className="w-[180px] text-sm text-muted-foreground line-through pl-2">{item.name}</span>
                      <div className="flex space-x-2">
                        <button className="px-3 py-1 text-xs border rounded-md hover:bg-gray-100" onClick={() => restoreCustomItem(item.id)}>
                          <Redo className="h-3 w-3 mr-1 inline-block" /> Restaurar
                        </button>
                        <button className="px-3 py-1 text-xs border rounded-md text-destructive hover:bg-destructive/10" onClick={() => permanentlyDeleteCustomItem(item.id)}>
                          <X className="h-3 w-3 mr-1 inline-block" /> Excluir
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-6">
            <CalculationResultsSection
              basicMaterials={basicMaterials}
              calVirgemMaterial={calVirgemMaterial}
              calVirgemKg={calVirgemKg}
              calVirgemProportionDisplay={calVirgemProportionDisplay}
              calVirgemCalculatedCost={calVirgemCalculatedCost}
              aggregates={aggregates}
              additives={additives}
              resumoPropAreia={resumoPropAreia}
              resumoPropGesso={resumoPropGesso}
              resumoPropFilito={resumoPropFilito}
              totalTraceCost={totalTraceCost}
            />

            <SavedTracesSection
              savedTraces={savedTraces}
              onLoadTrace={loadTrace}
              onDeleteSavedTrace={deleteSavedTrace}
            />
          </div>
        </div>

        <MaterialWall
          availableMaterials={displayableDefaultMaterials}
          deletedCustomMaterials={deletedCustomMaterials}
          onAddMaterial={handleAddMaterial}
          onEditMaterial={openEditMaterialModal}
          activeMaterialIds={activeMaterialIds}
          onAddCustomMaterialToCategory={handleAddCustomMaterialToCategory}
          onHideDefaultMaterial={hideDefaultMaterial}
          onRestoreDefaultMaterial={restoreDefaultMaterial}
          onPermanentlyDeleteCustomMaterial={permanentlyDeleteCustomItem}
        />

        <FunctionLegend availableFunctions={availableFunctions} />

        <footer className="text-center text-muted-foreground text-sm mt-8">
          <p>© 2025 Archverso.3d - Soluções - 35 9 91362207</p>
          <p className="mt-1">Desenvolvido para cálculo de traços de concreto celular</p>
        </footer>
      </div>

      <MaterialModals modalState={materialModals} calculatorState={calculatorState} />
    </div>
  );
};

export default CalculatorPage;