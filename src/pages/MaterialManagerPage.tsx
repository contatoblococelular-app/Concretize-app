import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, SquarePlus } from "lucide-react";
import { useCalculatorState } from "@/contexts/CalculatorContext"; // Updated import
import { useMaterialActions } from "@/hooks/useMaterialActions";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import FunctionLegend from "@/components/calculator/FunctionLegend";
import MaterialTable from "@/components/MaterialTable";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { Material, CustomMaterial } from "@/types/materials";
import MaterialModals from "@/components/calculator/MaterialModals"; // Importação explícita do componente MaterialModals

const MaterialManagerPage: React.FC = () => {
  const calculatorState = useCalculatorState(); // Now from context
  const materialActions = useMaterialActions(calculatorState);
  const materialModals = useMaterialModals(calculatorState, materialActions);

  const { dataLoading, availableFunctions, allUserCustomMaterials, fetchUserData } = calculatorState; // Added fetchUserData
  const { softDeleteCustomItem, restoreCustomItem, permanentlyDeleteCustomItem } = materialActions;
  const { openEditMaterialModal, handleAddCustomMaterialToCategory } = materialModals;

  // Combine default materials and user's custom materials for the table
  const combinedMaterials: (Material | CustomMaterial)[] = React.useMemo(() => {
    const customMaterialMap = new Map<string, CustomMaterial>();
    allUserCustomMaterials.forEach(m => customMaterialMap.set(m.id, m));

    const materialsToDisplay: (Material | CustomMaterial)[] = [];

    // Add default materials, unless a custom material with the same ID exists
    allDefaultMaterials.forEach(defaultMat => {
      if (!customMaterialMap.has(defaultMat.id)) {
        materialsToDisplay.push(defaultMat);
      }
    });

    // Add all custom materials (including soft-deleted ones)
    allUserCustomMaterials.forEach(customMat => {
      materialsToDisplay.push(customMat);
    });

    // Sort materials for consistent display
    return materialsToDisplay.sort((a, b) => a.name.localeCompare(b.name));
  }, [allUserCustomMaterials]);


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
        <header className="mb-8 flex flex-col sm:flex-row items-center justify-between">
          <Link to="/calculator" className="mb-4 sm:mb-0">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para Calculadora
            </Button>
          </Link>
          <div className="text-center flex-grow">
            <h1 className="text-3xl font-bold text-primary">Gerenciar Materiais e Funções</h1>
            <p className="text-muted-foreground">Crie, edite e organize seus materiais para a calculadora de traço.</p>
          </div>
          <div className="w-auto sm:w-[150px] flex justify-end">
            <Button variant="outline" className="px-3 py-1 text-sm" onClick={() => handleAddCustomMaterialToCategory('materiaisBasicos')}>
              <SquarePlus className="h-3 w-3 mr-1" /> Adicionar Novo Material
            </Button>
          </div>
        </header>

        <MaterialTable
          allMaterials={combinedMaterials}
          onEdit={openEditMaterialModal}
          onRemove={softDeleteCustomItem}
          onRestore={restoreCustomItem}
          onPermanentlyDelete={permanentlyDeleteCustomItem}
        />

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

export default MaterialManagerPage;