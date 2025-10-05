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
  const { availableFunctions } = calculatorState;
  const {
    isCustomMaterialModalOpen, setIsCustomMaterialModalOpen,
    newCustomItemType,
    addCustomMaterial,
  } = modalState;

  const formRef = useRef<HTMLFormElement>(null);
  const formId = "add-material-form";

  const handleFormSubmit = async (materialPayload: MaterialPayload) => {
    // A lógica de adicionar material já está em modalState.addCustomMaterial
    // Precisamos passar os dados do formulário para ela.
    // Como MaterialForm agora gerencia seu próprio estado e retorna o payload completo,
    // precisamos adaptar a chamada.
    // A função addCustomMaterial no useMaterialModals já usa os estados locais
    // (newCustomItemName, etc.) para construir o payload.
    // Então, o submit do formulário aqui deve apenas acionar a função addCustomMaterial.
    // Não precisamos passar o materialPayload diretamente para addCustomMaterial,
    // pois ela já coleta os dados dos estados do modal.
    await addCustomMaterial();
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
            initialMaterial={null} // É um novo material, então initialMaterial é null
            onSubmit={handleFormSubmit} // O onSubmit do formulário aciona a função de adicionar
            onCancel={() => setIsCustomMaterialModalOpen(false)}
            isNewMaterial={true}
            availableFunctions={availableFunctions}
            initialType={newCustomItemType}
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