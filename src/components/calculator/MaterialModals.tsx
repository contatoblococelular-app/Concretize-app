import React from "react";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import AddMaterialModal from "./modals/AddMaterialModal";
import EditMaterialModal from "./modals/EditMaterialModal";
import AddFunctionModal from "./modals/AddFunctionModal";

interface MaterialModalsProps {
  modalState: ReturnType<typeof useMaterialModals>;
  calculatorState: ReturnType<typeof useCalculatorState>;
  materialActions: ReturnType<typeof useMaterialActions>;
}

const MaterialModals: React.FC<MaterialModalsProps> = ({ modalState, calculatorState, materialActions }) => {
  return (
    <>
      <AddMaterialModal modalState={modalState} calculatorState={calculatorState} />
      <EditMaterialModal
        isOpen={modalState.isEditMaterialModalOpen}
        onClose={() => modalState.setIsEditMaterialModalOpen(false)}
        materialToEdit={modalState.editingMaterial}
        onSave={modalState.saveEditedMaterialHandler}
        availableFunctions={calculatorState.availableFunctions} // PASSANDO A NOVA PROPRIEDADE
      />
      <AddFunctionModal
        isOpen={modalState.isAddFunctionModalOpen}
        onOpenChange={modalState.setIsAddFunctionModalOpen}
        newFunctionInput={modalState.newFunctionInput}
        setNewFunctionInput={modalState.setNewFunctionInput}
        onAddFunction={modalState.handleAddFunction}
      />
    </>
  );
};

export default MaterialModals;