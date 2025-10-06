import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import AppButton from "@/components/AppButton";
import { SavedTrace } from "@/types/materials"; // Importar o tipo SavedTrace
import { FolderOpen } from "lucide-react"; // Ícone para carregar projeto

interface ProjectInfoFormProps {
  projectName: string;
  setProjectName: (name: string) => void;
  projectDate: string;
  setProjectDate: (date: string) => void;
  formSize: number;
  setFormSize: (size: number) => void;
  massaBaseTotal: number; // Read-only
  observations: string;
  setObservations: (obs: string) => void;
  onSave: () => void;
  savedTraces: SavedTrace[]; // Nova prop para os traços salvos
  onLoadTrace: (trace: SavedTrace) => void; // Nova prop para carregar um traço
}

const ProjectInfoForm: React.FC<ProjectInfoFormProps> = ({
  projectName, setProjectName,
  projectDate, setProjectDate,
  formSize, setFormSize,
  massaBaseTotal,
  observations, setObservations,
  onSave,
  savedTraces,
  onLoadTrace,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="col-span-full sm:col-span-2 lg:col-span-2">
        <Label htmlFor="projectName" className="block text-sm font-medium text-foreground mb-1">Nome do Projeto</Label>
        <Input
          type="text"
          id="projectName"
          className="w-full"
          placeholder="Ex: Concreto para Parede"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
        />
      </div>
      <div>
        <Label htmlFor="projectDate" className="block text-sm font-medium text-foreground mb-1">Data</Label>
        <Input
          type="date"
          id="projectDate"
          className="w-full"
          value={projectDate}
          onChange={(e) => setProjectDate(e.target.value)}
        />
      </div>
      <div>
        <Label htmlFor="formSize" className="block text-sm font-medium text-foreground mb-1">Tamanho da Forma (L)</Label>
        <Input
          type="number"
          id="formSize"
          className="w-full"
          value={formSize}
          min="0"
          step="0.1"
          onChange={(e) => setFormSize(parseFloat(e.target.value) || 0)}
        />
      </div>
      <div className="col-span-full">
        <Label htmlFor="observations" className="block text-sm font-medium text-foreground mb-1">Observações</Label>
        <Textarea
          id="observations"
          className="w-full min-h-[80px]"
          placeholder="Adicione quaisquer observações relevantes sobre o projeto..."
          value={observations}
          onChange={(e) => setObservations(e.target.value)}
        />
      </div>
      
      {/* Nova seção para exibir projetos salvos como botões */}
      {savedTraces.length > 0 && (
        <div className="col-span-full mt-4">
          <Label className="block text-sm font-medium text-foreground mb-2">Projetos Salvos</Label>
          <div className="flex flex-wrap gap-2">
            {savedTraces.map((trace) => (
              <Button
                key={trace.id}
                variant="outline"
                size="sm"
                className="flex items-center gap-1"
                onClick={() => onLoadTrace(trace)}
              >
                <FolderOpen className="h-3 w-3" />
                {trace.project_name}
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="col-span-full flex justify-end mt-4">
        <AppButton onClick={onSave}>
          Salvar Projeto
        </AppButton>
      </div>
    </div>
  );
};

export default ProjectInfoForm;