import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import AppButton from "@/components/AppButton";
import { Save, Star, Redo } from "lucide-react";
import { SavedTrace } from "@/types/materials";
import { useTraceManagement } from "@/hooks/useTraceManagement";
import { useCalculatorState } from "@/contexts/CalculatorContext";

interface ProjectInfoFormProps {
  projectName: string;
  setProjectName: (name: string) => void;
  projectDate: string;
  setProjectDate: (date: string) => void;
  formSize: number;
  setFormSize: (size: number) => void;
  observations: string;
  setObservations: (obs: string) => void;
  massaBaseTotal: number;
  onSave: () => void;
  savedTraces: SavedTrace[];
  onLoadTrace: (trace: SavedTrace) => void;
}

const ProjectInfoForm: React.FC<ProjectInfoFormProps> = ({
  projectName, setProjectName,
  projectDate, setProjectDate,
  formSize, setFormSize,
  observations, setObservations,
  massaBaseTotal,
  onSave,
  savedTraces,
  onLoadTrace,
}) => {
  const calculatorState = useCalculatorState();
  const { resetForm, saveCurrentTraceAsDefault } = useTraceManagement();

  return (
    <div className="bg-card rounded-lg shadow-md p-6 border border-border">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-xl font-semibold text-primary text-center sm:text-left">Informações do Projeto</h2>
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="outline" onClick={resetForm} className="flex items-center text-sm h-9">
            <Redo className="mr-1 h-4 w-4" /> Resetar
          </Button>
          <Button variant="outline" onClick={saveCurrentTraceAsDefault} className="flex items-center text-sm h-9">
            <Star className="mr-1 h-4 w-4" /> Salvar Padrão
          </Button>
          <AppButton onClick={onSave} className="flex items-center text-sm h-9">
            <Save className="mr-1 h-4 w-4" /> Salvar Projeto
          </AppButton>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <Label htmlFor="nomeDoProjeto" className="block text-sm font-medium text-foreground mb-1">Nome do Projeto</Label>
          <Input
            type="text"
            id="nomeDoProjeto"
            className="w-full"
            placeholder="Ex: Concreto para Parede"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="dataProjeto" className="block text-sm font-medium text-foreground mb-1">Data</Label>
          <Input
            type="date"
            id="dataProjeto"
            className="w-full"
            value={projectDate}
            onChange={(e) => setProjectDate(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="tamanhoForma" className="block text-sm font-medium text-foreground mb-1">Tamanho da Forma (L)</Label>
          <Input
            type="number"
            id="tamanhoForma"
            className="w-full"
            value={formSize}
            min="0"
            step="0.1"
            onChange={(e) => setFormSize(parseFloat(e.target.value) || 0)}
          />
        </div>
        <div>
          <Label className="block text-sm font-medium text-foreground mb-1">Massa Base Total</Label>
          <Input type="text" value={`${massaBaseTotal.toFixed(2)} kg`} readOnly className="w-full bg-muted cursor-not-allowed text-foreground" />
        </div>
        <div className="lg:col-span-4">
          <Label htmlFor="observacoes" className="block text-sm font-medium text-foreground mb-1">Observações</Label>
          <Textarea
            id="observacoes"
            className="w-full min-h-[60px]"
            placeholder="Adicione quaisquer observações relevantes sobre o traço..."
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
};

export default ProjectInfoForm;