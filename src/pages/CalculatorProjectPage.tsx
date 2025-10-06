import React, { useMemo, useRef, useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import { useTraceManagement } from "@/hooks/useTraceManagement";
import MaterialInputSection from "@/components/calculator/MaterialInputSection";
import CalculationResultsSection from "@/components/calculator/CalculationResultsSection";
import MaterialModals from "@/components/calculator/MaterialModals";
import FunctionLegend from "@/components/calculator/FunctionLegend";
import MaterialWall from "@/components/calculator/MaterialWall";
import ResultsRadarChart from "@/components/calculator/ResultsRadarChart";
import DeletedMaterialsModal from "@/components/calculator/modals/DeletedMaterialsModal";
import ProjectTabs from "@/components/project/ProjectTabs"; // Importar o novo componente de abas
import html2canvas from "html2canvas";
import { toast } from "sonner";
import { AspectRatio } from "@/components/ui/aspect-ratio";

const CalculatorProjectPage: React.FC = () => {
  const navigate = useNavigate();
  const calculatorState = useCalculatorState();
  const materialActions = useMaterialActions(calculatorState);
  const materialModals = useMaterialModals(calculatorState);
  const traceManagement = useTraceManagement();
  const chartRef = useRef<HTMLDivElement>(null);
  const [isDeletedMaterialsModalOpen, setIsDeletedMaterialsModalOpen] = useState(false);

  const {
    activeBasicMaterials, setActiveBasicMaterials,
    activeAggregates, setActiveAggregates,
    activeAdditives, setActiveAdditives,
    availableFunctions,
    allUserCustomMaterials,
    userId,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
    dataLoading,
  } = calculatorState;

  const { generatePDF } = traceManagement;

  const {
    toggleMaterialInActiveList,
    handleMaterialValueChange,
  } = materialActions;

  const {
    handleAddCustomMaterialToCategory,
    openEditMaterialModal,
  } = materialModals;

  const activeMaterialIds = useMemo(() => {
    const ids = new Set<string>();
    [...activeBasicMaterials, ...activeAggregates, ...activeAdditives].forEach(m => ids.add(m.id));
    return ids;
  }, [activeBasicMaterials, activeAggregates, activeAdditives]);

  const radarChartData = useMemo(() => {
    const allMaterials = [...activeBasicMaterials, ...activeAggregates, ...activeAdditives];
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

    const maxScore = Object.values(functionCounts).length > 0 ? Math.max(...Object.values(functionCounts)) : 0;
    return Object.entries(functionCounts).map(([subject, score]) => ({
      subject,
      A: score,
      fullMark: Math.max(maxScore + 1, 3),
    }));
  }, [activeBasicMaterials, activeAggregates, activeAdditives]);

  const handleGeneratePDF = async () => {
    if (!chartRef.current) {
      generatePDF();
      return;
    }

    try {
      const canvas = await html2canvas(chartRef.current, {
        backgroundColor: null,
      });
      const chartImageDataUrl = canvas.toDataURL('image/png');
      generatePDF(chartImageDataUrl);
    } catch (error) {
      console.error("Error generating chart image:", error);
      toast.error("Erro ao gerar a imagem do gráfico. O PDF será gerado sem ele.");
      generatePDF();
    }
  };

  const handleDeselectAllMaterials = useCallback(() => {
    setActiveBasicMaterials([]);
    setActiveAggregates([]);
    setActiveAdditives([]);
    toast.info("Todos os materiais foram desmarcados da calculadora.");
  }, [setActiveBasicMaterials, setActiveAggregates, setActiveAdditives]);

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

        {/* Componente de abas de projeto */}
        <ProjectTabs />

        <div className="mt-8 mb-8">
          <MaterialWall
            allUserCustomMaterials={allUserCustomMaterials}
            activeMaterialIds={activeMaterialIds}
            onToggleMaterial={toggleMaterialInActiveList}
            onOpenEditMaterialModal={openEditMaterialModal}
            onAddCustomMaterial={handleAddCustomMaterialToCategory}
            onDeselectAll={handleDeselectAllMaterials}
            onOpenDeletedMaterialsModal={() => setIsDeletedMaterialsModalOpen(true)}
            userId={userId}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8 mb-8">
          <div className="flex flex-col gap-6">
            <MaterialInputSection
              title="Materiais Básicos"
              materials={activeBasicMaterials}
              onMaterialValueChange={handleMaterialValueChange}
              onRemoveItem={toggleMaterialInActiveList}
              onOpenEditMaterialModal={openEditMaterialModal}
              onAddCustomMaterial={handleAddCustomMaterialToCategory}
              type="materiaisBasicos"
            />

            <MaterialInputSection
              title="Agregados"
              materials={activeAggregates}
              onMaterialValueChange={handleMaterialValueChange}
              onRemoveItem={toggleMaterialInActiveList}
              onOpenEditMaterialModal={openEditMaterialModal}
              onAddCustomMaterial={handleAddCustomMaterialToCategory}
              type="agregados"
            />
          </div>

          <div className="flex flex-col gap-6">
            <MaterialInputSection
              title="Aditivos"
              materials={activeAdditives}
              onMaterialValueChange={handleMaterialValueChange}
              onRemoveItem={toggleMaterialInActiveList}
              onOpenEditMaterialModal={openEditMaterialModal}
              onAddCustomMaterial={handleAddCustomMaterialToCategory}
              type="aditivos"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          <div>
            <CalculationResultsSection
              basicMaterials={activeBasicMaterials}
              aggregates={activeAggregates}
              additives={activeAdditives}
              resumoPropAreia={resumoPropAreia}
              resumoPropGesso={resumoPropGesso}
              resumoPropFilito={resumoPropFilito}
              totalTraceCost={totalTraceCost}
              onGeneratePDF={handleGeneratePDF}
            />
          </div>

          <div className="bg-card rounded-lg shadow-md p-4 sm:p-6 border border-border flex items-center justify-center">
            {radarChartData.length > 0 ? (
              <AspectRatio ratio={1 / 1} className="w-full">
                <ResultsRadarChart data={radarChartData} ref={chartRef} />
              </AspectRatio>
            ) : (
              <div className="text-muted-foreground text-center p-4">
                Adicione materiais com funções para visualizar o perfil funcional do traço.
              </div>
            )}
          </div>
        </div>

        <FunctionLegend availableFunctions={availableFunctions} />

        <footer className="text-center text-muted-foreground text-sm mt-8">
          <p>© 2025 Archverso.3d - Soluções - 35 9 91362207</p>
          <p className="mt-1">Desenvolvido para cálculo de traços de concreto celular</p>
        </footer>
      </div>

      <MaterialModals modalState={materialModals} calculatorState={calculatorState} materialActions={materialActions} />
      <DeletedMaterialsModal isOpen={isDeletedMaterialsModalOpen} onClose={() => setIsDeletedMaterialsModalOpen(false)} />
    </div>
  );
};

export default CalculatorProjectPage;