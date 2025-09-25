import React from "react";
import { Material, CustomMaterial } from "@/types/materials";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusSquare, Pencil, Circle, SquarePlus, CheckCircle, XCircle } from "lucide-react"; // Importando XCircle
import { cn } from "@/lib/utils";
import { functionIconMap } from "@/utils/functionIcons";
import { allDefaultMaterials } from "@/data/defaultMaterials";

interface MaterialWallProps {
  allUserCustomMaterials: CustomMaterial[];
  activeMaterialIds: Set<string>;
  onAddMaterial: (material: Material) => void;
  onRemoveMaterial: (materialId: string, type: Material['type']) => void; // Nova prop
  onOpenEditMaterialModal: (material: Material) => void;
  onAddCustomMaterialToCategory: (type: Material['type']) => void; // Mantido para compatibilidade
}

const MaterialWall: React.FC<MaterialWallProps> = ({
  allUserCustomMaterials,
  activeMaterialIds,
  onAddMaterial,
  onRemoveMaterial, // Usando a nova prop
  onOpenEditMaterialModal,
  onAddCustomMaterialToCategory,
}) => {
  // Combine default materials and active custom materials
  const availableMaterials = React.useMemo(() => {
    const activeCustom = allUserCustomMaterials.filter(m => !m.is_deleted);
    const combined = [...allDefaultMaterials, ...activeCustom];

    // Filter out duplicates if a custom material has the same ID as a default (shouldn't happen with current ID generation)
    const uniqueMaterials = Array.from(new Map(combined.map(item => [item.id, item])).values());
    return uniqueMaterials;
  }, [allUserCustomMaterials]);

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

  const handleMaterialClick = (material: Material) => {
    if (activeMaterialIds.has(material.id)) {
      // If material is already active, remove it
      onRemoveMaterial(material.id, material.type);
    } else {
      // If material is not active, add it
      onAddMaterial(material);
    }
  };

  return (
    <Card className="bg-card rounded-lg shadow-md p-4 border border-border">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-lg font-semibold text-primary">Todos os Materiais Disponíveis</CardTitle>
        <Button variant="outline" className="px-3 py-1 text-sm" onClick={() => onAddCustomMaterialToCategory('materiaisBasicos')}> {/* Chama com tipo padrão */}
          <SquarePlus className="h-3 w-3 mr-1" /> Adicionar Novo Material
        </Button>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-4">
        {availableMaterials.length === 0 ? (
          <p className="text-muted-foreground col-span-full text-sm">Nenhum material disponível.</p>
        ) : (
          availableMaterials.map((material) => {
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
                  onClick={() => handleMaterialClick(material)} {/* Usando o novo handler */}
                >
                  <div className="flex items-center gap-2">
                    {renderFunctionIcons(material.functionDescriptions)}
                    <span className="truncate">{material.name}</span>
                  </div>
                  {isAddedToCalculator ? <XCircle className="h-4 w-4" /> : <PlusSquare className="h-4 w-4" />} {/* Ícone dinâmico */}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-accent text-foreground hover:bg-accent/80 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  onClick={() => onOpenEditMaterialModal(material)}
                  title={`Editar ${material.name}`}
                >
                  <Pencil className="h-3 w-3" />
                </Button>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
};

export default MaterialWall;