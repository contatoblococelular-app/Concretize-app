import React from "react";
import MaterialEditor from "@/components/MaterialEditor";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useCalculatorState } from "@/hooks/useCalculatorState";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import DeletedMaterialsSection from "@/components/DeletedMaterialsSection"; // Import DeletedMaterialsSection

const MaterialEditorPage: React.FC = () => {
  const calculatorState = useCalculatorState();
  const materialActions = useMaterialActions(calculatorState);
  const materialModals = useMaterialModals(calculatorState, materialActions); // Pass materialActions here

  const { dataLoading, deletedCustomMaterials } = calculatorState; // Get deletedCustomMaterials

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
            <p className="text-muted-foreground">Edite seus materiais e funções para a calculadora de traço.</p>
          </div>
          <div className="w-auto sm:w-[150px]"></div> {/* Placeholder para alinhar o título */}
        </header>

        <MaterialEditor
          calculatorState={calculatorState}
          materialActions={materialActions}
          materialModals={materialModals}
        />

        {/* Seção de Materiais Excluídos - Adicionada aqui também */}
        <DeletedMaterialsSection
          deletedMaterials={deletedCustomMaterials}
          onRestoreMaterial={materialActions.restoreCustomItem}
          onPermanentlyDeleteMaterial={materialActions.permanentlyDeleteCustomItem}
        />

        <footer className="text-center text-muted-foreground text-sm mt-8">
          <p>© 2025 Archverso.3d - Soluções - 35 9 91362207</p>
          <p className="mt-1">Desenvolvido para cálculo de traços de concreto celular</p>
        </footer>
      </div>
    </div>
  );
};

export default MaterialEditorPage;