import React, { useState, useCallback } from "react";
import { toast } from "sonner";
import { Wrench, Info } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useTraceManagement } from "@/hooks/useTraceManagement";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import ProjectTabs from "@/components/project/ProjectTabs"; // Importar o novo componente ProjectTabs

const ProjectPage: React.FC = () => {
  const { user } = useAuth();
  const calculatorState = useCalculatorState();
  const { saveTraceToSupabase, fetchUserData, savedTraces } = calculatorState;
  const { deleteSavedTrace, clearAllSavedTraces, setTraceAsDefault } = useTraceManagement(calculatorState);

  const [isInfoModalOpen, setIsInfoModalOpen] = useState<boolean>(false);

  // A lógica de estado para projectName, projectDate, formSize, observations e editingTraceId
  // será agora gerenciada dentro do componente ProjectTabs.
  // Aqui, ProjectPage apenas orquestra o ProjectTabs e o SavedTracesSection.

  // Para o modal de informações, precisaremos obter os dados do projeto ativo do ProjectTabs.
  // Por enquanto, o modal de informações será um placeholder ou precisará de uma forma de
  // acessar o estado do projeto ativo do ProjectTabs.
  // Para simplificar, vou remover o modal de informações por enquanto, ou deixá-lo com dados estáticos.
  // Ou, melhor, vou passar uma função para ProjectTabs que retorne o projeto ativo para o modal.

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


  return (
    <div className="min-h-screen flex flex-col items-center bg-background text-foreground p-6">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <header className="mb-8 flex flex-col sm:flex-row items-center justify-center relative">
          <Wrench className="h-20 w-20 text-primary mr-0 sm:mr-5 mb-4 sm:mb-0" />
          <div className="text-center">
            <h1 className="text-3xl font-bold text-primary">Gerenciamento de Projeto</h1>
            <p className="text-muted-foreground">Crie e armazene informações detalhadas sobre seus projetos.</p>
          </div>
          {/* O botão de informação agora precisará de uma forma de obter os dados do projeto ativo */}
          {/* Por enquanto, vou removê-lo ou deixá-lo como um placeholder */}
          {/* <Button
            variant="ghost"
            size="icon"
            className="absolute top-0 right-0 sm:right-5 text-muted-foreground hover:text-primary"
            onClick={() => setIsInfoModalOpen(true)}
            title="Informações do Projeto Atual"
          >
            <Info className="h-6 w-6" />
          </Button> */}
        </header>

        {/* O ProjectTabs agora gerencia a criação e edição de projetos */}
        <ProjectTabs
          savedTraces={savedTraces}
          onSaveTrace={saveTraceToSupabase}
          fetchUserData={fetchUserData}
        />

        {/* SavedTracesSection será movido para dentro de ProjectTabs para melhor integração */}
        {/* <div className="mt-8 mb-8">
          <SavedTracesSection
            savedTraces={savedTraces}
            onLoadTrace={handleLoadProject}
            onDeleteSavedTrace={deleteSavedTrace}
            onClearAllSavedTraces={clearAllSavedTraces}
            onSetAsDefault={setTraceAsDefault}
          />
        </div> */}

        <footer className="text-center text-muted-foreground text-sm mt-8">
          <p>© 2025 Archverso.3d - Soluções - 35 9 91362207</p>
          <p className="mt-1">Página de gerenciamento de projetos</p>
        </footer>
      </div>

      {/* O modal de informações precisaria ser atualizado para refletir o projeto ativo */}
      {/* Por enquanto, vou mantê-lo desativado ou com dados de exemplo */}
      {/* <Dialog open={isInfoModalOpen} onOpenChange={setIsInfoModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Detalhes do Projeto Atual</DialogTitle>
            <DialogDescription>
              Informações do projeto que está sendo editado ou criado.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-3 items-center gap-4">
              <span className="text-sm font-medium text-muted-foreground">Nome:</span>
              <span className="col-span-2 text-sm text-foreground">{activeProjectInfoForModal?.projectName || "Não especificado"}</span>
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <span className="text-sm font-medium text-muted-foreground">Data:</span>
              <span className="col-span-2 text-sm text-foreground">{activeProjectInfoForModal?.projectDate ? new Date(activeProjectInfoForModal.projectDate + 'T00:00:00').toLocaleDateString('pt-BR') : "Não especificado"}</span>
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <span className="text-sm font-medium text-muted-foreground">Tamanho da Forma:</span>
              <span className="col-span-2 text-sm text-foreground">{activeProjectInfoForModal?.formSize} L</span>
            </div>
            {activeProjectInfoForModal?.observations && (
              <div className="grid grid-cols-3 items-start gap-4">
                <span className="text-sm font-medium text-muted-foreground pt-1">Observações:</span>
                <span className="col-span-2 text-sm text-foreground whitespace-pre-wrap">{activeProjectInfoForModal.observations}</span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setIsInfoModalOpen(false)}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog> */}
    </div>
  );
};

export default ProjectPage;