import React, { useState, useCallback, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Plus, X, Save, AlertCircle, BookOpen } from "lucide-react";
import { ProjectTab } from "@/types/project";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import ProjectInfoForm from "./ProjectInfoForm";
import { SavedTrace, Material } from "@/types/materials";
import { v4 as uuidv4 } from 'uuid';
import AppButton from "../AppButton";
import { useTraceManagement } from "@/hooks/useTraceManagement";
import { useNavigate } from "react-router-dom";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { useTraceData } from "@/hooks/data/useTraceData"; // Importar useTraceData

interface ProjectTabsProps {
  // onSaveTrace e fetchUserData não são mais passados como props, mas acessados via hooks
}

const LOCAL_STORAGE_KEY = "concretize_open_project_tabs";

const ProjectTabs: React.FC = () => {
  const { user } = useAuth();
  const calculatorState = useCalculatorState();
  const {
    projectId: currentProjectIdInContext,
    projectName: currentProjectNameInContext,
    projectDate: currentProjectDateInContext,
    formSize: currentFormSizeInContext,
    observations: currentObservationsInContext,
    activeBasicMaterials,
    activeAggregates,
    activeAdditives,
    setProjectId,
    setProjectName,
    setProjectDate,
    setFormSize,
    setObservations,
    setActiveBasicMaterials,
    setActiveAggregates,
    setActiveAdditives,
  } = calculatorState;

  const { resetForm } = useTraceManagement();
  const { savedTraces, fetchSavedTraces, saveTraceToSupabase } = useTraceData(user?.id || null); // Usar useTraceData
  const navigate = useNavigate();

  const [openTabs, setOpenTabs] = useState<ProjectTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string>("");

  // Load tabs from local storage on initial mount
  useEffect(() => {
    const storedTabs = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (storedTabs) {
      try {
        const parsedTabs: ProjectTab[] = JSON.parse(storedTabs);
        if (parsedTabs.length > 0) {
          setOpenTabs(parsedTabs);
          setActiveTabId(parsedTabs[0].tabId); // Activate the first tab
          // Load the first tab's data into context
          const firstTab = parsedTabs[0];
          setProjectId(firstTab.projectId);
          setProjectName(firstTab.projectName);
          setProjectDate(firstTab.projectDate);
          setFormSize(firstTab.formSize);
          setObservations(firstTab.observations);
          setActiveBasicMaterials(firstTab.basicMaterials);
          setActiveAggregates(firstTab.aggregates);
          setActiveAdditives(firstTab.additives);
        } else {
          handleNewProject();
        }
      } catch (e) {
        console.error("Failed to parse stored tabs from localStorage", e);
        handleNewProject();
      }
    } else {
      handleNewProject();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Save tabs to local storage whenever openTabs or activeTabId changes
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(openTabs));
  }, [openTabs]);

  // Fetch saved traces from Supabase when user changes or on mount
  useEffect(() => {
    if (user?.id) {
      fetchSavedTraces();
    } else {
      // Clear saved traces if user logs out
      // setSavedTraces([]); // This is handled internally by useTraceData
    }
  }, [user?.id, fetchSavedTraces]);

  // Effect to synchronize the context state with the active open tab
  useEffect(() => {
    const activeTab = openTabs.find(tab => tab.tabId === activeTabId);
    if (activeTab) {
      const isContextDifferent =
        activeTab.projectName !== currentProjectNameInContext ||
        activeTab.projectDate !== currentProjectDateInContext ||
        activeTab.formSize !== currentFormSizeInContext ||
        activeTab.observations !== currentObservationsInContext ||
        JSON.stringify(activeTab.basicMaterials) !== JSON.stringify(activeBasicMaterials) ||
        JSON.stringify(activeTab.aggregates) !== JSON.stringify(activeAggregates) ||
        JSON.stringify(activeTab.additives) !== JSON.stringify(activeAdditives);

      if (isContextDifferent) {
        setOpenTabs(prev => prev.map(tab =>
          tab.tabId === activeTabId
            ? {
                ...tab,
                projectName: currentProjectNameInContext,
                projectDate: currentProjectDateInContext,
                formSize: currentFormSizeInContext,
                observations: currentObservationsInContext || "",
                basicMaterials: activeBasicMaterials,
                aggregates: activeAggregates,
                additives: activeAdditives,
                isDirty: true,
              }
            : tab
        ));
      }
    }
  }, [
    currentProjectNameInContext, currentProjectDateInContext, currentFormSizeInContext, currentObservationsInContext,
    activeBasicMaterials, activeAggregates, activeAdditives,
    activeTabId, openTabs,
  ]);

  const handleNewProject = useCallback(() => {
    const newTabId = uuidv4();
    const newProject: ProjectTab = {
      tabId: newTabId,
      projectId: null,
      projectName: "Novo Projeto",
      projectDate: new Date().toISOString().split("T")[0],
      formSize: 21,
      observations: "",
      basicMaterials: [],
      aggregates: [],
      additives: [],
      isDirty: false,
    };
    setOpenTabs((prev) => [...prev, newProject]);
    setActiveTabId(newTabId);
    
    // Update context with new project data
    setProjectId(null);
    setProjectName(newProject.projectName);
    setProjectDate(newProject.projectDate);
    setFormSize(newProject.formSize);
    setObservations(newProject.observations);
    setActiveBasicMaterials([]);
    setActiveAggregates([]);
    setActiveAdditives([]);
    resetForm(); // Ensure calculator state is clean
  }, [resetForm, setProjectId, setProjectName, setProjectDate, setFormSize, setObservations, setActiveBasicMaterials, setActiveAggregates, setActiveAdditives]);

  const handleCloseTab = useCallback((tabId: string) => {
    setOpenTabs((prev) => {
      const tabToClose = prev.find(tab => tab.tabId === tabId);
      if (tabToClose?.isDirty && !window.confirm("Você tem alterações não salvas. Deseja descartá-las?")) {
        return prev;
      }

      const updatedTabs = prev.filter((tab) => tab.tabId !== tabId);
      if (updatedTabs.length === 0) {
        handleNewProject(); // Create a new empty tab if all are closed
        return []; // Return empty to trigger handleNewProject
      } else {
        if (activeTabId === tabId) {
          const currentIndex = prev.findIndex(tab => tab.tabId === tabId);
          const newActiveIndex = currentIndex === 0 ? 0 : currentIndex - 1;
          const newActiveTab = updatedTabs[newActiveIndex];
          setActiveTabId(newActiveTab?.tabId || "");
          
          // Load data of the new active tab into context
          if (newActiveTab) {
            setProjectId(newActiveTab.projectId);
            setProjectName(newActiveTab.projectName);
            setProjectDate(newActiveTab.projectDate);
            setFormSize(newActiveTab.formSize);
            setObservations(newActiveTab.observations);
            setActiveBasicMaterials(newActiveTab.basicMaterials);
            setActiveAggregates(newActiveTab.aggregates);
            setActiveAdditives(newActiveTab.additives);
          }
        }
      }
      return updatedTabs;
    });
  }, [activeTabId, handleNewProject, setProjectId, setProjectName, setProjectDate, setFormSize, setObservations, setActiveBasicMaterials, setActiveAggregates, setActiveAdditives]);

  const handleTabChange = useCallback((value: string) => {
    setActiveTabId(value);
    const newActiveTab = openTabs.find(tab => tab.tabId === value);
    if (newActiveTab) {
      // Update context with selected tab's data
      setProjectId(newActiveTab.projectId);
      setProjectName(newActiveTab.projectName);
      setProjectDate(newActiveTab.projectDate);
      setFormSize(newActiveTab.formSize);
      setObservations(newActiveTab.observations);
      setActiveBasicMaterials(newActiveTab.basicMaterials);
      setActiveAggregates(newActiveTab.aggregates);
      setActiveAdditives(newActiveTab.additives);
    }
  }, [openTabs, setProjectId, setProjectName, setProjectDate, setFormSize, setObservations, setActiveBasicMaterials, setActiveAggregates, setActiveAdditives]);

  const handleProjectFormChange = useCallback((tabId: string, field: keyof ProjectTab, value: any) => {
    setOpenTabs((prev) =>
      prev.map((tab) =>
        tab.tabId === tabId ? { ...tab, [field]: value, isDirty: true } : tab
      )
    );
    // Update context immediately to reflect changes in the form
    if (tabId === activeTabId) {
      if (field === "projectName") setProjectName(value);
      if (field === "projectDate") setProjectDate(value);
      if (field === "formSize") setFormSize(value);
      if (field === "observations") setObservations(value);
      // Materials are updated directly via CalculatorContext setters, not via ProjectInfoForm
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
    if (!currentProjectNameInContext.trim()) {
      toast.error("Por favor, insira um nome para o projeto antes de salvar.");
      return;
    }

    const projectDataToSave: Omit<SavedTrace, 'created_at'> & { id?: string } = {
      id: currentProjectIdInContext,
      user_id: user.id,
      project_name: currentProjectNameInContext.trim(),
      project_date: currentProjectDateInContext,
      form_size: currentFormSizeInContext,
      observations: currentObservationsInContext.trim(),
      basic_materials: activeBasicMaterials,
      aggregates: activeAggregates,
      additives: activeAdditives,
    };

    try {
      const savedProject = await saveTraceToSupabase(projectDataToSave);
      await fetchSavedTraces(); // Update the list of savedTraces

      setOpenTabs((prev) =>
        prev.map((tab) =>
          tab.tabId === activeTabId
            ? {
                ...tab,
                projectId: savedProject.id,
                projectName: savedProject.project_name,
                projectDate: savedProject.project_date,
                formSize: savedProject.form_size,
                observations: savedProject.observations || "",
                basicMaterials: savedProject.basic_materials,
                aggregates: savedProject.aggregates,
                additives: savedProject.additives,
                isDirty: false,
              }
            : tab
        )
      );
      setProjectId(savedProject.id); // Synchronize context projectId
      toast.success(`Projeto "${savedProject.project_name}" salvo com sucesso!`);
    } catch (error: any) {
      console.error("Error saving project:", error.message);
      toast.error("Erro ao salvar projeto.");
    }
  }, [
    user?.id, activeTabId, openTabs, saveTraceToSupabase, fetchSavedTraces,
    currentProjectIdInContext, currentProjectNameInContext, currentProjectDateInContext,
    currentFormSizeInContext, currentObservationsInContext,
    activeBasicMaterials, activeAggregates, activeAdditives, setProjectId
  ]);

  const handleLoadTrace = useCallback((trace: SavedTrace) => {
    const existingTab = openTabs.find(tab => tab.projectId === trace.id);
    if (existingTab) {
      setActiveTabId(existingTab.tabId);
      toast.info(`Projeto "${trace.project_name}" já está aberto.`);
    } else {
      const newTabId = uuidv4();
      const loadedProject: ProjectTab = {
        tabId: newTabId,
        projectId: trace.id,
        projectName: trace.project_name,
        projectDate: trace.project_date,
        formSize: trace.form_size,
        observations: trace.observations || "",
        basicMaterials: trace.basic_materials,
        aggregates: trace.aggregates,
        additives: trace.additives,
        isDirty: false,
      };
      setOpenTabs(prev => [...prev, loadedProject]);
      setActiveTabId(newTabId);
    }
    toast.success(`Projeto "${trace.project_name}" carregado.`);
  }, [openTabs]);

  // Effect to update open tabs when savedTraces changes (e.g., after deleting a project from Library)
  useEffect(() => {
    setOpenTabs(prevTabs => {
      return prevTabs.map(tab => {
        if (tab.projectId) {
          const matchingSavedTrace = savedTraces?.find(st => st.id === tab.projectId);
          if (!matchingSavedTrace) {
            // If a saved project was deleted, update the tab to reflect it's no longer saved
            return {
              ...tab,
              projectId: null,
              isDirty: true, // Mark as dirty because it's no longer synced with a saved project
              projectName: `${tab.projectName} (Não Salvo)`,
            };
          }
        }
        return tab;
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

      <TooltipProvider>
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
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <AlertCircle className="h-3 w-3 ml-1 text-yellow-400" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Alterações não salvas</p>
                      </TooltipContent>
                    </Tooltip>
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

          <TabsContent key={activeTabId} value={activeTabId} className="mt-4">
            {activeTab ? (
              <ProjectInfoForm
                projectName={currentProjectNameInContext} // Use context values for form
                setProjectName={(name) => handleProjectFormChange(activeTab.tabId, "projectName", name)}
                projectDate={currentProjectDateInContext}
                setProjectDate={(date) => handleProjectFormChange(activeTab.tabId, "projectDate", date)}
                formSize={currentFormSizeInContext}
                setFormSize={(size) => handleProjectFormChange(activeTab.tabId, "formSize", size)}
                massaBaseTotal={calculatorState.massaBaseTotal}
                observations={currentObservationsInContext}
                setObservations={(obs) => handleProjectFormChange(activeTab.tabId, "observations", obs)}
                onSave={handleSaveActiveProject}
                savedTraces={savedTraces || []}
                onLoadTrace={handleLoadTrace}
              />
            ) : (
              <div className="text-center text-muted-foreground py-8">
                Nenhuma aba ativa. Clique em "Nova Aba" para começar.
              </div>
            )}
          </TabsContent>
        </Tabs>
      </TooltipProvider>
    </div>
  );
};

export default ProjectTabs;