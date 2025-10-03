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
        <span className="text-base sm:text-lg">{title}</span> {/* Revertido text-base, sm:text-lg */}
        <Button variant="outline" className="h-9 px-3 text-sm sm:h-10 sm:px-4 sm:text-base" onClick={() => onAddCustomMaterial(type)}> {/* Revertido h, px, text-sm, sm:h, sm:px, sm:text-base */}
          <SquarePlus className="h-4 w-4 mr-1" /> Adicionar
        </Button>
      </div>

      {/* Desktop Header */}
      <div className="hidden md:flex items-center py-1 font-medium text-foreground border-b border-border mb-2 text-sm"> {/* Revertido text-sm */}
        <div className="flex-1 pl-2">Material</div>
        <div className="w-[90px] text-center">Quant.</div>
        <div className="w-[70px] text-center">Unid.</div>
        <div className="w-[100px] text-right">Custo</div>
        <div className="w-[70px]"></div>
      </div>

      <div className="space-y-2">
        {currentMaterials.map(item => (
          <div key={item.id} className="p-1 rounded-sm border md:border-none md:p-0"> {/* Revertido p, rounded-sm */}
            {/* Mobile Layout */}
            <div className="md:hidden">
              <div className="flex justify-between items-center mb-2">
                <Label htmlFor={`${item.id}-mobile`} className="font-medium text-base text-foreground">{item.name}</Label> {/* Revertido text-base */}
                <div className="flex items-center">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onOpenEditMaterialModal(item)}> {/* Revertido h-7 w-7 */}
                    <Pencil className="h-4 w-4 text-muted-foreground" /> {/* Revertido h-4 w-4 */}
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onRemoveItem(item)}> {/* Revertido h-7 w-7 */}
                    <Trash2 className="h-4 w-4 text-destructive" /> {/* Revertido h-4 w-4 */}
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
                    className="h-9" {/* Revertido h-9 */}
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-sm text-muted-foreground mb-1">Unidade</Label>
                  <Input value={item.traceUnit} readOnly className="h-9 bg-muted" /> {/* Revertido h-9 */}
                </div>
                <div className="col-span-2 flex flex-col">
                  <Label className="text-sm text-muted-foreground mb-1">Custo Calculado</Label>
                  <Input value={`R$ ${item.calculatedCost.toFixed(2).replace(".", ",")}`} readOnly className="h-9 bg-muted font-semibold" /> {/* Revertido h-9 */}
                </div>
              </div>
            </div>

            {/* Desktop Layout */}
            <div className="hidden md:flex items-center">
              <Label htmlFor={item.id} className="flex-1 text-sm text-muted-foreground pl-2">{item.name}</Label> {/* Revertido text-sm */}
              <Input
                type="number"
                id={item.id}
                value={item.traceQuantity}
                min="0"
                step="0.1"
                onChange={(e) => onMaterialValueChange(item.type, item.id, parseFloat(e.target.value) || 0)}
                className="w-[90px] h-9 p-1 border border-input rounded-md text-right" {/* Revertido h-9, p-1 */}
              />
              <span className="ml-2 text-sm text-muted-foreground w-[70px] text-center">{item.traceUnit}</span> {/* Revertido text-sm */}
              <span className="ml-2 text-sm text-muted-foreground w-[100px] text-right">R$ {item.calculatedCost.toFixed(2).replace(".", ",")}</span> {/* Revertido text-sm */}
              <div className="flex items-center justify-center ml-2 w-[70px]">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onOpenEditMaterialModal(item)}> {/* Revertido h-7 w-7 */}
                  <Pencil className="h-3 w-3 text-muted-foreground" /> {/* Revertido h-3 w-3 */}
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onRemoveItem(item)}> {/* Revertido h-7 w-7 */}
                  <Trash2 className="h-3 w-3 text-destructive" /> {/* Revertido h-3 w-3 */}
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