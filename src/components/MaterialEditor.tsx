import React from "react";
import MaterialCategorySection from "@/components/MaterialCategorySection";
import { useCalculatorState } from "@/hooks/useCalculatorState";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import { Material } from "@/types/materials";

interface MaterialEditorProps {
  calculatorState: ReturnType<typeof useCalculatorState>;
  materialActions: ReturnType<typeof useMaterialActions>;
  materialModals: ReturnType<typeof useMaterialModals>;
}

const MaterialEditor: React.FC<MaterialEditorProps> = ({
  calculatorState,
  materialActions,
  materialModals,
}) => {
  const {
    allUserCustomMaterials,
    activeMaterialIds,
  } = calculatorState;

  const {
    handleAddMaterial,
    restoreCustomItem,
    permanentlyDeleteCustomItem,
  } = materialActions;

  const {
    openEditMaterialModal,
    handleAddCustomMaterialToCategory,
  } = materialModals;

  // Filter default materials (from allDefaultMaterials)
  const allDefaultMaterials = calculatorState.basicMaterials
    .concat(calculatorState.aggregates)
    .concat(calculatorState.additives)
    .filter(m => m.isDefault);

  const getDefaultMaterialsByType = (type: Material['type']) =>
    allDefaultMaterials.filter(m => m.type === type);

  // Filter active and deleted custom materials
  const getActiveCustomMaterialsByType = (type: Material['type']) =>
    allUserCustomMaterials.filter(m => m.type === type && !m.is_deleted);

  const getDeletedCustomMaterialsByType = (type: Material['type']) =>
    allUserCustomMaterials.filter(m => m.type === type && m.is_deleted);

  return (
    <div className="grid grid-cols-1 gap-8">
      <MaterialCategorySection
        title="Materiais Básicos"
        type="materiaisBasicos"
        defaultMaterials={getDefaultMaterialsByType('materiaisBasicos')}
        activeCustomMaterials={getActiveCustomMaterialsByType('materiaisBasicos')}
        deletedCustomMaterials={getDeletedCustomMaterialsByType('materiaisBasicos')}
        activeMaterialIds={activeMaterialIds}
        onAddMaterial={handleAddMaterial}
        onEditMaterial={openEditMaterialModal}
        onRestoreMaterial={restoreCustomItem}
        onPermanentlyDeleteMaterial={permanentlyDeleteCustomItem}
        onAddCustomMaterialToCategory={handleAddCustomMaterialToCategory}
      />

      <MaterialCategorySection
        title="Agregados"
        type="agregados"
        defaultMaterials={getDefaultMaterialsByType('agregados')}
        activeCustomMaterials={getActiveCustomMaterialsByType('agregados')}
        deletedCustomMaterials={getDeletedCustomMaterialsByType('agregados')}
        activeMaterialIds={activeMaterialIds}
        onAddMaterial={handleAddMaterial}
        onEditMaterial={openEditMaterialModal}
        onRestoreMaterial={restoreCustomItem}
        onPermanentlyDeleteMaterial={permanentlyDeleteCustomItem}
        onAddCustomMaterialToCategory={handleAddCustomMaterialToCategory}
      />

      <MaterialCategorySection
        title="Aditivos"
        type="aditivos"
        defaultMaterials={getDefaultMaterialsByType('aditivos')}
        activeCustomMaterials={getActiveCustomMaterialsByType('aditivos')}
        deletedCustomMaterials={getDeletedCustomMaterialsByType('aditivos')}
        activeMaterialIds={activeMaterialIds}
        onAddMaterial={handleAddMaterial}
        onEditMaterial={openEditMaterialModal}
        onRestoreMaterial={restoreCustomItem}
        onPermanentlyDeleteMaterial={permanentlyDeleteCustomItem}
        onAddCustomMaterialToCategory={handleAddCustomMaterialToCategory}
      />
    </div>
  );
};

export default MaterialEditor;