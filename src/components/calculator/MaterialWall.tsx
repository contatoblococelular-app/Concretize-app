import React from "react";
import { Material, CustomMaterial, MaterialPayload } from "@/types/materials";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusSquare, Pencil, XCircle, SquarePlus, Trash2, X } from "lucide-react"; // Importar X para o botão Desmarcar Todos
import { cn } from "@/lib/utils";
import { allDefaultMaterials } from "@/data/defaultMaterials";
import { toast } from "sonner"; // Import toast

interface MaterialWallProps {
  allUserCustomMaterials: CustomMaterial[];
  activeMaterialIds: Set<string>;
  onToggleMaterial: (material: Material) => void;
  onDeleteCustomMaterial: (material: MaterialPayload) => void; // Updated signature
  onOpenEditMaterialModal: (material: Material) => void;
  onAddCustomMaterial: (type: Material['type']) => void;
  onDeselectAll: () => void; // Nova prop para desmarcar todos
  userId: string | undefined; // Added userId prop
}

const MaterialWall: React.FC<MaterialWallProps> = ({
  allUserCustomMaterials,
  activeMaterialIds,
  onToggleMaterial,
  onDeleteCustomMaterial,
  onOpenEditMaterialModal,
  onAddCustomMaterial,
  onDeselectAll, // Receber a nova prop
  userId, // Receive userId
}) => {
  const { defaultMaterials, customMaterials } = React.useMemo(() => {
    const materialsMap = new Map<string, Material>();
    const deletedCustomMaterialIds = new Set(allUserCustomMaterials.filter(m => m.is_deleted).map(m => m.id));
    const activeCustomMaterialIds = new Set(allUserCustomMaterials.filter(m => !m.is_deleted).map(m => m.id));

    // Adiciona materiais padrão, mas apenas se não tiverem sido soft-deletados ou ativamente personalizados pelo usuário
    allDefaultMaterials.forEach(material => {
      if (!deletedCustomMaterialIds.has(material.id) && !activeCustomMaterialIds.has(material.id)) {
        materialsMap.set(material.id, material);
      }
    });

    // Adiciona materiais personalizados ativos (estes irão sobrescrever quaisquer padrões se os IDs colidirem, e são explicitamente não padrão)
    allUserCustomMaterials
      .filter(m => !m.is_deleted)
      .forEach(customMaterial => {
        materialsMap.set(customMaterial.id, { ...customMaterial, isDefault: false });
      });

    const allMaterials = Array.from(materialsMap.values());

    const finalDefaultMaterials = allMaterials.filter(m => m.isDefault);
    const finalCustomMaterials = allMaterials.filter(m => !m.isDefault);

    console.log("[MaterialWall] allUserCustomMaterials (raw prop):", allUserCustomMaterials);
    console.log("[MaterialWall] activeCustomMaterialIds:", Array.from(activeCustomMaterialIds));
    console.log("[MaterialWall] deletedCustomMaterialIds:", Array.from(deletedCustomMaterialIds));
    console.log("[MaterialWall] Computed defaultMaterials:", finalDefaultMaterials);
    console.log("[MaterialWall] Computed customMaterials:", finalCustomMaterials);

    return {
      defaultMaterials: finalDefaultMaterials,
      customMaterials: finalCustomMaterials,
    };
  }, [allUserCustomMaterials]);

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
          {!material.isDefault && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 rounded-full bg-destructive/80 text-white hover:bg-destructive"
              onClick={() => {
                if (!userId) {
                  toast.error("Você precisa estar logado para desativar materiais.");
                  return;
                }
                const materialPayload: MaterialPayload = {
                  ...material,
                  user_id: userId,
                  functionDescriptions: material.functionDescriptions || [],
                  purchaseLinks: material.purchaseLinks || [],
                };
                onDeleteCustomMaterial(materialPayload);
              }}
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
    <Card className="bg-card rounded-lg shadow-md p-4 sm:p-6 border border-border">
      <CardHeader className="flex flex-col sm:flex-row items-center justify-between pb-3 gap-2">
        <CardTitle className="text-lg font-semibold text-primary text-center sm:text-left">Todos os Materiais Disponíveis</CardTitle>
        <div className="flex gap-2">
          <Button variant="outline" className="h-9 px-3 text-sm" onClick={onDeselectAll}>
            <X className="h-3 w-3 mr-1" /> Desmarcar Todos
          </Button>
          <Button variant="outline" className="h-9 px-3 text-sm" onClick={() => onAddCustomMaterial('materiaisBasicos')}>
            <SquarePlus className="h-4 w-4 mr-2" /> Adicionar Novo
          </Button>
        </div>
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