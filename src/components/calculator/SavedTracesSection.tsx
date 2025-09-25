import React from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { SavedTrace } from "@/types/materials";

interface SavedTracesSectionProps {
  savedTraces: SavedTrace[];
  onLoadTrace: (trace: SavedTrace) => void;
  onDeleteSavedTrace: (id: string) => void;
}

const SavedTracesSection: React.FC<SavedTracesSectionProps> = ({
  savedTraces,
  onLoadTrace,
  onDeleteSavedTrace,
}) => {
  // Garante que savedTraces seja sempre um array, mesmo que venha como undefined
  const currentSavedTraces = savedTraces || [];
  console.log("[SavedTracesSection] 📊 Rendering. currentSavedTraces received:", currentSavedTraces); // Log para depuração

  return (
    <div className="bg-card rounded-lg shadow-md p-6 border border-border">
      <h4 className="font-semibold text-primary mb-2">Traços Salvos</h4>
      {currentSavedTraces.length === 0 ? (
        <div className="text-center py-4 border border-dashed border-muted-foreground/30 rounded-md text-muted-foreground text-sm">
          <p>Nenhum traço salvo ainda.</p>
          <p className="mt-1">Salve um traço para vê-lo aqui!</p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2 justify-center">
          {currentSavedTraces.map((trace) => (
            <div key={trace.id} className="relative group">
              <Button
                variant="secondary"
                className="flex items-center gap-1 pr-2 py-1 h-auto text-sm"
                onClick={() => {
                  console.log("[SavedTracesSection] 📥 Loading trace:", trace.projectName, "ID:", trace.id);
                  onLoadTrace(trace);
                }}
              >
                {trace.projectName}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-destructive text-white hover:bg-destructive/80 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                onClick={() => {
                  console.log("[SavedTracesSection] 🗑️ Deleting trace:", trace.projectName, "ID:", trace.id);
                  onDeleteSavedTrace(trace.id);
                }}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedTracesSection;