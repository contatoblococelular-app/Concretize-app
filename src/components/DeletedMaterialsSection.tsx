import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import DeletedMaterialButton from "@/components/DeletedMaterialButton"; // Importando o novo componente
import { Material } from "@/types/materials";

interface DeletedMaterialsSectionProps {
  deletedMaterials: Material[];
  onRestoreMaterial: (materialId: string) => void;
  onPermanentlyDeleteMaterial: (materialId: string) => void;
  onEditMaterial: (material: Material) => void; // Mantido, mas não usado diretamente aqui
}

const DeletedMaterialsSection: React.FC<DeletedMaterialsSectionProps> = ({
  deletedMaterials,
  onRestoreMaterial,
  onPermanentlyDeleteMaterial,
  onEditMaterial, // Não será usado diretamente, mas mantido na interface
}) => {
  if (deletedMaterials.length === 0) {
    return null; // Não renderiza se não houver materiais excluídos
  }

  return (
    <div className="mt-8 mb-8"> {/* Adicionado espaçamento */}
      <h2 className="text-2xl font-bold text-primary mb-6 text-center">Materiais Excluídos</h2>
      <p className="text-muted-foreground text-center mb-8">
        Aqui estão os materiais que você removeu da sua lista ativa. Você pode restaurá-los ou excluí-los permanentemente.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"> {/* Ajustado o gap */}
        {deletedMaterials.map(material => (
          <DeletedMaterialButton
            key={material.id}
            material={material}
            onRestore={onRestoreMaterial}
            onPermanentlyDelete={onPermanentlyDeleteMaterial}
          />
        ))}
      </div>
    </div>
  );
};

export default DeletedMaterialsSection;