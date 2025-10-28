import React from "react";
import { Material, CustomMaterial } from "@/types/materials";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusSquare, Pencil, XCircle, SquarePlus, X, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { allDefaultMaterials } from "@/data/defaultMaterials";

interface MaterialWallProps {
  allUserCustomMaterials: CustomMaterial[];
  activeMaterialIds: Set<string>;
  onToggleMaterial: (material: Material) => void;
  onOpenEditMaterialModal: (material: Material) => void;
  onAddCustomMaterial: (type: Material['type']) => void;
  onDeselectAll: () => void;
  onOpenDeletedMaterialsModal: () => void; // Nova prop
  userId: string | undefined;
}

const MaterialWall: React.FC<MaterialWallProps> = ({
  allUserCustomMaterials,
  activeMaterialIds,
  onToggleMaterial,
  onOpenEditMaterialModal,
  onAddCustomMaterial,
  onDeselectAll,
  onOpenDeletedMaterialsModal, // Nova prop
  userId,
}) => {
  const { defaultMaterials, customMaterials } = React.useMemo(() => {
    const materialsMap = new Map<string, Material>();
    const deletedCustomMaterialIds = new Set(allUserCustomMaterials.filter(m => m.is_deleted).map(m => m.id));
    const activeCustomMaterialIds = new Set(allUserCustomMaterials.filter(m => !m.is_deleted).map(m => m.id));

    allDefaultMaterials.forEach(material => {
      if (!deletedCustomMaterialIds.has(material.id) && !activeCustomMaterialIds.has(material.id)) {
        materialsMap.set(material.id, material);
      }
    });

    allUserCustomMaterials
      .filter(m => !m.is_deleted)
      .forEach(customMaterial => {
        materialsMap.set(customMaterial.id, { ...customMaterial, isDefault: false });
      });

    const allMaterials = Array.from(materialsMap.values());

    const finalDefaultMaterials = allMaterials.filter(m => m.isDefault);
    const finalCustomMaterials = allMaterials.filter(m => !m.isDefault);

    return {
      defaultMaterials: finalDefaultMaterials,
      customMaterials: finalCustomMaterials,
    };
  }, [allUserCustomMaterials]);

  const renderMaterialButton = (material: Material) => {
    // Adicionado um operador de coalescência nula para garantir que activeMaterialIds não seja undefined
    const isAddedToCalculator = activeMaterialIds?.has(material.id) || false;
    return (
      <div key={material.id} className="relative group">
        <Button
          variant={isAddedToCalculator ? "default" : "outline"}
          className={cn(
            "w-full h-auto py-2 px-3 flex items-center justify-between text-left text-sm font-medium",
            "transition-all duration-200 ease-in-out",
            isAddedToCalculator ? "bg-primary text-primary-foreground hover:bg-primary-dark" : "hover:bg-primary/10 hover:border-primary/50",
          )}
          onClick={() => onToggleMaterial(material)}
        >
          <span className="truncate">{material.name}</span>
          {isAddedToCalculator ? <XCircle className="h-4 w-4" /> : <PlusSquare className="h-4 w-4" />}
        </Button>
        <div className="absolute -top-2 -right-2 h-6 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 rounded-full bg-accent text-foreground hover:bg-accent/80"
            onClick={() => onOpenEditMaterialModal(material)}
            title={`Editar ${material.name}`}
          >
            <Pencil className="h-3 w-3" />
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Card className="bg-card rounded-lg shadow-md p-4 sm:p-6 border border-border">
      <CardHeader className="flex flex-col sm:flex-row items-center justify-between pb-3 gap-2">
        <CardTitle className="text-lg font-semibold text-primary text-center sm:text-left">Todos os Materiais Disponíveis</CardTitle>
        <div className="flex gap-2 flex-wrap justify-center">
          <Button variant="outline" className="h-9 px-3 text-sm" onClick={onDeselectAll}>
            <X className="h-3 w-3 mr-1" /> Desmarcar Todos
          </Button>
          <Button variant="outline" className="h-9 px-3 text-sm" onClick={onOpenDeletedMaterialsModal}>
            <Trash2 className="h-4 w-4 mr-2" /> Lixeira
          </Button>
          <Button variant="outline" className="h-9 px-3 text-sm" onClick={() => onAddCustomMaterial('materiaisBasicos')}>
            <SquarePlus className="h-4 w-4 mr-2" /> Adicionar Novo
          </Button>
        </div>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-4">
        {defaultMaterials.map(renderMaterialButton)}

        <div className="col-span-full my-2 flex items-center">
          <div className="flex-grow border-t border-border"></div>
          <span className="mx-4 flex-shrink-0 text-sm font-semibold text-muted-foreground">Meus Materiais</span>
          <div className="flex-grow border-t border-border"></div>
        </div>

        {customMaterials.length > 0 ? (
          customMaterials.map(renderMaterialButton)
        ) : (
          <div className="col-span-full text-center py-4">
            <p className="text-sm text-muted-foreground">Nenhum material personalizado.</p>
            <p className="text-xs text-muted-foreground">Adicione um novo para vê-lo aqui.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MaterialWall;