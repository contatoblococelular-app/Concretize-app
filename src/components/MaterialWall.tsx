import React from "react";
import MaterialCard from "./MaterialCard";
import { Material } from "@/types/materials";

interface MaterialWallProps {
  availableMaterials: Material[];
  deletedCustomMaterials: Material[]; // Nova prop para materiais personalizados excluídos
  onAddMaterial: (material: Material) => void;
  onEditMaterial: (material: Material) => void; // Nova prop para edição
  activeMaterialIds: Set<string>;
}

const MaterialWall: React.FC<MaterialWallProps> = ({ availableMaterials, deletedCustomMaterials, onAddMaterial, onEditMaterial, activeMaterialIds }) => {
  const basicMaterials = availableMaterials.filter(m => m.type === 'materiaisBasicos');
  const aggregates = availableMaterials.filter(m => m.type === 'agregados');
  const additives = availableMaterials.filter(m => m.type === 'aditivos');

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-bold text-primary mb-6 text-center">Mural de Materiais Disponíveis</h2>

      {basicMaterials.length > 0 && (
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-foreground mb-4 border-b pb-2">Materiais Básicos</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {basicMaterials.map(material => (
              <MaterialCard
                key={material.id}
                material={material}
                onAdd={onAddMaterial}
                onEdit={onEditMaterial} // Passando a função de edição
                isAdded={activeMaterialIds.has(material.id)}
              />
            ))}
          </div>
        </div>
      )}

      {aggregates.length > 0 && (
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-foreground mb-4 border-b pb-2">Agregados</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {aggregates.map(material => (
              <MaterialCard
                key={material.id}
                material={material}
                onAdd={onAddMaterial}
                onEdit={onEditMaterial} // Passando a função de edição
                isAdded={activeMaterialIds.has(material.id)}
              />
            ))}
          </div>
        </div>
      )}

      {additives.length > 0 && (
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-foreground mb-4 border-b pb-2">Aditivos</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {additives.map(material => (
              <MaterialCard
                key={material.id}
                material={material}
                onAdd={onAddMaterial}
                onEdit={onEditMaterial} // Passando a função de edição
                isAdded={activeMaterialIds.has(material.id)}
              />
            ))}
          </div>
        </div>
      )}

      {deletedCustomMaterials.length > 0 && (
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-foreground mb-4 border-b pb-2">Materiais Personalizados (Excluídos)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {deletedCustomMaterials.map(material => (
              <MaterialCard
                key={material.id}
                material={material}
                onAdd={onAddMaterial}
                onEdit={onEditMaterial} // Passando a função de edição
                isAdded={activeMaterialIds.has(material.id)} // Um material excluído não deve estar ativo
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MaterialWall;