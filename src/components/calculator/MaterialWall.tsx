import React from "react";
import { Material, CustomMaterial } from "@/types/materials";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusSquare, Pencil, Circle, XCircle, SquarePlus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { functionIconMap } from "@/utils/functionIcons";
import { allDefaultMaterials } from "@/data/defaultMaterials";

interface MaterialWallProps {
  allUserCustomMaterials: CustomMaterial[];
  activeMaterialIds: Set<string>;
  onAddMaterial: (material: Material) => void;
  onDeleteCustomMaterial: (materialId: string, type: Material['type']) => void;
  onOpenEditMaterialModal: (material: Material) => void;
  onAddCustomMaterial: (type: Material['type']) => void;
}

const MaterialWall: React.FC<MaterialWallProps> = ({
  allUserCustomMaterials,
  activeMaterialIds,
  onAddMaterial,
  onDeleteCustomMaterial,
  onOpenEditMaterialModal,
  onAddCustomMaterial,
}) => {
  const { defaultMaterials, customMaterials } = React.useMemo(() => {
    const materialsMap = new Map<string, Material>();

    // Adiciona todos os materiais padrão ao mapa primeiro.
    allDefaultMaterials.forEach(material => {
      materialsMap.set(material.id, material);
    });

    // Em seguida, adiciona os materiais personalizados do usuário.
    // Se um material personalizado tiver o mesmo ID de um padrão, ele o substituirá.
    allUserCustomMaterials
      .filter(m => !m.is_deleted)
      .forEach(customMaterial => {
        materialsMap.set(customMaterial.id, { ...customMaterial, isDefault: false });
      });

    const allMaterials = Array.from(materialsMap.values());

    // Separa a lista única em materiais padrão e personalizados.
    return {
      defaultMaterials: allMaterials.filter(m => m.isDefault),
      customMaterials: allMaterials.filter(m => !m.isDefault),
    };
  }, [allUserCustomMaterials]);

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

  const handleMaterialClick = (material: Material) => {
    onAddMaterial(material);
  };

  const renderMaterialButton = (material: Material) => {
    const isAddedToCalculator = activeMaterialIds.has(material.id);
    return (
      <div key={material.id} className="relative group">
        <Button
          variant={isAddedToCalculator ? "default" : "outline"}
          className={cn(
            "w-full h-auto py-2 px-3 flex items-center justify-between text-left text-sm font-medium",
            "transition-all duration-200 ease-in-out",
            isAddedToCalculator ? "bg-primary text-primary-foreground hover:bg-primary-dark" : "hover:bg-primary/10 hover:border-primary/50",
          )}
          onClick={() => handleMaterialClick(material)}
        >
          <div className="flex items-center gap-2">
            {renderFunctionIcons(material.functionDescriptions)}
            <span className="truncate">{material.name}</span>
          </div>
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
          {!material.isDefault && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 rounded-full bg-destructive/80 text-white hover:bg-destructive"
              onClick={() => onDeleteCustomMaterial(material.id, material.type)}
              title={`Desativar ${material.name} da biblioteca (exclusão leve)`}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <Card className="bg-card rounded-lg shadow-md p-4 border border-border">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-lg font-semibold text-primary">Todos os Materiais Disponíveis</CardTitle>
        <Button variant="outline" className="px-3 py-1 text-sm" onClick={() => onAddCustomMaterial('materiaisBasicos')}>
          <SquarePlus className="h-3 w-3 mr-1" /> Adicionar Novo Material
        </Button>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-4">
        {/* Render Default Materials */}
        {defaultMaterials.map(renderMaterialButton)}

        {/* Separator and Custom Materials Section */}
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