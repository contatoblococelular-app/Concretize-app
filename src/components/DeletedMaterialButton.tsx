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
          size="sm"
          className="h-6 px-2 text-xs border-primary text-primary hover:bg-primary hover:text-white"
          onClick={() => onRestore(material.id)}
        >
          <Redo className="mr-1 h-3 w-3" /> Restaurar
        </Button>
        <Button
          variant="destructive"
          size="sm"
          className="h-6 px-2 text-xs"
          onClick={() => onPermanentlyDelete(material.id)}
        >
          <Trash2 className="mr-1 h-3 w-3" /> Excluir
        </Button>
      </div>
    </div>
  );
};

export default DeletedMaterialButton;