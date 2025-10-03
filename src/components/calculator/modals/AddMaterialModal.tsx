import React, { useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import AppButton from "@/components/AppButton";
import { CheckCircle } from "lucide-react";
import MaterialForm from "../forms/MaterialForm";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { MaterialPayload } from "@/types/materials";
import { toast } from "sonner"; // Import toast for validation

interface AddMaterialModalProps {
  modalState: ReturnType<typeof useMaterialModals>;
  calculatorState: ReturnType<typeof useCalculatorState>;
}

const AddMaterialModal: React.FC<AddMaterialModalProps> = ({ modalState, calculatorState }) => {
  const { availableFunctions } = calculatorState;
  const {
    isCustomMaterialModalOpen, setIsCustomMaterialModalOpen,
    newCustomItemType,
    addCustomMaterial,
  } = modalState;

  const formRef = useRef<HTMLFormElement>(null);

  const handleFormSubmit = async (materialPayload: MaterialPayload) => {
    if (!materialPayload.name.trim()) {
      toast.error('Por favor, insira um nome para o material.');
      return;
    }
    if (materialPayload.baseQuantity <= 0 || materialPayload.fullPrice < 0) {
      toast.error('Quantidade base e preço cheio devem ser valores válidos.');
      return;
    }
    
    const payloadWithType = { ...materialPayload, type: materialPayload.type || newCustomItemType };
    await addCustomMaterial(payloadWithType);
  };

  return (
    <Dialog open={isCustomMaterialModalOpen} onOpenChange={setIsCustomMaterialModalOpen}>
      <DialogContent className="w-[90%] max-w-md p-6 flex flex-col max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-lg font-medium text-primary">Adicionar Novo Material ({newCustomItemType === 'materiaisBasicos' ? 'Básico' : newCustomItemType === 'agregados' ? 'Agregado' : 'Aditivo'})</DialogTitle>
        </DialogHeader>
        <div className="flex-grow overflow-y-auto pr-4 -mr-4">
          <MaterialForm
            ref={formRef}
            initialMaterial={null}
            onSubmit={handleFormSubmit}
            onCancel={() => setIsCustomMaterialModalOpen(false)}
            isNewMaterial={true}
            availableFunctions={availableFunctions}
            initialType={newCustomItemType} // Pass the initial type to the form
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsCustomMaterialModalOpen(false)}>
            Cancelar
          </Button>
          <AppButton type="submit" form={formRef.current?.id} onClick={() => formRef.current?.requestSubmit()}>
            <CheckCircle className="h-3 w-3 mr-2" /> Adicionar Material
          </AppButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddMaterialModal;