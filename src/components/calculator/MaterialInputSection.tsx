import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { SquarePlus, X, Pencil, Circle, Trash2 } from "lucide-react"; // Importando Trash2
import { cn } from "@/lib/utils";
import { Material } from "@/types/materials";
import { functionIconMap } from "@/utils/functionIcons"; // Ensure this import is correct

interface MaterialInputSectionProps {
  title: string;
  materials: Material[];
  onMaterialValueChange: (type: Material['type'], id: string, newValue: number) => void;
  onRemoveItem: (id: string, type: Material['type']) => void;
  onOpenEditMaterialModal: (material: Material) => void;
  onAddCustomMaterial: (type: Material['type']) => void; // Re-adicionado
  type: Material['type'];
}

const MaterialInputSection: React.FC<MaterialInputSectionProps> = ({
  title,
  materials,
  onMaterialValueChange,
  onRemoveItem,
  onOpenEditMaterialModal,
  onAddCustomMaterial, // Re-adicionado
  type,
}) => {
  const renderFunctionIcons = (functionDescriptions?: string[]) => {
    if (!functionDescriptions || functionDescriptions.length === 0) return <span className="w-4 h-4 inline-block"></span>;
    return (
      <div className="flex flex-wrap gap-1 justify-center">
        {functionDescriptions.map((func, index) => {
          const functionData = functionIconMap[func];
          const IconComponent = functionData ? functionData.icon : Circle; // Fallback para Circle
          const iconColorClass = functionData ? functionData.colorClass : 'text-gray-500'; // Fallback para cinza
          return (
            <span key={index} className="flex items-center justify-center" title={func}>
              <IconComponent size={16} className={cn(iconColorClass)} />
            </span>
          );
        })}
      </div>
    );
  };

  // Ensure materials is an array before mapping
  const currentMaterials = Array.isArray(materials) ? materials : [];

  return (
    <div className="bg-card rounded-lg shadow-md p-6 border border-border">
      <div className="font-semibold text-primary mb-3 pb-1 border-b border-border flex justify-between items-center">
        <span>{title}</span>
        <Button variant="outline" className="px-3 py-1 text-sm" onClick={() => onAddCustomMaterial(type)}>
          <SquarePlus className="h-3 w-3 mr-1" /> Adicionar Personalizado
        </Button>
      </div>

      <div className="flex items-center py-1 font-medium text-foreground border-b border-border mb-2 text-sm">
        <div className="w-[80px] text-center">Função</div>
        <div className="w-[120px] pl-2">Material</div>
        <div className="w-[70px] text-center">Quant.</div>
        <div className="ml-2 w-[50px]">Unid.</div>
        <div className="ml-2 w-[80px] text-center">{type === 'agregados' ? '% Forma' : 'Proporção'}</div>
        <div className="ml-2 w-[90px] text-center">Custo</div>
        <div className="w-[50px]"></div>
      </div>

      <div className="space-y-1">
        {currentMaterials.map(item => (
          <div key={item.id} className="flex items-center py-1">
            <div className="w-[80px] text-center">
              {renderFunctionIcons(item.functionDescriptions)}
            </div>
            <Label htmlFor={item.id} className="w-[120px] text-sm text-muted-foreground pl-2">{item.name}:</Label>
            <Input
              type="number"
              id={item.id}
              value={item.traceQuantity}
              min="0"
              step="0.1"
              onChange={(e) => onMaterialValueChange(item.type, item.id, parseFloat(e.target.value) || 0)}
              className="w-[70px] p-1 border border-input rounded-md text-right"
            />
            <span className="ml-2 text-sm text-muted-foreground w-[50px]">{item.traceUnit}</span>
            <span className="ml-2 text-sm text-muted-foreground w-[80px] text-right">{item.proportion}</span>
            <span className="ml-2 text-sm text-muted-foreground w-[90px] text-right">R$ {item.calculatedCost.toFixed(2).replace(".", ",")}</span>
            <div className="flex items-center ml-2 w-[50px]">
              <Pencil className="h-4 w-4 text-muted-foreground cursor-pointer hover:text-primary mr-1" onClick={() => onOpenEditMaterialModal(item)} />
              {item.isDefault ? (
                <X
                  className="h-4 w-4 text-destructive cursor-pointer hover:text-destructive/80"
                  onClick={() => onRemoveItem(item.id, item.type)}
                  title="Remover da lista de cálculo"
                />
              ) : (
                <Trash2
                  className="h-4 w-4 text-destructive cursor-pointer hover:text-destructive/80"
                  onClick={() => onRemoveItem(item.id, item.type)}
                  title="Desativar material da biblioteca"
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MaterialInputSection;