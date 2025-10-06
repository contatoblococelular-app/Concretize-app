import { Material } from "./materials";

export interface ProjectTab {
  tabId: string; // Unique ID for the tab UI
  projectId: string | null; // Supabase ID if saved, null if new
  projectName: string;
  projectDate: string;
  formSize: number;
  observations: string;
  basicMaterials: Material[]; // Materials specific to this tab
  aggregates: Material[];
  additives: Material[];
  isDirty: boolean; // To track unsaved changes
}