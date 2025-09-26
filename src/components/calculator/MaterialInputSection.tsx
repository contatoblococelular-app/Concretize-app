import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { SquarePlus, Pencil, Circle, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Material } from "@/types/materials";
import { functionIconMap } from "@/utils/functionIcons";

interface MaterialInputSectionProps {
  title: string;
  materials: Material[];
  onMaterialValueChange: (type: Material['type'], id: string, newValue: number) => void;
  onRemoveItem: (material: Material) => void;
  onOpenEditMaterialModal: (material: Material) => void;
  onAddCustomMaterial: (type: Material['type']) => void;
  type: Material['type'];
}

const MaterialInputSection: React.FC<MaterialInputSectionProps> = ({
  title,
  materials,
  onMaterialValueChange,
  onRemoveItem,
  onOpenEditMaterialModal,
  onAddCustomMaterial,
  type,
}) => {
  const renderFunctionIcons = (functionDescriptions?: string[]) => {
    if (!functionDescriptions || functionDescriptions.length === 0) return <span className="w-4 h-4 inline-block"></span>;
    return (
      <div className="flex flex-wrap gap-1 justify-center">
        {functionDescriptions.map((func, index) => {
          const functionData = functionIconMap[func];
          const IconComponent = functionData ? functionData.icon : Circle;
          const iconColorClass = functionData ? functionData.colorClass : 'text-gray-500';
          return (
            <span key={index} className="flex items-center justify-center" title={func}>
              <IconComponent size={16} className={cn(iconColorClass)} />
            </span>
          );
        })}
      </div>
    );
  };

  const currentMaterials = Array.isArray(materials) ? materials : [];

  return (
    <div className="bg-card rounded-lg shadow-md p-4 sm:p-6 border border-border">
      <div className="font-semibold text-primary mb-3 pb-2 border-b border-border flex justify-between items-center">
        <span className="text-base sm:text-lg">{title}</span>
        <Button variant="outline" className="h-8 px-2 text-xs sm:h-9 sm:px-3 sm:text-sm" onClick={() => onAddCustomMaterial(type)}>
          <SquarePlus className="h-3 w-3 mr-1" /> Adicionar
        </Button>
      </div>

      {/* Desktop Header */}
      <div className="hidden md:flex items-center py-1 font-medium text-foreground border-b border-border mb-2 text-sm">
        <div className="w-[80px] text-center">Função</div>
        <div className="flex-1 pl-2">Material</div>
        <div className="w-[80px] text-center">Quant.</div>
        <div className="w-[60px] text-center">Unid.</div>
        <div className="w-[90px] text-right">Custo</div>
        <div className="w-[60px]"></div>
      </div>

      <div className="space-y-2">
        {currentMaterials.map(item => (
          <div key={item.id} className="p-2 rounded-md border md:border-none md:p-0">
            {/* Mobile Layout */}
            <div className="md:hidden">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-10 text-center">{renderFunctionIcons(item.functionDescriptions)}</div>
                  <Label htmlFor={`${item.id}-mobile`} className="font-semibold text-foreground">{item.name}</Label>
                </div>
                <div className="flex items-center">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onOpenEditMaterialModal(item)}>
                    <Pencil className="h-4 w-4 text-muted-foreground" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onRemoveItem(item)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                <div className="flex flex-col">
                  <Label className="text-xs text-muted-foreground mb-1">Quantidade</Label>
                  <Input
                    type="number"
                    id={`${item.id}-mobile`}
                    value={item.traceQuantity}
                    min="0"
                    step="0.1"
                    onChange={(e) => onMaterialValueChange(item.type, item.id, parseFloat(e.target.value) || 0)}
                    className="h-9"
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-xs text-muted-foreground mb-1">Unidade</Label>
                  <Input value={item.traceUnit} readOnly className="h-9 bg-muted" />
                </div>
                <div className="col-span-2 flex flex-col">
                  <Label className="text-xs text-muted-foreground mb-1">Custo Calculado</Label>
                  <Input value={`R$ ${item.calculatedCost.toFixed(2).replace(".", ",")}`} readOnly className="h-9 bg-muted font-semibold" />
                </div>
              </div>
            </div>

            {/* Desktop Layout */}
            <div className="hidden md:flex items-center">
              <div className="w-[80px] text-center">{renderFunctionIcons(item.functionDescriptions)}</div>
              <Label htmlFor={item.id} className="flex-1 text-sm text-muted-foreground pl-2">{item.name}</Label>
              <Input
                type="number"
                id={item.id}
                value={item.traceQuantity}
                min="0"
                step="0.1"
                onChange={(e) => onMaterialValueChange(item.type, item.id, parseFloat(e.target.value) || 0)}
                className="w-[80px] h-8 p-1 border border-input rounded-md text-right"
              />
              <span className="ml-2 text-sm text-muted-foreground w-[60px] text-center">{item.traceUnit}</span>
              <span className="ml-2 text-sm text-muted-foreground w-[90px] text-right">R$ {item.calculatedCost.toFixed(2).replace(".", ",")}</span>
              <div className="flex items-center justify-center ml-2 w-[60px]">
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onOpenEditMaterialModal(item)}>
                  <Pencil className="h-3 w-3 text-muted-foreground" />
                </Button>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onRemoveItem(item)}>
                  <Trash2 className="h-3 w-3 text-destructive" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MaterialInputSection;