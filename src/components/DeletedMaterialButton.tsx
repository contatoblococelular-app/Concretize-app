import React from "react";
import { Button } from "@/components/ui/button";
import { Redo, Trash2 } from "lucide-react";
import { Material } from "@/types/materials";
import { cn } from "@/lib/utils";
import { functionIconMap } from "@/utils/functionIcons";

interface DeletedMaterialButtonProps {
  material: Material;
  onRestore: (materialId: string) => void;
  onPermanentlyDelete: (materialId: string) => void;
}

const DeletedMaterialButton: React.FC<DeletedMaterialButtonProps> = ({
  material,
  onRestore,
  onPermanentlyDelete,
}) => {
  const renderFunctionIcons = (functionDescriptions?: string[]) => {
    if (!functionDescriptions || functionDescriptions.length === 0) return null;
    return (
      <div className="flex flex-wrap gap-1 justify-center">
        {functionDescriptions.map((func, index) => {
          const functionData = functionIconMap[func];
          if (!functionData) {
            console.warn(`Function icon data not found for: ${func} in DeletedMaterialButton`);
            return null;
          }
          const IconComponent = functionData.icon;
          const iconColorClass = functionData.colorClass || 'text-gray-500';
          return (
            <span key={index} className="flex items-center" title={func}>
              {IconComponent && <IconComponent size={16} className={cn(iconColorClass)} />}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <div className="relative group flex flex-col items-center justify-center p-3 rounded-lg bg-destructive/10 border border-dashed border-destructive/50 text-destructive transition-all duration-200 ease-in-out hover:bg-destructive/20">
      <div className="flex items-center gap-2 mb-2">
        {renderFunctionIcons(material.functionDescriptions)}
        <span className="font-medium text-sm text-foreground">{material.name}</span>
      </div>
      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <Button
          variant="outline"
          size="icon" // Use size="icon" for square icon buttons
          className="h-8 w-8 border-primary text-primary hover:bg-primary hover:text-white" // Adjust size if needed
          onClick={() => onRestore(material.id)}
          title="Restaurar Material" // Add title for accessibility
        >
          <Redo className="h-4 w-4" />
        </Button>
        <Button
          variant="destructive"
          size="icon" // Use size="icon"
          className="h-8 w-8" // Adjust size if needed
          onClick={() => onPermanentlyDelete(material.id)}
          title="Excluir Permanentemente" // Add title for accessibility
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default DeletedMaterialButton;