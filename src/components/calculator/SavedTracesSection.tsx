import React from "react";
import { Button } from "@/components/ui/button";
import { X, Trash2, Star } from "lucide-react";
import { SavedTrace } from "@/types/materials";

interface SavedTracesSectionProps {
  savedTraces: SavedTrace[];
  onLoadTrace: (trace: SavedTrace) => void;
  onDeleteSavedTrace: (id: string) => void;
  onClearAllSavedTraces: () => void;
  onSetAsDefault: (trace: SavedTrace) => void; // Nova prop
}

const SavedTracesSection: React.FC<SavedTracesSectionProps> = ({
  savedTraces,
  onLoadTrace,
  onDeleteSavedTrace,
  onClearAllSavedTraces,
  onSetAsDefault, // Nova prop
}) => {
  const currentSavedTraces = savedTraces || [];

  return (
    <div className="bg-card rounded-lg shadow-md p-6 border border-border">
      <div className="flex justify-between items-center mb-4">
        <h4 className="font-semibold text-primary">Traços Salvos</h4>
        {currentSavedTraces.length > 0 && (
          <Button
            variant="destructive"
            size="sm"
            className="h-7 px-3 text-xs"
            onClick={onClearAllSavedTraces}
          >
            <Trash2 className="mr-1 h-3 w-3" /> Excluir Todos
          </Button>
        )}
      </div>
      {currentSavedTraces.length === 0 ? (
        <div className="text-center py-4 border border-dashed border-muted-foreground/30 rounded-md text-muted-foreground text-sm">
          <p>Nenhum traço salvo ainda.</p>
          <p className="mt-1">Salve um traço para vê-lo aqui!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {currentSavedTraces.map((trace) => (
            <div key={trace.id} className="relative group flex items-center gap-1">
              <Button
                variant="secondary"
                className="flex-grow flex items-center gap-1 pr-2 py-1 h-auto text-sm w-full justify-between"
                onClick={() => {
                  console.log("[SavedTracesSection] 📥 Loading trace:", trace.project_name, "ID:", trace.id);
                  onLoadTrace(trace);
                }}
              >
                <span className="truncate">{trace.project_name}</span>
                <span className="text-xs text-muted-foreground ml-2">{trace.project_date}</span>
              </Button>
              <div className="flex-shrink-0 flex opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 rounded-full bg-amber-400/80 text-white hover:bg-amber-500"
                  title="Definir quantidades como padrão"
                  onClick={() => onSetAsDefault(trace)}
                >
                  <Star className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 rounded-full bg-destructive/80 text-white hover:bg-destructive"
                  title="Excluir traço"
                  onClick={() => {
                    console.log("[SavedTracesSection] 🗑️ Deleting trace:", trace.project_name, "ID:", trace.id);
                    onDeleteSavedTrace(trace.id);
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedTracesSection;