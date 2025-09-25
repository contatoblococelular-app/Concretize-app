import React from "react";
import { useNavigate } from "react-router-dom";
import { useCalculatorState } from "@/hooks/useCalculatorState";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import { useTraceManagement } from "@/hooks/useTraceManagement"; // Import the new hook
import ProjectInfoSection from "@/components/calculator/ProjectInfoSection";
import MaterialInputSection from "@/components/calculator/MaterialInputSection";
import CalculationResultsSection from "@/components/calculator/CalculationResultsSection";
import SavedTracesSection from "@/components/calculator/SavedTracesSection";
import MaterialModals from "@/components/calculator/MaterialModals";
import FunctionLegend from "@/components/calculator/FunctionLegend";
import MaterialWall from "@/components/MaterialWall";
import { Material, SavedTrace } from "@/types/materials";
import { functionIconMap } from "@/utils/functionIcons";
import { Redo, X } from "lucide-react"; // Import Redo and X for deleted custom materials
import { Button } from "@/components/ui/button"; // Import Button for deleted custom materials

const CalculatorPage: React.FC = () => {
  const navigate = useNavigate();
  const calculatorState = useCalculatorState();
  const materialActions = useMaterialActions(calculatorState);
  const materialModals = useMaterialModals(calculatorState, materialActions);
  const traceManagement = useTraceManagement(calculatorState); // Initialize the new hook

  const {
    projectName, setProjectName,
    projectDate, setProjectDate,
    formSize, setFormSize,
    basicMaterials,
    calVirgemProp, setCalVirgemProp,
    calVirgemKg,
    calVirgemProportionDisplay,
    calVirgemCalculatedCost,
    aggregates,
    additives,
    deletedCustomMaterials,
    availableFunctions,
    activeMaterialIds,
    displayableDefaultMaterials,
    calVirgemMaterial,
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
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

  const {
    resetForm,
    saveTrace,
    loadTrace,
    deleteSavedTrace,
    generatePDF,
  } = traceManagement; // Destructure from the new hook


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
                        <Button variant="outline" className="px-3 py-1 text-xs" onClick={() => restoreCustomItem(item.id)}>
                          <Redo className="h-3 w-3 mr-1 inline-block" /> Restaurar
                        </Button>
                        <Button variant="destructive" className="px-3 py-1 text-xs" onClick={() => permanentlyDeleteCustomItem(item.id)}>
                          <X className="h-3 w-3 mr-1 inline-block" /> Excluir
                        </Button>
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