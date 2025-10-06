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

interface ProjectTabsProps {
  savedTraces: SavedTrace[];
  onLoadTrace: (trace: SavedTrace) => void; // This will now be handled internally by ProjectTabs
  onSaveTrace: (trace: Omit<SavedTrace, 'created_at'> & { id?: string }) => Promise<any>;
  fetchUserData: () => Promise<void>;
}

const ProjectTabs: React.FC<ProjectTabsProps> = ({ savedTraces, onSaveTrace, fetchUserData }) => {
  const { user } = useAuth();
  const [openTabs, setOpenTabs] = useState<ProjectTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string>("new-project-1"); // Default to a new project tab

  useEffect(() => {
    if (openTabs.length === 0) {
      // If no tabs are open, create a default "New Project" tab
      handleNewProject();
    }
  }, [openTabs.length]); // eslint-disable-line react-hooks/exhaustive-deps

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
  }, []);

  const handleCloseTab = useCallback((tabId: string) => {
    setOpenTabs((prev) => {
      const tabToClose = prev.find(tab => tab.tabId === tabId);
      if (tabToClose?.isDirty && !window.confirm("Você tem alterações não salvas. Deseja descartá-las?")) {
        return prev; // Don't close if user cancels
      }

      const updatedTabs = prev.filter((tab) => tab.tabId !== tabId);
      if (updatedTabs.length === 0) {
        // If no tabs left, open a new default project tab
        handleNewProject();
        return []; // Clear current tabs to trigger useEffect
      } else if (activeTabId === tabId) {
        // If the closed tab was active, activate the next available tab
        const currentIndex = prev.findIndex(tab => tab.tabId === tabId);
        const newActiveIndex = currentIndex === 0 ? 0 : currentIndex - 1;
        setActiveTabId(updatedTabs[newActiveIndex]?.tabId || updatedTabs[0].tabId);
      }
      return updatedTabs;
    });
  }, [activeTabId, handleNewProject]);

  const handleTabChange = useCallback((value: string) => {
    setActiveTabId(value);
  }, []);

  const handleProjectFormChange = useCallback((tabId: string, field: keyof ProjectTab, value: any) => {
    setOpenTabs((prev) =>
      prev.map((tab) =>
        tab.tabId === tabId ? { ...tab, [field]: value, isDirty: true } : tab
      )
    );
  }, []);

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
      basic_materials: [], // This page only manages project info, not materials
      aggregates: [],
      additives: [],
    };

    try {
      const savedProject = await onSaveTrace(projectDataToSave);
      await fetchUserData(); // Refresh saved traces in context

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
  }, [user?.id, activeTabId, openTabs, onSaveTrace, fetchUserData]);

  const handleLoadSavedTrace = useCallback((trace: SavedTrace) => {
    // Check if this trace is already open in a tab
    const existingTab = openTabs.find(tab => tab.projectId === trace.id);
    if (existingTab) {
      setActiveTabId(existingTab.tabId);
      toast.info(`Alternando para o projeto "${trace.project_name}".`);
      return;
    }

    // If not open, create a new tab for it
    const newTabId = uuidv4();
    const loadedProject: ProjectTab = {
      tabId: newTabId,
      projectId: trace.id,
      projectName: trace.project_name,
      projectDate: trace.project_date,
      formSize: trace.form_size,
      observations: trace.observations || "",
      isDirty: false, // Loaded projects are not dirty initially
    };
    setOpenTabs((prev) => [...prev, loadedProject]);
    setActiveTabId(newTabId);
    toast.success(`Projeto "${trace.project_name}" carregado em uma nova aba.`);
  }, [openTabs]);

  // Effect to update tabs when savedTraces from context change (e.g., after save/delete)
  useEffect(() => {
    // This effect ensures that if a project is deleted or its name changes externally,
    // the open tabs reflect that. For simplicity, we'll just ensure active tabs
    // still correspond to existing saved traces or are marked as new/dirty.
    setOpenTabs(prevTabs => {
      return prevTabs.map(tab => {
        if (tab.projectId) {
          const matchingSavedTrace = savedTraces.find(st => st.id === tab.projectId);
          if (matchingSavedTrace) {
            // Update tab name/date if it changed in savedTraces, but preserve dirty state
            return {
              ...tab,
              projectName: matchingSavedTrace.project_name,
              projectDate: matchingSavedTrace.project_date,
              formSize: matchingSavedTrace.form_size,
              observations: matchingSavedTrace.observations || "",
              // isDirty is preserved
            };
          } else {
            // If a saved project was deleted, convert it to a new, dirty project
            return {
              ...tab,
              projectId: null,
              isDirty: true, // It's now an unsaved new project
              projectName: `${tab.projectName} (Excluído)`,
            };
          }
        }
        return tab;
      }).filter(tab => {
        // If a tab was converted to a "deleted" state and then closed, it won't reappear.
        // For now, we'll keep it simple and just update its status.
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