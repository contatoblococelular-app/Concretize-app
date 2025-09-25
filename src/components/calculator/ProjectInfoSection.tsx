import React from "react";
import { Link, useNavigate } from "react-router-dom";
import AppButton from "@/components/AppButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Redo, FileText, Save, Settings } from "lucide-react";
import { useCalculatorState } from "@/hooks/useCalculatorState";

interface ProjectInfoSectionProps {
  projectName: string;
  setProjectName: (name: string) => void;
  projectDate: string;
  setProjectDate: (date: string) => void;
  formSize: number;
  setFormSize: (size: number) => void;
  massaBaseTotal: number;
  resetForm: () => void;
  saveTrace: () => void;
  generatePDF: () => void;
}

const ProjectInfoSection: React.FC<ProjectInfoSectionProps> = ({
  projectName, setProjectName,
  projectDate, setProjectDate,
  formSize, setFormSize,
  massaBaseTotal,
  resetForm,
  saveTrace,
  generatePDF,
}) => {
  return (
    <div className="bg-card rounded-lg shadow-md p-6 mb-8 border border-border">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-primary mb-4 sm:mb-0">Informações do Projeto</h2>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={resetForm} className="flex items-center text-sm">
            <Redo className="mr-1 h-4 w-4" /> Resetar
          </Button>
          <AppButton onClick={saveTrace} className="flex items-center text-sm">
            <Save className="mr-1 h-4 w-4" /> Salvar Traço
          </AppButton>
          <AppButton onClick={generatePDF} className="flex items-center text-sm">
            <FileText className="mr-1 h-4 w-4" /> Gerar PDF
          </AppButton>
          <Link to="/material-editor">
            <Button variant="outline" className="flex items-center text-sm">
              <Settings className="mr-1 h-4 w-4" /> Gerenciar Materiais
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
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
      </div>
    </div>
  );
};

export default ProjectInfoSection;