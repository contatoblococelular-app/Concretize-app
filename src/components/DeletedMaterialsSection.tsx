import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import DeletedMaterialButton from "@/components/DeletedMaterialButton";
import { Material } from "@/types/materials";

interface DeletedMaterialsSectionProps {
  deletedMaterials: Material[];
  onRestoreMaterial: (materialId: string) => void;
  onPermanentlyDeleteMaterial: (materialId: string) => void;
}

const DeletedMaterialsSection: React.FC<DeletedMaterialsSectionProps> = ({
  deletedMaterials,
  onRestoreMaterial,
  onPermanentlyDeleteMaterial,
}) => {
  // Adiciona um console.log para depuração
  console.log("[DeletedMaterialsSection] Recebeu materiais excluídos:", deletedMaterials);

  const currentDeletedMaterials = Array.isArray(deletedMaterials) ? deletedMaterials : [];

  return (
    <div className="mt-8 mb-8">
      <h2 className="text-2xl font-bold text-primary mb-6 text-center">Materiais Excluídos</h2>
      <p className="text-muted-foreground text-center mb-8">
        Aqui estão os materiais que você removeu da sua lista ativa. Você pode restaurá-los ou excluí-los permanentemente.
      </p>
      {currentDeletedMaterials.length === 0 ? (
        <div className="text-center py-8 border border-dashed border-muted-foreground/30 rounded-md text-muted-foreground text-lg">
          <p>Nenhum material excluído ainda.</p>
          <p className="mt-2 text-sm">Remova um material personalizado para vê-lo aqui!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {currentDeletedMaterials.map(material => (
            <DeletedMaterialButton
              key={material.id}
              material={material}
              onRestore={onRestoreMaterial}
              onPermanentlyDelete={onPermanentlyDeleteMaterial}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default DeletedMaterialsSection;