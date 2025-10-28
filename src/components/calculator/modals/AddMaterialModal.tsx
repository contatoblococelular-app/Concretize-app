import React, { useState, useEffect } from "react"; // Import useEffect
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import AppButton from "@/components/AppButton";
import { CheckCircle } from "lucide-react";
import MaterialForm from "../forms/MaterialForm";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { MaterialPayload } from "@/types/materials";

interface AddMaterialModalProps {
  modalState: ReturnType<typeof useMaterialModals>;
  calculatorState: ReturnType<typeof useCalculatorState>;
}

const AddMaterialModal: React.FC<AddMaterialModalProps> = ({ modalState, calculatorState }) => {
  const { availableFunctions } = calculatorState;
  const {
    isCustomMaterialModalOpen, setIsCustomMaterialModalOpen,
    newMaterialInitialType, handleAddNewMaterial,
  } = modalState;

  // Internal state for the new material form
  const [newMaterialFormState, setNewMaterialFormState] = useState<MaterialPayload>({
    name: "",
    description: "",
    traceQuantity: 1,
    traceUnit: "kg",
    baseQuantity: 1,
    baseUnit: "kg",
    fullPrice: 0,
    type: newMaterialInitialType,
    functionDescriptions: [],
    purchaseLinks: [],
    isDefault: false,
    is_deleted: false,
  });

  // Update internal form state when newMaterialInitialType changes
  useEffect(() => {
    setNewMaterialFormState(prev => ({
      ...prev,
      type: newMaterialInitialType,
    }));
  }, [newMaterialInitialType]);

  const handleFormSubmit = async (materialPayload: MaterialPayload) => {
    await handleAddNewMaterial(materialPayload);
    // Reset form state after successful submission
    setNewMaterialFormState({
      name: "",
      description: "",
      traceQuantity: 1,
      traceUnit: "kg",
      baseQuantity: 1,
      baseUnit: "kg",
      fullPrice: 0,
      type: newMaterialInitialType, // Reset to current initial type
      functionDescriptions: [],
      purchaseLinks: [],
      isDefault: false,
      is_deleted: false,
    });
  };

  const handleCloseModal = () => {
    setIsCustomMaterialModalOpen(false);
    // Reset form state when modal is closed
    setNewMaterialFormState({
      name: "",
      description: "",
      traceQuantity: 1,
      traceUnit: "kg",
      baseQuantity: 1,
      baseUnit: "kg",
      fullPrice: 0,
      type: newMaterialInitialType,
      functionDescriptions: [],
      purchaseLinks: [],
      isDefault: false,
      is_deleted: false,
    });
  };

  return (
    <Dialog open={isCustomMaterialModalOpen} onOpenChange={handleCloseModal}>
      <DialogContent className="w-[90%] max-w-md p-6 flex flex-col max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-lg font-medium text-primary">Adicionar Novo Material ({newMaterialInitialType === 'materiaisBasicos' ? 'Básico' : newMaterialInitialType === 'agregados' ? 'Agregado' : 'Aditivo'})</DialogTitle>
        </DialogHeader>
        <div className="flex-grow overflow-y-auto pr-4 -mr-4">
          <MaterialForm
            initialMaterial={newMaterialFormState}
            onSubmit={handleFormSubmit}
            onCancel={handleCloseModal}
            isNewMaterial={true}
            availableFunctions={availableFunctions}
          />
        </div>
        {/* The footer buttons are now part of the MaterialForm */}
      </DialogContent>
    </Dialog>
  );
};

export default AddMaterialModal;