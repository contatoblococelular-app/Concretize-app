import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { SquarePlus, Pencil, Trash2 } from "lucide-react";
import { Material } from "@/types/materials";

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
  const currentMaterials = Array.isArray(materials) ? materials : [];

  return (
    <div className="bg-card rounded-lg shadow-md p-4 sm:p-6 border border-border">
      <div className="font-semibold text-primary mb-3 pb-2 border-b border-border flex justify-between items-center">
        <span className="text-lg sm:text-xl">{title}</span>
        <Button variant="outline" className="h-10 px-4 text-base sm:h-11 sm:px-5 sm:text-lg" onClick={() => onAddCustomMaterial(type)}>
          <SquarePlus className="h-4 w-4 mr-1" /> Adicionar
        </Button>
      </div>

      {/* Desktop Header */}
      <div className="hidden md:flex items-center py-1 font-medium text-foreground border-b border-border mb-2 text-base">
        <div className="flex-1 pl-2">Material</div>
        <div className="w-[90px] text-center">Quant.</div>
        <div className="w-[70px] text-center">Unid.</div>
        <div className="w-[100px] text-right">Custo</div>
        <div className="w-[70px]"></div>
      </div>

      <div className="space-y-2">
        {currentMaterials.map(item => (
          <div key={item.id} className="p-2 rounded-md border md:border-none md:p-0">
            {/* Mobile Layout */}
            <div className="md:hidden">
              <div className="flex justify-between items-center mb-2">
                <Label htmlFor={`${item.id}-mobile`} className="font-semibold text-lg text-foreground">{item.name}</Label>
                <div className="flex items-center">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onOpenEditMaterialModal(item)}>
                    <Pencil className="h-5 w-5 text-muted-foreground" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onRemoveItem(item)}>
                    <Trash2 className="h-5 w-5 text-destructive" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                <div className="flex flex-col">
                  <Label className="text-sm text-muted-foreground mb-1">Quantidade</Label>
                  <Input
                    type="number"
                    id={`${item.id}-mobile`}
                    value={item.traceQuantity}
                    min="0"
                    step="0.1"
                    onChange={(e) => onMaterialValueChange(item.type, item.id, parseFloat(e.target.value) || 0)}
                    className="h-10"
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm text-muted-foreground mb-1">Unidade</Label>
                  <Input value={item.traceUnit} readOnly className="h-10 bg-muted" />
                </div>
                <div className="col-span-2 flex flex-col">
                  <Label className="text-sm text-muted-foreground mb-1">Custo Calculado</Label>
                  <Input value={`R$ ${item.calculatedCost.toFixed(2).replace(".", ",")}`} readOnly className="h-10 bg-muted font-semibold" />
                </div>
              </div>
            </div>

            {/* Desktop Layout */}
            <div className="hidden md:flex items-center">
              <Label htmlFor={item.id} className="flex-1 text-base text-muted-foreground pl-2">{item.name}</Label>
              <Input
                type="number"
                id={item.id}
                value={item.traceQuantity}
                min="0"
                step="0.1"
                onChange={(e) => onMaterialValueChange(item.type, item.id, parseFloat(e.target.value) || 0)}
                className="w-[90px] h-10 p-2 border border-input rounded-md text-right"
              />
              <span className="ml-2 text-base text-muted-foreground w-[70px] text-center">{item.traceUnit}</span>
              <span className="ml-2 text-base text-muted-foreground w-[100px] text-right">R$ {item.calculatedCost.toFixed(2).replace(".", ",")}</span>
              <div className="flex items-center justify-center ml-2 w-[70px]">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onOpenEditMaterialModal(item)}>
                  <Pencil className="h-4 w-4 text-muted-foreground" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onRemoveItem(item)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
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