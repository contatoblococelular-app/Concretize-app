import React, { useState } from "react";
import ProjectInfoForm from "@/components/project/ProjectInfoForm";
import { toast } from "sonner";
import { Wrench } from "lucide-react";

const ProjectPage: React.FC = () => {
  const [projectName, setProjectName] = useState<string>("");
  const [projectDate, setProjectDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [formSize, setFormSize] = useState<number>(0);
  const [observations, setObservations] = useState<string>("");
  const [massaBaseTotal, setMassaBaseTotal] = useState<number>(0); // Placeholder for now

  const handleSaveProject = () => {
    console.log("Saving Project:", {
      projectName,
      projectDate,
      formSize,
      massaBaseTotal,
      observations,
    });
    toast.success("Dados do projeto salvos (apenas no console por enquanto)!");
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-background text-foreground p-6">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <header className="mb-8 flex flex-col sm:flex-row items-center justify-center">
          <Wrench className="h-20 w-20 text-primary mr-0 sm:mr-5 mb-4 sm:mb-0" />
          <div className="text-center">
            <h1 className="text-3xl font-bold text-primary">Gerenciamento de Projeto</h1>
            <p className="text-muted-foreground">Crie e armazene informações detalhadas sobre seus projetos.</p>
          </div>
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
    </div>
  );
};

export default ProjectPage;