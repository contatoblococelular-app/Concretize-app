import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SquarePlus } from "lucide-react";
import MaterialCard from "@/components/MaterialCard";
import { Material, CustomMaterial } from "@/types/materials"; // Import CustomMaterial

interface MaterialCategorySectionProps {
  title: string;
  type: Material['type'];
  defaultMaterials: Material[];
  allCustomMaterials: CustomMaterial[]; // Alterado para receber TODOS os materiais personalizados
  activeMaterialIds: Set<string>;
  onAddMaterial: (material: Material) => void;
  onEditMaterial: (material: Material) => void;
  onAddCustomMaterialToCategory: (type: Material['type']) => void;
  onRemoveMaterial: (materialId: string, type: Material['type']) => void;
  onRestoreMaterial: (materialId: string) => void; // Nova prop
  onPermanentlyDeleteMaterial: (materialId: string) => void; // Nova prop
}

const MaterialCategorySection: React.FC<MaterialCategorySectionProps> = ({
  title,
  type,
  defaultMaterials,
  allCustomMaterials, // Usando allCustomMaterials
  activeMaterialIds,
  onAddMaterial,
  onEditMaterial,
  onAddCustomMaterialToCategory,
  onRemoveMaterial,
  onRestoreMaterial,
  onPermanentlyDeleteMaterial,
}) => {
  return (
    <Card className="bg-card rounded-lg shadow-md p-6 border border-border">
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <CardTitle className="text-xl font-semibold text-primary">{title}</CardTitle>
        <Button variant="outline" className="px-3 py-1 text-sm" onClick={() => onAddCustomMaterialToCategory(type)}>
          <SquarePlus className="h-3 w-3 mr-1" /> Adicionar Personalizado
        </Button>
      </CardHeader>
      <CardContent>
        {/* Materiais Padrão */}
        <h4 className="text-lg font-medium text-foreground mb-3 mt-4 border-b pb-2">Materiais Padrão</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {defaultMaterials.length === 0 ? (
            <p className="text-muted-foreground col-span-full">Nenhum material padrão nesta categoria.</p>
          ) : (
            defaultMaterials.map((material) => (
              <MaterialCard
                key={material.id}
                material={material}
                onAdd={onAddMaterial}
                onEdit={onEditMaterial}
                isAdded={activeMaterialIds.has(material.id)}
                isDefault={true}
                // onRemove, onRestore, onPermanentlyDelete não são aplicáveis a materiais padrão
              />
            ))
          )}
        </div>

        {/* Seus Materiais Personalizados (Ativos e Excluídos) */}
        <h4 className="text-lg font-medium text-foreground mb-3 mt-8 border-b pb-2">Seus Materiais Personalizados</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {allCustomMaterials.length === 0 ? (
            <p className="text-muted-foreground col-span-full">Nenhum material personalizado nesta categoria.</p>
          ) : (
            allCustomMaterials.map((material) => (
              <MaterialCard
                key={material.id}
                material={material}
                onAdd={onAddMaterial}
                onEdit={onEditMaterial}
                isAdded={activeMaterialIds.has(material.id)}
                isDefault={false}
                isDeletedCustom={material.is_deleted} // Passa o status de exclusão
                onRemove={onRemoveMaterial}
                onRestore={onRestoreMaterial}
                onPermanentlyDelete={onPermanentlyDeleteMaterial}
              />
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default MaterialCategorySection;