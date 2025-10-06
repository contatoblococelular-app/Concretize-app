export interface ProjectTab {
  tabId: string; // Unique ID for the tab itself (e.g., a UUID)
  projectId: string | null; // Supabase ID if saved, null if new
  projectName: string;
  projectDate: string;
  formSize: number;
  observations: string;
  isDirty: boolean; // To track unsaved changes
}