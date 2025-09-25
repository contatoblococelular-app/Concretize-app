import React from "react";
import { useNavigate } from "react-router-dom";
import { useCalculatorState } from "@/hooks/useCalculatorState";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import { useTraceManagement } from "@/hooks/useTraceManagement";
import ProjectInfoSection from "@/components/calculator/ProjectInfoSection";
import MaterialInputSection from "@/components/calculator/MaterialInputSection";
import CalculationResultsSection from "@/components/calculator/CalculationResultsSection";
import SavedTracesSection from "@/components/calculator/SavedTracesSection";
import MaterialModals from "@/components/calculator/MaterialModals";
import FunctionLegend from "@/components/calculator/FunctionLegend";
// import MaterialWall from "@/components/MaterialWall"; // Removed MaterialWall
import DeletedMaterialsSection from "@/components/DeletedMaterialsSection"; // New: Import DeletedMaterialsSection
import { Button } from "@/components/ui/button";
import { Redo, X } from "lucide-react";

const CalculatorPage: React.FC = () => {
  const navigate = useNavigate();
  const calculatorState = useCalculatorState();
  const materialActions = useMaterialActions(calculatorState);
  const materialModals = useMaterialModals(calculatorState, materialActions);
  const traceManagement = useTraceManagement(calculatorState);

  const {
    projectName, setProjectName,
    projectDate, setProjectDate,
    formSize, setFormSize,
    basicMaterials,
    aggregates,
    additives,
    deletedCustomMaterials,
    availableFunctions,
    activeMaterialIds,
    // displayableDefaultMaterials, // Removed as MaterialWall is removed
    massaBaseTotal,
    resumoPropAreia,
    resumoPropGesso,
    resumoPropFilito,
    totalTraceCost,
  } = calculatorState;

  const {
    handleAddMaterial, // Still used internally by restoreCustomItem
    removeItem,
    restoreCustomItem,
    permanentlyDeleteCustomItem,
    // hideDefaultMaterial, // Removed as MaterialWall is removed
    // restoreDefaultMaterial, // Removed as MaterialWall is removed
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
  } = traceManagement;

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
          </div>

          <div className="flex flex-col gap-6">
            <CalculationResultsSection
              basicMaterials={basicMaterials}
              aggregates={aggregates}
              additives={additives}
              resumoPropAreia={resumoPropAreia}
              resumoPropGesso={resumoPropGesso}
              resumoPropFilito={resumoPropFilito}
              totalTraceCost={totalTraceCost}
            />

            <SavedTracesSection
              savedTraces={traceManagement.savedTraces}
              onLoadTrace={loadTrace}
              onDeleteSavedTrace={deleteSavedTrace}
            />
          </div>
        </div>

        {/* Removed MaterialWall */}
        {/* <MaterialWall
          availableMaterials={displayableDefaultMaterials}
          deletedCustomMaterials={deletedCustomMaterials}
          onAddMaterial={handleAddMaterial}
          onEditMaterial={openEditMaterialModal}
          activeMaterialIds={activeMaterialIds}
          onAddCustomMaterialToCategory={handleAddCustomMaterialToCategory}
          onHideDefaultMaterial={hideDefaultMaterial}
          onRestoreDefaultMaterial={restoreDefaultMaterial}
          onPermanentlyDeleteCustomMaterial={permanentlyDeleteCustomItem}
        /> */}

        <DeletedMaterialsSection
          deletedMaterials={deletedCustomMaterials}
          onRestoreMaterial={restoreCustomItem}
          onPermanentlyDeleteMaterial={permanentlyDeleteCustomItem}
          onEditMaterial={openEditMaterialModal}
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