import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import MaterialCard from "@/components/MaterialCard";
import { Material } from "@/types/materials";

interface DeletedMaterialsSectionProps {
  deletedMaterials: Material[];
  onRestoreMaterial: (materialId: string) => void;
  onPermanentlyDeleteMaterial: (materialId: string) => void;
  onEditMaterial: (material: Material) => void;
}

const DeletedMaterialsSection: React.FC<DeletedMaterialsSectionProps> = ({
  deletedMaterials,
  onRestoreMaterial,
  onPermanentlyDeleteMaterial,
  onEditMaterial,
}) => {
  if (deletedMaterials.length === 0) {
    return null; // Don't render if there are no deleted materials
  }

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-bold text-primary mb-6 text-center">Materiais Excluídos</h2>
      <p className="text-muted-foreground text-center mb-8">
        Aqui estão os materiais que você removeu da sua lista ativa. Você pode restaurá-los ou excluí-los permanentemente.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {deletedMaterials.map(material => (
          <MaterialCard
            key={material.id}
            material={material}
            onAdd={() => {}} // Not used for deleted materials
            onEdit={onEditMaterial}
            isAdded={false} // Always false for deleted materials
            isDefault={material.isDefault}
            isDeletedCustom={true}
            onRestore={onRestoreMaterial}
            onPermanentlyDelete={onPermanentlyDeleteMaterial}
          />
        ))}
      </div>
    </div>
  );
};

export default DeletedMaterialsSection;