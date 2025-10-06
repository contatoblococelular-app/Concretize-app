import React, { useState, useCallback, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Plus, X, Save, AlertCircle } from "lucide-react";
import { ProjectTab } from "@/types/project";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import ProjectInfoForm from "./ProjectInfoForm";
import { SavedTrace } from "@/types/materials";
import { v4 as uuidv4 } from 'uuid';
import AppButton from "../AppButton";
import SavedTracesSection from "../calculator/SavedTracesSection"; // Adicionado: Importação do SavedTracesSection
import { useTraceManagement } from "@/hooks/useTraceManagement"; // Importar useTraceManagement

interface ProjectTabsProps {
  savedTraces: SavedTrace[];
  onSaveTrace: (trace: Omit<SavedTrace, 'created_at'> & { id?: string }) => Promise<any>;
  fetchUserData: () => Promise<void>;
}

const ProjectTabs: React.FC<ProjectTabsProps> = ({ savedTraces, onSaveTrace, fetchUserData }) => {
  const { user } = useAuth();
  const calculatorState = useCalculatorState();
  const {
    activeBasicMaterials,
    activeAggregates,
    activeAdditives,
    setProjectName,
    setProjectDate,
    setFormSize,
    setObservations,
    loadTrace, // Função loadTrace do CalculatorContext
    resetMaterialLibrary, // Função para resetar a biblioteca de materiais
  } = calculatorState;

  const { resetForm } = useTraceManagement(calculatorState); // Usar resetForm do useTraceManagement

  const [openTabs, setOpenTabs] = useState<ProjectTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string>("new-project-1"); // Default to a new project tab

  // Efeito para inicializar a primeira aba se não houver nenhuma
  useEffect(() => {
    if (openTabs.length === 0) {
      handleNewProject();
    }
  }, [openTabs.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // Função para criar uma nova aba de projeto
  const handleNewProject = useCallback(() => {
    const newTabId = uuidv4();
    const newProject: ProjectTab = {
      tabId: newTabId,
      projectId: null,
      projectName: "Novo Projeto",
      projectDate: new Date().toISOString().split("T")[0],
      formSize: 0,
      observations: "",
      isDirty: false,
    };
    setOpenTabs((prev) => [...prev, newProject]);
    setActiveTabId(newTabId);
    resetForm(); // Limpa os materiais ativos no CalculatorContext para a nova aba
    setProjectName(newProject.projectName);
    setProjectDate(newProject.projectDate);
    setFormSize(newProject.formSize);
    setObservations(newProject.observations);
  }, [resetForm, setProjectName, setProjectDate, setFormSize, setObservations]);

  // Função para fechar uma aba
  const handleCloseTab = useCallback((tabId: string) => {
    setOpenTabs((prev) => {
      const tabToClose = prev.find(tab => tab.tabId === tabId);
      if (tabToClose?.isDirty && !window.confirm("Você tem alterações não salvas. Deseja descartá-las?")) {
        return prev; // Não fecha se o usuário cancelar
      }

      const updatedTabs = prev.filter((tab) => tab.tabId !== tabId);
      if (updatedTabs.length === 0) {
        // Se não houver mais abas, cria uma nova aba padrão
        handleNewProject();
        return []; // Limpa as abas atuais para acionar o useEffect
      } else if (activeTabId === tabId) {
        // Se a aba fechada era a ativa, ativa a próxima aba disponível
        const currentIndex = prev.findIndex(tab => tab.tabId === tabId);
        const newActiveIndex = currentIndex === 0 ? 0 : currentIndex - 1;
        setActiveTabId(updatedTabs[newActiveIndex]?.tabId || updatedTabs[0].tabId);
      }
      return updatedTabs;
    });
  }, [activeTabId, handleNewProject]);

  // Função para mudar a aba ativa
  const handleTabChange = useCallback((value: string) => {
    setActiveTabId(value);
    const newActiveTab = openTabs.find(tab => tab.tabId === value);
    if (newActiveTab) {
      if (newActiveTab.projectId) {
        // Se a aba tem um projectId, carrega o traço salvo correspondente
        const traceToLoad = savedTraces.find(trace => trace.id === newActiveTab.projectId);
        if (traceToLoad) {
          loadTrace(traceToLoad);
        } else {
          // Se o projeto salvo não for encontrado, reseta o formulário
          resetForm();
          toast.error("Projeto salvo não encontrado. Formulário resetado.");
        }
      } else {
        // Se é uma nova aba de projeto, reseta o formulário
        resetForm();
      }
      // Atualiza os campos do formulário com os dados da nova aba
      setProjectName(newActiveTab.projectName);
      setProjectDate(newActiveTab.projectDate);
      setFormSize(newActiveTab.formSize);
      setObservations(newActiveTab.observations);
    }
  }, [openTabs, savedTraces, loadTrace, resetForm, setProjectName, setProjectDate, setFormSize, setObservations]);

  // Função para lidar com mudanças nos campos do formulário do projeto
  const handleProjectFormChange = useCallback((tabId: string, field: keyof ProjectTab, value: any) => {
    setOpenTabs((prev) =>
      prev.map((tab) =>
        tab.tabId === tabId ? { ...tab, [field]: value, isDirty: true } : tab
      )
    );
    // Também atualiza o CalculatorContext para refletir as mudanças no projeto ativo
    if (tabId === activeTabId) {
      if (field === "projectName") setProjectName(value);
      if (field === "projectDate") setProjectDate(value);
      if (field === "formSize") setFormSize(value);
      if (field === "observations") setObservations(value);
    }
  }, [activeTabId, setProjectName, setProjectDate, setFormSize, setObservations]);

  // Função para salvar o projeto ativo
  const handleSaveActiveProject = useCallback(async () => {
    if (!user?.id) {
      toast.error("Você precisa estar logado para salvar um projeto.");
      return;
    }

    const activeTab = openTabs.find((tab) => tab.tabId === activeTabId);
    if (!activeTab) {
      toast.error("Nenhum projeto ativo para salvar.");
      return;
    }
    if (!activeTab.projectName.trim()) {
      toast.error("Por favor, insira um nome para o projeto antes de salvar.");
      return;
    }

    const projectDataToSave = {
      id: activeTab.projectId,
      user_id: user.id,
      project_name: activeTab.projectName.trim(),
      project_date: activeTab.projectDate,
      form_size: activeTab.formSize,
      observations: activeTab.observations.trim(),
      basic_materials: activeBasicMaterials, // Inclui materiais ativos do CalculatorContext
      aggregates: activeAggregates,         // Inclui materiais ativos do CalculatorContext
      additives: activeAdditives,           // Inclui materiais ativos do CalculatorContext
    };

    try {
      const savedProject = await onSaveTrace(projectDataToSave);
      await fetchUserData(); // Atualiza os traços salvos no contexto

      setOpenTabs((prev) =>
        prev.map((tab) =>
          tab.tabId === activeTabId
            ? { ...tab, projectId: savedProject.id, isDirty: false }
            : tab
        )
      );
      toast.success(`Projeto "${activeTab.projectName}" salvo com sucesso!`);
    } catch (error: any) {
      console.error("Error saving project:", error.message);
      toast.error("Erro ao salvar projeto.");
    }
  }, [user?.id, activeTabId, openTabs, onSaveTrace, fetchUserData, activeBasicMaterials, activeAggregates, activeAdditives]);

  // Função para carregar um traço salvo em uma nova aba
  const handleLoadSavedTrace = useCallback((trace: SavedTrace) => {
    // Verifica se este traço já está aberto em uma aba
    const existingTab = openTabs.find(tab => tab.projectId === trace.id);
    if (existingTab) {
      setActiveTabId(existingTab.tabId);
      toast.info(`Alternando para o projeto "${trace.project_name}".`);
      return;
    }

    // Se não estiver aberto, cria uma nova aba para ele
    const newTabId = uuidv4();
    const loadedProject: ProjectTab = {
      tabId: newTabId,
      projectId: trace.id,
      projectName: trace.project_name,
      projectDate: trace.project_date,
      formSize: trace.form_size,
      observations: trace.observations || "",
      isDirty: false, // Projetos carregados não estão sujos inicialmente
    };
    setOpenTabs((prev) => [...prev, loadedProject]);
    setActiveTabId(newTabId);
    loadTrace(trace); // Carrega os materiais do traço no CalculatorContext
    // Atualiza os campos do formulário com os dados do traço carregado
    setProjectName(trace.project_name);
    setProjectDate(trace.project_date);
    setFormSize(trace.form_size);
    setObservations(trace.observations || "");
    toast.success(`Projeto "${trace.project_name}" carregado em uma nova aba.`);
  }, [openTabs, loadTrace, setProjectName, setProjectDate, setFormSize, setObservations]);

  // Efeito para atualizar as abas quando savedTraces do contexto mudam (ex: após salvar/excluir)
  useEffect(() => {
    setOpenTabs(prevTabs => {
      return prevTabs.map(tab => {
        if (tab.projectId) {
          const matchingSavedTrace = savedTraces.find(st => st.id === tab.projectId);
          if (matchingSavedTrace) {
            // Atualiza nome/data da aba se mudou em savedTraces, mas preserva o estado dirty
            return {
              ...tab,
              projectName: matchingSavedTrace.project_name,
              projectDate: matchingSavedTrace.project_date,
              formSize: matchingSavedTrace.form_size,
              observations: matchingSavedTrace.observations || "",
              // isDirty é preservado
            };
          } else {
            // Se um projeto salvo foi excluído, converte-o para um novo projeto, dirty
            return {
              ...tab,
              projectId: null,
              isDirty: true, // Agora é um novo projeto não salvo
              projectName: `${tab.projectName} (Excluído)`,
            };
          }
        }
        return tab;
      }).filter(tab => {
        return true;
      });
    });
  }, [savedTraces]);


  const activeTab = openTabs.find((tab) => tab.tabId === activeTabId);

  return (
    <div className="bg-card rounded-lg shadow-md p-6 border border-border mb-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-primary text-center sm:text-left">
          Gerenciamento de Projetos
        </h2>
        <div className="flex gap-2">
          <AppButton onClick={handleNewProject} className="flex items-center text-sm h-9">
            <Plus className="mr-1 h-4 w-4" /> Nova Aba
          </AppButton>
          <AppButton onClick={handleSaveActiveProject} className="flex items-center text-sm h-9">
            <Save className="mr-1 h-4 w-4" /> Salvar Aba
          </AppButton>
        </div>
      </div>

      <Tabs value={activeTabId} onValueChange={handleTabChange} className="w-full">
        <TabsList className="flex flex-wrap h-auto p-1 bg-muted justify-start overflow-x-auto">
          {openTabs.map((tab) => (
            <TabsTrigger
              key={tab.tabId}
              value={tab.tabId}
              className="relative group data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm px-3 py-1.5 text-sm rounded-md mr-1 mb-1"
            >
              <span className="flex items-center">
                {tab.projectName}
                {tab.isDirty && (
                  <AlertCircle className="h-3 w-3 ml-1 text-yellow-400" title="Alterações não salvas" />
                )}
              </span>
              {openTabs.length > 1 && ( // Only show close button if more than one tab
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive/80 text-white hover:bg-destructive opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  onClick={(e) => {
                    e.stopPropagation(); // Prevent tab change when closing
                    handleCloseTab(tab.tabId);
                  }}
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {openTabs.map((tab) => (
          <TabsContent key={tab.tabId} value={tab.tabId} className="mt-4">
            {activeTab && activeTab.tabId === tab.tabId && (
              <ProjectInfoForm
                projectName={activeTab.projectName}
                setProjectName={(name) => handleProjectFormChange(activeTab.tabId, "projectName", name)}
                projectDate={activeTab.projectDate}
                setProjectDate={(date) => handleProjectFormChange(activeTab.tabId, "projectDate", date)}
                formSize={activeTab.formSize}
                setFormSize={(size) => handleProjectFormChange(activeTab.tabId, "formSize", size)}
                massaBaseTotal={0} // Not used in this form, placeholder
                observations={activeTab.observations}
                setObservations={(obs) => handleProjectFormChange(activeTab.tabId, "observations", obs)}
                onSave={handleSaveActiveProject} // Save button for the active tab
              />
            )}
          </TabsContent>
        ))}
      </Tabs>
      {/* Pass handleLoadSavedTrace to SavedTracesSection */}
      <SavedTracesSection
        savedTraces={savedTraces}
        onLoadTrace={handleLoadSavedTrace}
        onDeleteSavedTrace={(id) => { /* Implement delete logic if needed */ }}
        onClearAllSavedTraces={() => { /* Implement clear all logic if needed */ }}
        onSetAsDefault={() => { /* Implement set as default logic if needed */ }}
      />
    </div>
  );
};

export default ProjectTabs;