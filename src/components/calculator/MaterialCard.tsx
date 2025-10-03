import React from "react";
import { Material } from "@/types/materials";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox"; // Importar Checkbox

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
    e.stopPropagation(); // Prevent triggering parent onClick
    if (window.confirm(`Tem certeza que deseja excluir o material "${material.name}" permanentemente?`)) {
      await permanentlyDeleteItem(material);
    }
  };

  return (
    <div
      key={material.id}
      className={cn(
        "relative flex items-center justify-between p-3 border rounded-md bg-card hover:bg-accent transition-colors duration-200 group", // Aumentado p-3, adicionado 'group' para hover
        isActive ? "border-primary bg-primary/10" : "border-gray-200",
        material.is_deleted && "opacity-50 grayscale" // Apply grayscale and opacity if deleted
      )}
    >
      <div className="flex items-center flex-grow min-w-0">
        <Checkbox
          id={`material-${material.id}`}
          checked={isActive}
          onCheckedChange={() => toggleMaterialInActiveList(material)}
          className="mr-3 h-5 w-5" // Aumentado mr-3, h-5 w-5
        />
        <label
          htmlFor={`material-${material.id}`}
          className="flex-grow text-base font-medium text-foreground cursor-pointer truncate" // Aumentado text-base
          title={material.name}
        >
          {material.name}
        </label>
      </div>

      <div className="flex-shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-full text-muted-foreground hover:bg-accent/80" // Aumentado h-9 w-9
          onClick={(e) => {
            e.stopPropagation(); // Prevent triggering parent onClick
            openEditMaterialModal(material);
          }}
          title="Editar material"
        >
          <Pencil className="h-5 w-5" /> {/* Aumentado h-5 w-5 */}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-full text-destructive hover:bg-destructive/10" // Aumentado h-9 w-9
          onClick={handleDelete}
          title="Excluir material permanentemente"
        >
          <Trash2 className="h-5 w-5" /> {/* Aumentado h-5 w-5 */}
        </Button>
      </div>
    </div>
  );
};

export default MaterialCard;