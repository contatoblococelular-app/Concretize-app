import React, { useState, useCallback } from "react";
import ProjectInfoForm from "@/components/project/ProjectInfoForm";
import { toast } from "sonner";
import { Wrench, Info, PlusCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useTraceManagement } from "@/hooks/useTraceManagement";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import SavedTracesSection from "@/components/calculator/SavedTracesSection";
import AppButton from "@/components/AppButton";

const ProjectPage: React.FC = () => {
  const { user } = useAuth();
  const calculatorState = useCalculatorState();
  const { saveTraceToSupabase, fetchUserData, savedTraces } = calculatorState;
  const { deleteSavedTrace, clearAllSavedTraces, setTraceAsDefault } = useTraceManagement(calculatorState);

  const [projectName, setProjectName] = useState<string>("");
  const [projectDate, setProjectDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [formSize, setFormSize] = useState<number>(0);
  const [observations, setObservations] = useState<string>("");
  const [massaBaseTotal, setMassaBaseTotal] = useState<number>(0); // Placeholder for now, as this page doesn't calculate materials
  const [isInfoModalOpen, setIsInfoModalOpen] = useState<boolean>(false);
  const [editingTraceId, setEditingTraceId] = useState<string | null>(null); // New state for editing

  const handleSaveProject = useCallback(async () => {
    if (!user?.id) {
      toast.error("Você precisa estar logado para salvar um projeto.");
      return;
    }
    if (!projectName.trim()) {
      toast.error("Por favor, insira um nome para o projeto.");
      return;
    }

    const projectDataToSave = {
      id: editingTraceId, // Pass ID if editing, otherwise it's new
      user_id: user.id,
      project_name: projectName.trim(),
      project_date: projectDate,
      form_size: formSize,
      observations: observations.trim(),
      basic_materials: [], // This page only manages project info, not materials
      aggregates: [],
      additives: [],
    };

    try {
      await saveTraceToSupabase(projectDataToSave);
      await fetchUserData(); // Refresh saved traces in context
      toast.success(`Projeto "${projectName}" salvo com sucesso!`);
      handleNewProject(); // Clear form after saving
    } catch (error: any) {
      console.error("Error saving project:", error.message);
      toast.error("Erro ao salvar projeto.");
    }
  }, [user?.id, projectName, projectDate, formSize, observations, editingTraceId, saveTraceToSupabase, fetchUserData]);

  const handleLoadProject = useCallback((trace: any) => {
    setProjectName(trace.project_name);
    setProjectDate(trace.project_date);
    setFormSize(trace.form_size);
    setObservations(trace.observations || "");
    setEditingTraceId(trace.id);
    setMassaBaseTotal(0); // Reset placeholder for massaBaseTotal
    toast.info(`Projeto "${trace.project_name}" carregado para edição.`);
  }, []);

  const handleNewProject = useCallback(() => {
    setProjectName("");
    setProjectDate(new Date().toISOString().split("T")[0]);
    setFormSize(0);
    setObservations("");
    setMassaBaseTotal(0);
    setEditingTraceId(null);
    toast.info("Formulário limpo para um novo projeto.");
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
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-0 right-0 sm:right-5 text-muted-foreground hover:text-primary"
            onClick={() => setIsInfoModalOpen(true)}
            title="Informações do Projeto Atual"
          >
            <Info className="h-6 w-6" />
          </Button>
        </header>

        <div className="bg-card rounded-lg shadow-md p-6 border border-border mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-primary text-center sm:text-left">
              {editingTraceId ? `Editando Projeto: ${projectName}` : "Novo Projeto"}
            </h2>
            <AppButton onClick={handleNewProject} className="flex items-center text-sm h-9">
              <PlusCircle className="mr-1 h-4 w-4" /> Novo Projeto
            </AppButton>
          </div>
          <ProjectInfoForm
            projectName={projectName}
            setProjectName={setProjectName}
            projectDate={projectDate}
            setProjectDate={setProjectDate}
            formSize={formSize}
            setFormSize={setFormSize}
            massaBaseTotal={massaBaseTotal}
            observations={observations}
            setObservations={setObservations}
            onSave={handleSaveProject}
          />
        </div>

        <div className="mt-8 mb-8">
          <SavedTracesSection
            savedTraces={savedTraces}
            onLoadTrace={handleLoadProject}
            onDeleteSavedTrace={deleteSavedTrace}
            onClearAllSavedTraces={clearAllSavedTraces}
            onSetAsDefault={setTraceAsDefault}
          />
        </div>

        <footer className="text-center text-muted-foreground text-sm mt-8">
          <p>© 2025 Archverso.3d - Soluções - 35 9 91362207</p>
          <p className="mt-1">Página de gerenciamento de projetos</p>
        </footer>
      </div>

      <Dialog open={isInfoModalOpen} onOpenChange={setIsInfoModalOpen}>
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
              <span className="col-span-2 text-sm text-foreground">{projectName || "Não especificado"}</span>
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <span className="text-sm font-medium text-muted-foreground">Data:</span>
              <span className="col-span-2 text-sm text-foreground">{new Date(projectDate + 'T00:00:00').toLocaleDateString('pt-BR')}</span>
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <span className="text-sm font-medium text-muted-foreground">Tamanho da Forma:</span>
              <span className="col-span-2 text-sm text-foreground">{formSize} L</span>
            </div>
            {observations && (
              <div className="grid grid-cols-3 items-start gap-4">
                <span className="text-sm font-medium text-muted-foreground pt-1">Observações:</span>
                <span className="col-span-2 text-sm text-foreground whitespace-pre-wrap">{observations}</span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setIsInfoModalOpen(false)}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProjectPage;