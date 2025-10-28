import React from "react";
import { Material, CustomMaterial } from "@/types/materials";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import MaterialCard from "./MaterialCard";
import { allDefaultMaterials } from "@/data/defaultMaterials"; // Importar materiais padrão

interface MaterialLibrarySectionProps {
  allUserCustomMaterials: CustomMaterial[]; // This is the source of truth for all custom materials (with deletion status)
  activeMaterialIds: Set<string>;
  onAddCustomMaterial: (type: Material['type']) => void;
  onDeselectAll: () => void;
}

const MaterialLibrarySection: React.FC<MaterialLibrarySectionProps> = ({
  allUserCustomMaterials,
  activeMaterialIds,
  onAddCustomMaterial,
  onDeselectAll,
}) => {
  const calculatorState = useCalculatorState();
  const materialActions = useMaterialActions(calculatorState);
  const modalState = useMaterialModals(calculatorState, materialActions);

  // 1. Combine default materials with user's custom materials
  const combinedMaterialsMap = new Map<string, Material>();

  // Add default materials first
  allDefaultMaterials.forEach(m => combinedMaterialsMap.set(m.id, { ...m, calculatedCost: 0, proportion: '0.00%' }));

  // Override with user's custom materials (including soft-deleted ones)
  // This ensures user customizations and deletion status take precedence
  allUserCustomMaterials.forEach(m => combinedMaterialsMap.set(m.id, { ...m, calculatedCost: 0, proportion: '0.00%' }));

  const allAvailableMaterials = Array.from(combinedMaterialsMap.values());

  // 2. Filter the combined list into active, inactive, and deleted
  const activeMaterials = allAvailableMaterials.filter(m => activeMaterialIds.has(m.id) && !m.is_deleted);
  const inactiveMaterials = allAvailableMaterials.filter(m => !activeMaterialIds.has(m.id) && !m.is_deleted);
  const deletedMaterials = allAvailableMaterials.filter(m => m.is_deleted);

  return (
    <div className="bg-card rounded-lg shadow-md p-4 sm:p-6 border border-border">
      <div className="flex justify-between items-center mb-4 pb-2 border-b border-border">
        <h3 className="text-xl font-semibold text-primary">Mural de Materiais</h3>
        <div className="flex gap-2">
          <Button variant="outline" className="h-9 px-3 text-sm" onClick={() => onAddCustomMaterial('materiaisBasicos')}>
            <Plus className="h-4 w-4 mr-1" /> Adicionar Material
          </Button>
          <Button variant="outline" className="h-9 px-3 text-sm" onClick={onDeselectAll}>
            <X className="h-4 w-4 mr-1" /> Desmarcar Todos
          </Button>
        </div>
      </div>

      {/* Active Materials */}
      {activeMaterials.length > 0 && (
        <div className="mb-6">
          <h4 className="text-lg font-semibold text-foreground mb-3">Materiais Ativos</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {activeMaterials.map((material) => (
              <MaterialCard
                key={material.id}
                material={material}
                materialActions={materialActions}
                calculatorState={calculatorState}
                modalState={modalState}
              />
            ))}
          </div>
        </div>
      )}

      {/* Inactive Materials */}
      {inactiveMaterials.length > 0 && (
        <div className="mb-6">
          <h4 className="text-lg font-semibold text-foreground mb-3">Outros Materiais</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {inactiveMaterials.map((material) => (
              <MaterialCard
                key={material.id}
                material={material}
                materialActions={materialActions}
                calculatorState={calculatorState}
                modalState={modalState}
              />
            ))}
          </div>
        </div>
      )}

      {/* Deleted Custom Materials */}
      {deletedMaterials.length > 0 && (
        <div className="mb-6">
          <h4 className="text-lg font-semibold text-foreground mb-3">Materiais Desativados</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {deletedMaterials.map((material) => (
              <MaterialCard
                key={material.id}
                material={material}
                materialActions={materialActions}
                calculatorState={calculatorState}
                modalState={modalState}
              />
            ))}
          </div>
        </div>
      )}

      {allAvailableMaterials.length === 0 && (
        <p className="text-center text-muted-foreground py-4">Nenhum material disponível. Adicione um novo material!</p>
      )}
    </div>
  );
};

export default MaterialLibrarySection;