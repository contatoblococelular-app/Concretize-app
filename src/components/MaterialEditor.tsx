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
    removeItem, // Agora removeItem será usado para soft delete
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

  // Agora, MaterialCategorySection receberá TODOS os materiais personalizados,
  // e o MaterialCard fará a diferenciação visual e de botões.
  const getAllCustomMaterialsByType = (type: Material['type']) =>
    allUserCustomMaterials.filter(m => m.type === type);

  return (
    <div className="grid grid-cols-1 gap-8">
      <MaterialCategorySection
        title="Materiais Básicos"
        type="materiaisBasicos"
        defaultMaterials={getDefaultMaterialsByType('materiaisBasicos')}
        allCustomMaterials={getAllCustomMaterialsByType('materiaisBasicos')} // Passando todos os custom materials
        activeMaterialIds={activeMaterialIds}
        onAddMaterial={handleAddMaterial}
        onEditMaterial={openEditMaterialModal}
        onAddCustomMaterialToCategory={handleAddCustomMaterialToCategory}
        onRemoveMaterial={removeItem} // Passa removeItem para soft delete
        onRestoreMaterial={restoreCustomItem} // Passa restoreCustomItem
        onPermanentlyDeleteMaterial={permanentlyDeleteCustomItem} // Passa permanentlyDeleteCustomItem
      />

      <MaterialCategorySection
        title="Agregados"
        type="agregados"
        defaultMaterials={getDefaultMaterialsByType('agregados')}
        allCustomMaterials={getAllCustomMaterialsByType('agregados')}
        activeMaterialIds={activeMaterialIds}
        onAddMaterial={handleAddMaterial}
        onEditMaterial={openEditMaterialModal}
        onAddCustomMaterialToCategory={handleAddCustomMaterialToCategory}
        onRemoveMaterial={removeItem}
        onRestoreMaterial={restoreCustomItem}
        onPermanentlyDeleteMaterial={permanentlyDeleteCustomItem}
      />

      <MaterialCategorySection
        title="Aditivos"
        type="aditivos"
        defaultMaterials={getDefaultMaterialsByType('aditivos')}
        allCustomMaterials={getAllCustomMaterialsByType('aditivos')}
        activeMaterialIds={activeMaterialIds}
        onAddMaterial={handleAddMaterial}
        onEditMaterial={openEditMaterialModal}
        onAddCustomMaterialToCategory={handleAddCustomMaterialToCategory}
        onRemoveMaterial={removeItem}
        onRestoreMaterial={restoreCustomItem}
        onPermanentlyDeleteMaterial={permanentlyDeleteCustomItem}
      />
    </div>
  );
};

export default MaterialEditor;