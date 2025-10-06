import React, { useRef } from "react";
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
  const { availableFunctions, userId } = calculatorState;
  const {
    isCustomMaterialModalOpen, setIsCustomMaterialModalOpen,
    newMaterialInitialType, // Usar o tipo inicial do estado do modal
    handleAddNewMaterial,
  } = modalState;

  const formRef = useRef<HTMLFormElement>(null);
  const formId = "add-material-form";

  const handleFormSubmit = async (materialPayload: MaterialPayload) => {
    console.log("[AddMaterialModal] handleFormSubmit received payload:", materialPayload); // LINHA ADICIONADA
    await handleAddNewMaterial(materialPayload);
  };

  return (
    <Dialog open={isCustomMaterialModalOpen} onOpenChange={setIsCustomMaterialModalOpen}>
      <DialogContent className="w-[90%] max-w-md p-6 flex flex-col max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-lg font-medium text-primary">Adicionar Novo Material</DialogTitle>
        </DialogHeader>
        <div className="flex-grow overflow-y-auto pr-4 -mr-4">
          <MaterialForm
            ref={formRef}
            initialMaterial={null} // É um novo material, então initialMaterial é null
            onSubmit={handleFormSubmit} // O onSubmit do formulário aciona a função de adicionar
            onCancel={() => setIsCustomMaterialModalOpen(false)}
            isNewMaterial={true}
            availableFunctions={availableFunctions}
            initialType={newMaterialInitialType} // Passar o tipo inicial
            userId={userId} // Passar userId para o formulário
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsCustomMaterialModalOpen(false)}>
            Cancelar
          </Button>
          <AppButton type="submit" form={formId}> {/* Botão de submit para o formulário */}
            <CheckCircle className="h-4 w-4 mr-2" /> Adicionar Material
          </AppButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddMaterialModal;