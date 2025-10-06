import React, { useState, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { Wrench, Info } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useTraceManagement } from "@/hooks/useTraceManagement";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import ProjectTabs from "@/components/project/ProjectTabs";
import MaterialWall from "@/components/calculator/MaterialWall"; // Importar MaterialWall
import MaterialModals from "@/components/calculator/MaterialModals"; // Importar MaterialModals
import DeletedMaterialsModal from "@/components/calculator/modals/DeletedMaterialsModal"; // Importar DeletedMaterialsModal
import { useMaterialActions } from "@/hooks/useMaterialActions"; // Importar useMaterialActions
import { useMaterialModals } from "@/hooks/useMaterialModals"; // Importar useMaterialModals

const ProjectPage: React.FC = () => {
  const { user } = useAuth();
  const calculatorState = useCalculatorState();
  const materialActions = useMaterialActions(calculatorState); // Inicializar useMaterialActions
  const materialModals = useMaterialModals(calculatorState, materialActions); // Inicializar useMaterialModals

  const { saveTraceToSupabase, fetchUserData, savedTraces, allUserCustomMaterials, userId } = calculatorState;
  const { deleteSavedTrace, clearAllSavedTraces, setTraceAsDefault } = useTraceManagement(calculatorState);

  const [isInfoModalOpen, setIsInfoModalOpen] = useState<boolean>(false);
  const [isDeletedMaterialsModalOpen, setIsDeletedMaterialsModalOpen] = useState(false);

  const [activeProjectInfoForModal, setActiveProjectInfoForModal] = useState<{
    projectName: string;
    projectDate: string;
    formSize: number;
    observations: string;
  } | null>(null);

  const handleOpenInfoModal = useCallback((projectInfo: {
    projectName: string;
    projectDate: string;
    formSize: number;
    observations: string;
  }) => {
    setActiveProjectInfoForModal(projectInfo);
    setIsInfoModalOpen(true);
  }, []);

  // Para a MaterialWall na ProjectPage, não há materiais "ativos" no sentido de um cálculo de traço.
  // Então, passamos um Set vazio para activeMaterialIds.
  const emptyActiveMaterialIds = useMemo(() => new Set<string>(), []);

  return (
    <div className="min-h-screen flex flex-col items-center bg-background text-foreground p-6">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <header className="mb-8 flex flex-col sm:flex-row items-center justify-center relative">
          <Wrench className="h-20 w-20 text-primary mr-0 sm:mr-5 mb-4 sm:mb-0" />
          <div className="text-center">
            <h1 className="text-3xl font-bold text-primary">Gerenciamento de Projeto</h1>
            <p className="text-muted-foreground">Crie e armazene informações detalhadas sobre seus projetos.</p>
          </div>
        </header>

        <ProjectTabs
          savedTraces={savedTraces}
          onSaveTrace={saveTraceToSupabase}
          fetchUserData={fetchUserData}
        />

        {/* Nova seção para exibir todos os materiais da biblioteca */}
        <div className="mt-8 mb-8">
          <MaterialWall
            allUserCustomMaterials={allUserCustomMaterials}
            activeMaterialIds={emptyActiveMaterialIds} // Não há materiais ativos na ProjectPage
            onToggleMaterial={() => toast.info("Selecione materiais na Calculadora para adicioná-los a um traço.")} // Ação desabilitada/informativa
            onOpenEditMaterialModal={materialModals.openEditMaterialModal}
            onAddCustomMaterial={materialModals.handleAddCustomMaterialToCategory}
            onDeselectAll={() => toast.info("Esta página não gerencia materiais ativos para cálculo.")} // Ação desabilitada/informativa
            onOpenDeletedMaterialsModal={() => setIsDeletedMaterialsModalOpen(true)}
            userId={userId}
          />
        </div>

        <footer className="text-center text-muted-foreground text-sm mt-8">
          <p>© 2025 Archverso.3d - Soluções - 35 9 91362207</p>
          <p className="mt-1">Página de gerenciamento de projetos</p>
        </footer>
      </div>

      {/* Modais de gerenciamento de materiais */}
      <MaterialModals modalState={materialModals} calculatorState={calculatorState} materialActions={materialActions} />
      <DeletedMaterialsModal isOpen={isDeletedMaterialsModalOpen} onClose={() => setIsDeletedMaterialsModalOpen(false)} />
    </div>
  );
};

export default ProjectPage;