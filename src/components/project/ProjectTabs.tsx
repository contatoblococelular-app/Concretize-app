import React, { useState, useCallback, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Plus, X, Save, AlertCircle, BookOpen } from "lucide-react"; // Adicionado BookOpen para o ícone da biblioteca
import { ProjectTab } from "@/types/project";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import ProjectInfoForm from "./ProjectInfoForm";
import { SavedTrace } from "@/types/materials";
import { v4 as uuidv4 } from 'uuid';
import AppButton from "../AppButton";
import { useTraceManagement } from "@/hooks/useTraceManagement";
import { useNavigate } from "react-router-dom"; // Importar useNavigate

interface ProjectTabsProps {
  onSaveTrace: (trace: Omit<SavedTrace, 'created_at'> & { id?: string }) => Promise<any>;
  fetchUserData: () => Promise<void>;
}

const ProjectTabs: React.FC<ProjectTabsProps> = ({ onSaveTrace, fetchUserData }) => {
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
    projectId: currentProjectIdInState, // Obter o projectId do calculatorState
    projectName: currentProjectNameInState,
    projectDate: currentProjectDateInState,
    formSize: currentFormSizeInState,
    observations: currentObservationsInState,
    savedTraces, // <--- Obtendo savedTraces diretamente do calculatorState
  } = calculatorState;

  const { resetForm, loadTrace } = useTraceManagement(calculatorState); // useTraceManagement não retorna savedTraces

  const navigate = useNavigate(); // Inicializar useNavigate

  const [openTabs, setOpenTabs] = useState<ProjectTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string>("new-project-1");

  useEffect(() => {
    if (openTabs.length === 0) {
      handleNewProject();
    }
  }, [openTabs.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // Efeito para reagir a um projeto carregado externamente (ex: da Biblioteca)
  useEffect(() => {
    if (currentProjectIdInState) {
      const existingTab = openTabs.find(tab => tab.projectId === currentProjectIdInState);
      if (existingTab) {
        setActiveTabId(existingTab.tabId);
      } else {
        const newTabId = uuidv4();
        const loadedProject: ProjectTab = {
          tabId: newTabId,
          projectId: currentProjectIdInState,
          projectName: currentProjectNameInState,
          projectDate: currentProjectDateInState,
          formSize: currentFormSizeInState,
          observations: currentObservationsInState || "",
          isDirty: false,
        };
        setOpenTabs((prev) => [...prev, loadedProject]);
        setActiveTabId(newTabId);
        // Não precisa chamar loadTrace aqui, pois o calculatorState já está atualizado
      }
    }
  }, [currentProjectIdInState, currentProjectNameInState, currentProjectDateInState, currentFormSizeInState, currentObservationsInState, openTabs]); // eslint-disable-line react-hooks/exhaustive-deps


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
    resetForm();
    setProjectName(newProject.projectName);
    setProjectDate(newProject.projectDate);
    setFormSize(newProject.formSize);
    setObservations(newProject.observations);
  }, [resetForm, setProjectName, setProjectDate, setFormSize, setObservations]);

  const handleCloseTab = useCallback((tabId: string) => {
    setOpenTabs((prev) => {
      const tabToClose = prev.find(tab => tab.tabId === tabId);
      if (tabToClose?.isDirty && !window.confirm("Você tem alterações não salvas. Deseja descartá-las?")) {
        return prev;
      }

      const updatedTabs = prev.filter((tab) => tab.tabId !== tabId);
      if (updatedTabs.length === 0) {
        handleNewProject();
        return [];
      } else if (activeTabId === tabId) {
        const currentIndex = prev.findIndex(tab => tab.tabId === tabId);
        const newActiveIndex = currentIndex === 0 ? 0 : currentIndex - 1;
        setActiveTabId(updatedTabs[newActiveIndex]?.tabId || updatedTabs[0].tabId);
      }
      return updatedTabs;
    });
  }, [activeTabId, handleNewProject]);

  const handleTabChange = useCallback((value: string) => {
    setActiveTabId(value);
    const newActiveTab = openTabs.find(tab => tab.tabId === value);
    if (newActiveTab) {
      if (newActiveTab.projectId) {
        const traceToLoad = savedTraces?.find(trace => trace.id === newActiveTab.projectId); // Usar optional chaining
        if (traceToLoad) {
          loadTrace(traceToLoad);
        } else {
          resetForm();
          toast.error("Projeto salvo não encontrado. Formulário resetado.");
        }
      } else {
        resetForm();
      }
      setProjectName(newActiveTab.projectName);
      setProjectDate(newActiveTab.projectDate);
      setFormSize(newActiveTab.formSize);
      setObservations(newActiveTab.observations);
    }
  }, [openTabs, savedTraces, loadTrace, resetForm, setProjectName, setProjectDate, setFormSize, setObservations]);

  const handleProjectFormChange = useCallback((tabId: string, field: keyof ProjectTab, value: any) => {
    setOpenTabs((prev) =>
      prev.map((tab) =>
        tab.tabId === tabId ? { ...tab, [field]: value, isDirty: true } : tab
      )
    );
    if (tabId === activeTabId) {
      if (field === "projectName") setProjectName(value);
      if (field === "projectDate") setProjectDate(value);
      if (field === "formSize") setFormSize(value);
      if (field === "observations") setObservations(value);
    }
  }, [activeTabId, setProjectName, setProjectDate, setFormSize, setObservations]);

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
      basic_materials: activeBasicMaterials,
      aggregates: activeAggregates,
      additives: activeAdditives,
    };

    try {
      const savedProject = await onSaveTrace(projectDataToSave);
      await fetchUserData();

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

  useEffect(() => {
    setOpenTabs(prevTabs => {
      return prevTabs.map(tab => {
        if (tab.projectId) {
          const matchingSavedTrace = savedTraces?.find(st => st.id === tab.projectId); // Usar optional chaining
          if (matchingSavedTrace) {
            return {
              ...tab,
              projectName: matchingSavedTrace.project_name,
              projectDate: matchingSavedTrace.project_date,
              formSize: matchingSavedTrace.form_size,
              observations: matchingSavedTrace.observations || "",
            };
          } else {
            return {
              ...tab,
              projectId: null,
              isDirty: true,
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
          <AppButton onClick={() => navigate("/library")} className="flex items-center text-sm h-9">
            <BookOpen className="mr-1 h-4 w-4" /> Biblioteca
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
              {openTabs.length > 1 && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive/80 text-white hover:bg-destructive opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  onClick={(e) => {
                    e.stopPropagation();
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
                massaBaseTotal={0}
                observations={activeTab.observations}
                setObservations={(obs) => handleProjectFormChange(activeTab.tabId, "observations", obs)}
                onSave={handleSaveActiveProject}
                savedTraces={savedTraces || []} {/* Passando savedTraces para ProjectInfoForm */}
                onLoadTrace={loadTrace} {/* Passando loadTrace para ProjectInfoForm */}
              />
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default ProjectTabs;