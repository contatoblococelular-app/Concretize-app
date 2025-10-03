import React from "react";
import { Material } from "@/types/materials";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react"; // Importar Trash2
import { useMaterialActions } from "@/hooks/useMaterialActions";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import { cn } from "@/lib/utils";

interface MaterialWallProps {
  material: Material;
  materialActions: ReturnType<typeof useMaterialActions>;
  calculatorState: ReturnType<typeof useCalculatorState>;
  modalState: ReturnType<typeof useMaterialModals>;
}

const MaterialWall: React.FC<MaterialWallProps> = ({ material, materialActions, calculatorState, modalState }) => {
  const { toggleMaterialInActiveList } = materialActions;
  const { openEditMaterialModal } = modalState;
  const { basicMaterials, aggregates, additives } = calculatorState;

  const isActive =
    basicMaterials.some((m) => m.id === material.id) ||
    aggregates.some((m) => m.id === material.id) ||
    additives.some((m) => m.id === material.id);

  const handleDelete = async () => {
    if (window.confirm(`Tem certeza que deseja excluir o material "${material.name}" permanentemente?`)) {
      await materialActions.permanentlyDeleteItem(material);
    }
  };

  return (
    <div
      key={material.id}
      className={cn(
        "relative flex flex-col items-center justify-center p-4 border rounded-lg shadow-sm cursor-pointer transition-all duration-200",
        isActive
          ? "border-primary bg-primary/10 text-primary-foreground shadow-md"
          : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-md",
        material.is_deleted && "opacity-50 grayscale" // Apply grayscale and opacity if deleted
      )}
      onClick={() => toggleMaterialInActiveList(material)}
    >
      <div className="absolute -top-2 -right-2 h-6 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 rounded-full bg-accent text-foreground hover:bg-accent/80"
          onClick={(e) => {
            e.stopPropagation(); // Prevent triggering parent onClick
            openEditMaterialModal(material);
          }}
        >
          <Pencil className="h-3 w-3" />
        </Button>
        <Button // Botão de exclusão
          variant="ghost"
          size="icon"
          className="h-6 w-6 rounded-full bg-red-500 text-white hover:bg-red-600"
          onClick={(e) => {
            e.stopPropagation(); // Prevent triggering parent onClick
            handleDelete();
          }}
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>
      <span className="text-center font-medium">{material.name}</span>
      {material.is_deleted && (
        <span className="text-xs text-red-500 mt-1">Desativado</span>
      )}
    </div>
  );
};

export default MaterialWall;