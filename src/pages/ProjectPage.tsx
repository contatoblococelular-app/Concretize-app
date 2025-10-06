import React, { useState } from "react";
import ProjectInfoForm from "@/components/project/ProjectInfoForm";
import { toast } from "sonner";
import { Wrench, Info } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

const ProjectPage: React.FC = () => {
  const { user } = useAuth();
  const { saveTraceToSupabase, fetchUserData } = useCalculatorState();

  const [projectName, setProjectName] = useState<string>("");
  const [projectDate, setProjectDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [formSize, setFormSize] = useState<number>(0);
  const [observations, setObservations] = useState<string>("");
  const [massaBaseTotal, setMassaBaseTotal] = useState<number>(0); // Placeholder for now, as this page doesn't calculate materials
  const [isInfoModalOpen, setIsInfoModalOpen] = useState<boolean>(false);

  const handleSaveProject = async () => {
    if (!user?.id) {
      toast.error("Você precisa estar logado para salvar um projeto.");
      return;
    }
    if (!projectName.trim()) {
      toast.error("Por favor, insira um nome para o projeto.");
      return;
    }

    const projectDataToSave = {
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
      toast.success("Projeto salvo com sucesso!");
      // Optionally clear form or load the newly saved project
      setProjectName("");
      setProjectDate(new Date().toISOString().split("T")[0]);
      setFormSize(0);
      setObservations("");
    } catch (error: any) {
      console.error("Error saving project:", error.message);
      toast.error("Erro ao salvar projeto.");
    }
  };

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
            title="Informações do Projeto"
          >
            <Info className="h-6 w-6" />
          </Button>
        </header>

        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <h2 className="text-xl font-semibold text-primary mb-4 text-center sm:text-left">Informações do Projeto</h2>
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

        <footer className="text-center text-muted-foreground text-sm mt-8">
          <p>© 2025 Archverso.3d - Soluções - 35 9 91362207</p>
          <p className="mt-1">Página de gerenciamento de projetos</p>
        </footer>
      </div>

      <Dialog open={isInfoModalOpen} onOpenChange={setIsInfoModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Detalhes do Projeto</DialogTitle>
            <DialogDescription>
              Informações atuais do projeto que você está editando.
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
            <div className="grid grid-cols-3 items-center gap-4">
              <span className="text-sm font-medium text-muted-foreground">Massa Base Total:</span>
              <span className="col-span-2 text-sm text-foreground">{massaBaseTotal.toFixed(2)} kg</span>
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