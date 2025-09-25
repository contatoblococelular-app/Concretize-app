import React from "react";
import MaterialCard from "./MaterialCard";
import { Material } from "@/types/materials";
import { Plus, Redo } from "lucide-react"; // Importando o ícone Plus e Redo

interface MaterialWallProps {
  availableMaterials: Material[]; // Agora são os materiais padrão que NÃO estão ocultos
  deletedCustomMaterials: Material[]; // Materiais personalizados que foram removidos do traço
  onAddMaterial: (material: Material) => void;
  onEditMaterial: (material: Material) => void;
  activeMaterialIds: Set<string>;
  onAddCustomMaterialToCategory: (type: Material['type']) => void;
  onHideDefaultMaterial: (materialId: string) => void; // Nova prop para ocultar material padrão
  onRestoreDefaultMaterial: (materialId: string) => void; // Nova prop para restaurar material padrão
  onPermanentlyDeleteCustomMaterial: (materialId: string) => void; // Nova prop para excluir permanentemente material personalizado
}

const MaterialWall: React.FC<MaterialWallProps> = ({ 
  availableMaterials, 
  deletedCustomMaterials, 
  onAddMaterial, 
  onEditMaterial, 
  activeMaterialIds, 
  onAddCustomMaterialToCategory,
  onHideDefaultMaterial,
  onRestoreDefaultMaterial,
  onPermanentlyDeleteCustomMaterial,
}) => {
  const basicMaterials = availableMaterials.filter(m => m.type === 'materiaisBasicos');
  const aggregates = availableMaterials.filter(m => m.type === 'agregados');
  const additives = availableMaterials.filter(m => m.type === 'aditivos');

  const deletedCustomBasic = deletedCustomMaterials.filter(m => m.type === 'materiaisBasicos');
  const deletedCustomAggregates = deletedCustomMaterials.filter(m => m.type === 'agregados');
  const deletedCustomAdditives = deletedCustomMaterials.filter(m => m.type === 'aditivos');

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-bold text-primary mb-6 text-center">Mural de Materiais Disponíveis</h2>

      {/* Materiais Básicos */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold text-foreground mb-4 border-b pb-2">Materiais Básicos</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {basicMaterials.map(material => (
            <MaterialCard
              key={material.id}
              material={material}
              onAdd={onAddMaterial}
              onEdit={onEditMaterial}
              isAdded={activeMaterialIds.has(material.id)}
              isDefault={material.isDefault}
              onHide={onHideDefaultMaterial} // Passar a função de ocultar
            />
          ))}
          {deletedCustomBasic.map(material => (
            <MaterialCard
              key={material.id}
              material={material}
              onAdd={onAddMaterial}
              onEdit={onEditMaterial}
              isAdded={activeMaterialIds.has(material.id)}
              isDefault={material.isDefault}
              isDeletedCustom={true} // Indicar que é um material personalizado excluído
              onRestore={onRestoreDefaultMaterial} // Passar a função de restaurar
              onPermanentlyDelete={onPermanentlyDeleteCustomMaterial} // Passar a função de exclusão permanente
            />
          ))}
          <div 
            className="flex items-center justify-center p-6 border-2 border-dashed border-muted-foreground/30 rounded-lg hover:border-primary transition-colors cursor-pointer"
            onClick={() => onAddCustomMaterialToCategory('materiaisBasicos')}
          >
            <Plus className="h-8 w-8 text-muted-foreground hover:text-primary" />
          </div>
        </div>
      </div>

      {/* Agregados */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold text-foreground mb-4 border-b pb-2">Agregados</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {aggregates.map(material => (
            <MaterialCard
              key={material.id}
              material={material}
              onAdd={onAddMaterial}
              onEdit={onEditMaterial}
              isAdded={activeMaterialIds.has(material.id)}
              isDefault={material.isDefault}
              onHide={onHideDefaultMaterial}
            />
          ))}
          {deletedCustomAggregates.map(material => (
            <MaterialCard
              key={material.id}
              material={material}
              onAdd={onAddMaterial}
              onEdit={onEditMaterial}
              isAdded={activeMaterialIds.has(material.id)}
              isDefault={material.isDefault}
              isDeletedCustom={true}
              onRestore={onRestoreDefaultMaterial}
              onPermanentlyDelete={onPermanentlyDeleteCustomMaterial}
            />
          ))}
          <div 
            className="flex items-center justify-center p-6 border-2 border-dashed border-muted-foreground/30 rounded-lg hover:border-primary transition-colors cursor-pointer"
            onClick={() => onAddCustomMaterialToCategory('agregados')}
          >
            <Plus className="h-8 w-8 text-muted-foreground hover:text-primary" />
          </div>
        </div>
      </div>

      {/* Aditivos */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold text-foreground mb-4 border-b pb-2">Aditivos</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {additives.map(material => (
            <MaterialCard
              key={material.id}
              material={material}
              onAdd={onAddMaterial}
              onEdit={onEditMaterial}
              isAdded={activeMaterialIds.has(material.id)}
              isDefault={material.isDefault}
              onHide={onHideDefaultMaterial}
            />
          ))}
          {deletedCustomAdditives.map(material => (
            <MaterialCard
              key={material.id}
              material={material}
              onAdd={onAddMaterial}
              onEdit={onEditMaterial}
              isAdded={activeMaterialIds.has(material.id)}
              isDefault={material.isDefault}
              isDeletedCustom={true}
              onRestore={onRestoreDefaultMaterial}
              onPermanentlyDelete={onPermanentlyDeleteCustomMaterial}
            />
          ))}
          <div 
            className="flex items-center justify-center p-6 border-2 border-dashed border-muted-foreground/30 rounded-lg hover:border-primary transition-colors cursor-pointer"
            onClick={() => onAddCustomMaterialToCategory('aditivos')}
          >
            <Plus className="h-8 w-8 text-muted-foreground hover:text-primary" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MaterialWall;