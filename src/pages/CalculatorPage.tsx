import React, { useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import { useTraceManagement } from "@/hooks/useTraceManagement";
import ProjectInfoSection from "@/components/calculator/ProjectInfoSection";
import MaterialInputSection from "@/components/calculator/MaterialInputSection";
import CalculationResultsSection from "@/components/calculator/CalculationResultsSection";
import SavedTracesSection from "@/components/calculator/SavedTracesSection";
import MaterialModals from "@/components/calculator/MaterialModals";
import FunctionLegend from "@/components/calculator/FunctionLegend";
import MaterialWall from "@/components/calculator/MaterialWall";
import ResultsRadarChart from "@/components/calculator/ResultsRadarChart"; // Importando o novo componente
import { Button } from "@/components/ui/button";
import { Redo, X } from "lucide-react";
import html2canvas from "html2canvas";
import { toast } from "sonner";

const CalculatorPage: React.FC = () => {
  const navigate = useNavigate();
  const calculatorState = useCalculatorState();
  const materialActions = useMaterialActions(calculatorState);
  const materialModals = useMaterialModals(calculatorState, materialActions);
  const traceManagement = useTraceManagement(calculatorState);
  const chartRef = useRef<HTMLDivElement>(null);

  const {
    projectName, setProjectName,
    projectDate, setProjectDate,
    formSize, setFormSize,
    basicMaterials,
    aggregates,
    additives,
    availableFunctions,
    activeMaterialIds,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
    dataLoading,
    allUserCustomMaterials,
  } = calculatorState;

  const {
    toggleMaterialInActiveList,
    permanentlyDeleteItem,
    handleMaterialValueChange,
  } = materialActions;

  const {
    handleAddCustomMaterialToCategory,
    openEditMaterialModal,
  } = materialModals;

  const {
    resetForm,
    saveTrace,
    loadTrace,
    deleteSavedTrace,
    clearAllSavedTraces,
    generatePDF,
    setTraceAsDefault,
    saveCurrentTraceAsDefault, // Importando a nova função
  } = traceManagement;

  const radarChartData = useMemo(() => {
    const allMaterials = [...basicMaterials, ...aggregates, ...additives];
    const functionCounts: { [key: string]: number } = {};

    allMaterials.forEach(material => {
      if (material.functionDescriptions) {
        material.functionDescriptions.forEach(func => {
          if (functionCounts[func]) {
            functionCounts[func]++;
          } else {
            functionCounts[func] = 1;
          }
        });
      }
    });

    return Object.entries(functionCounts).map(([subject, score]) => ({
      subject,
      A: score, // Renomeado para 'A' para corresponder à prop do RadarChart
      fullMark: Math.max(Object.values(functionCounts).length > 0 ? Math.max(...Object.values(functionCounts)) + 1 : 1, 3), // Garante um fullMark mínimo
    }));
  }, [basicMaterials, aggregates, additives]);

  const handleGeneratePDF = async () => {
    if (!chartRef.current) {
      generatePDF();
      return;
    }

    try {
      const canvas = await html2canvas(chartRef.current, {
        backgroundColor: null, // Use transparent background for better blending
      });
      const chartImageDataUrl = canvas.toDataURL('image/png');
      generatePDF(chartImageDataUrl);
    } catch (error) {
      console.error("Error generating chart image:", error);
      toast.error("Erro ao gerar a imagem do gráfico. O PDF será gerado sem ele.");
      generatePDF(); // Generate PDF without chart on error
    }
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
          onSaveAsDefault={saveCurrentTraceAsDefault} // Conectando a nova função
        />

        {/* Seção de Traços Salvos */}
        <div className="mt-8 mb-8">
          <SavedTracesSection
            savedTraces={calculatorState.savedTraces}
            onLoadTrace={loadTrace}
            onDeleteSavedTrace={deleteSavedTrace}
            onClearAllSavedTraces={clearAllSavedTraces}
            onSetAsDefault={setTraceAsDefault}
          />
        </div>

        {/* Novo Mural de Materiais */}
        <div className="mt-8 mb-8">
          <MaterialWall
            allUserCustomMaterials={allUserCustomMaterials}
            activeMaterialIds={activeMaterialIds}
            onToggleMaterial={toggleMaterialInActiveList}
            onDeleteCustomMaterial={permanentlyDeleteItem}
            onOpenEditMaterialModal={openEditMaterialModal}
            onAddCustomMaterial={handleAddCustomMaterialToCategory}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8 mb-8">
          {/* Coluna Esquerda: Materiais Básicos e Agregados */}
          <div className="flex flex-col gap-6">
            <MaterialInputSection
              title="Materiais Básicos"
              materials={basicMaterials}
              onMaterialValueChange={handleMaterialValueChange}
              onRemoveItem={toggleMaterialInActiveList}
              onOpenEditMaterialModal={openEditMaterialModal}
              onAddCustomMaterial={handleAddCustomMaterialToCategory}
              type="materiaisBasicos"
            />

            <MaterialInputSection
              title="Agregados"
              materials={aggregates}
              onMaterialValueChange={handleMaterialValueChange}
              onRemoveItem={toggleMaterialInActiveList}
              onOpenEditMaterialModal={openEditMaterialModal}
              onAddCustomMaterial={handleAddCustomMaterialToCategory}
              type="agregados"
            />
          </div>

          {/* Coluna Direita: Aditivos */}
          <div className="flex flex-col gap-6">
            <MaterialInputSection
              title="Aditivos"
              materials={additives}
              onMaterialValueChange={handleMaterialValueChange}
              onRemoveItem={toggleMaterialInActiveList}
              onOpenEditMaterialModal={openEditMaterialModal}
              onAddCustomMaterial={handleAddCustomMaterialToCategory}
              type="aditivos"
            />
          </div>
        </div>

        {/* Seção de resultados do cálculo e o botão PDF */}
        <div className="mt-8">
          <CalculationResultsSection
            basicMaterials={basicMaterials}
            aggregates={aggregates}
            additives={additives}
            resumoPropAreia={resumoPropAreia}
            resumoPropGesso={resumoPropGesso}
            resumoPropFilito={resumoPropFilito}
            totalTraceCost={totalTraceCost}
            onGeneratePDF={handleGeneratePDF}
          />
        </div>

        {/* Seção do Gráfico de Radar */}
        <div className="mt-8 h-[400px]"> {/* Adicionado h-[400px] aqui */}
          <ResultsRadarChart data={radarChartData} ref={chartRef} />
        </div>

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

export default CalculatorPage;