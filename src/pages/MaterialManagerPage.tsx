import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, SquarePlus, RefreshCw } from "lucide-react";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import FunctionLegend from "@/components/calculator/FunctionLegend";
import MaterialTable from "@/components/MaterialTable";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { Material, CustomMaterial } from "@/types/materials";
import MaterialModals from "@/components/calculator/MaterialModals";
import { toast } from "sonner";

const MaterialManagerPage: React.FC = () => {
  const calculatorState = useCalculatorState();
  const materialActions = useMaterialActions(calculatorState);
  const materialModals = useMaterialModals(calculatorState, materialActions);

  const { dataLoading, availableFunctions, allUserCustomMaterials, resetMaterialLibrary } = calculatorState;
  const { permanentlyDeleteItem } = materialActions; // This now expects (id, type)
  const { openEditMaterialModal, handleAddCustomMaterialToCategory } = materialModals;

  const combinedMaterials: (Material | CustomMaterial)[] = React.useMemo(() => {
    const customMaterialMap = new Map<string, CustomMaterial>();
    allUserCustomMaterials.forEach(m => customMaterialMap.set(m.id, m));

    const materialsToDisplay: (Material | CustomMaterial)[] = [];

    allDefaultMaterials.forEach(defaultMat => {
      if (customMaterialMap.has(defaultMat.id)) {
        const customVersion = customMaterialMap.get(defaultMat.id)!;
        if (!customVersion.is_deleted) {
          materialsToDisplay.push({ ...customVersion, isDefault: false });
        }
      } else {
        materialsToDisplay.push(defaultMat);
      }
    });

    allUserCustomMaterials.forEach(customMat => {
      if (!allDefaultMaterials.some(defaultMat => defaultMat.id === customMat.id)) {
        materialsToDisplay.push(customMat);
      }
    });

    return materialsToDisplay.sort((a, b) => a.name.localeCompare(b.name));
  }, [allUserCustomMaterials]);

  const handleResetLibrary = () => {
    if (window.confirm("Tem certeza que deseja resetar sua biblioteca? Todas as suas personalizações (edições, adições e exclusões) serão perdidas e os materiais padrão serão restaurados.")) {
      resetMaterialLibrary();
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
        <header className="mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link to="/calculator">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
            </Button>
          </Link>
          <div className="text-center flex-grow">
            <h1 className="text-3xl font-bold text-primary">Gerenciar Materiais</h1>
            <p className="text-muted-foreground">Crie, edite e organize seus materiais para a calculadora.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="px-3 py-1 text-sm" onClick={() => handleAddCustomMaterialToCategory('materiaisBasicos')}>
              <SquarePlus className="h-3 w-3 mr-1" /> Adicionar
            </Button>
            <Button variant="destructive" className="px-3 py-1 text-sm" onClick={handleResetLibrary}>
              <RefreshCw className="h-3 w-3 mr-1" /> Resetar Biblioteca
            </Button>
          </div>
        </header>

        <MaterialTable
          allMaterials={combinedMaterials}
          onEdit={openEditMaterialModal}
          onPermanentlyDelete={(id, type) => permanentlyDeleteItem(id, type)} // Updated call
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