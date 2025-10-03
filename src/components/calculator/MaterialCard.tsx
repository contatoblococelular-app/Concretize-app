import React from "react";
import { Material } from "@/types/materials";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";

interface MaterialCardProps {
  material: Material;
  materialActions: ReturnType<typeof useMaterialActions>;
  calculatorState: ReturnType<typeof useCalculatorState>;
  modalState: ReturnType<typeof useMaterialModals>;
}

const MaterialCard: React.FC<MaterialCardProps> = ({ material, materialActions, calculatorState, modalState }) => {
  const { toggleMaterialInActiveList, permanentlyDeleteItem } = materialActions;
  const { openEditMaterialModal } = modalState;
  const { basicMaterials, aggregates, additives } = calculatorState;

  const isActive =
    basicMaterials.some((m) => m.id === material.id) ||
    aggregates.some((m) => m.id === material.id) ||
    additives.some((m) => m.id === material.id);

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Tem certeza que deseja excluir o material "${material.name}" permanentemente?`)) {
      await permanentlyDeleteItem(material);
    }
  };

  return (
    <div
      key={material.id}
      className={cn(
        "relative flex items-center justify-between p-2 border rounded-sm bg-card hover:bg-accent transition-colors duration-200 group", // Revertido p, rounded-sm
        isActive ? "border-primary bg-primary/10" : "border-gray-200",
        material.is_deleted && "opacity-50 grayscale"
      )}
    >
      <div className="flex items-center flex-grow min-w-0">
        <Checkbox
          id={`material-${material.id}`}
          checked={isActive}
          onCheckedChange={() => toggleMaterialInActiveList(material)}
          className="mr-2 h-4 w-4" // Revertido mr-2, h-4 w-4
        />
        <label
          htmlFor={`material-${material.id}`}
          className="flex-grow text-sm font-medium text-foreground cursor-pointer truncate" // Revertido text-sm
          title={material.name}
        >
          {material.name}
        </label>
      </div>

      <div className="flex-shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-full text-muted-foreground hover:bg-accent/80" // Revertido h-8 w-8
          onClick={(e) => {
            e.stopPropagation();
            openEditMaterialModal(material);
          }}
          title="Editar material"
        >
          <Pencil className="h-4 w-4" /> {/* Revertido h-4 w-4 */}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-full text-destructive hover:bg-destructive/10" // Revertido h-8 w-8
          onClick={handleDelete}
          title="Excluir material permanentemente"
        >
          <Trash2 className="h-4 w-4" /> {/* Revertido h-4 w-4 */}
        </Button>
      </div>
    </div>
  );
};

export default MaterialCard;