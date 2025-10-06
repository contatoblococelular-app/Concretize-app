import React, { useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Material, MaterialPayload } from "@/types/materials";
import MaterialForm from "@/components/calculator/forms/MaterialForm";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCalculatorState } from "@/contexts/CalculatorContext"; // Importar useCalculatorState

interface EditMaterialModalProps {
  isOpen: boolean;
  onClose: () => void;
  materialToEdit: Material | null;
  onSave: (materialPayload: MaterialPayload) => Promise<void>;
  availableFunctions: string[];
}

const EditMaterialModal: React.FC<EditMaterialModalProps> = ({
  isOpen,
  onClose,
  materialToEdit,
  onSave,
  availableFunctions,
}) => {
  const { userId } = useCalculatorState(); // Obter userId do contexto
  const formRef = useRef<HTMLFormElement>(null);
  const formId = materialToEdit ? `edit-material-form-${materialToEdit.id}` : "new-material-form-edit-modal";

  const handleFormSubmit = async (materialPayload: MaterialPayload) => {
    console.log("[EditMaterialModal] handleFormSubmit called with payload:", JSON.stringify(materialPayload, null, 2));
    try {
      await onSave(materialPayload);
      toast.success("Material salvo com sucesso!");
      onClose();
    } catch (error: any) {
      console.error("[EditMaterialModal] Error saving material:", error.message);
      toast.error("Erro ao salvar material: " + error.message);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{materialToEdit ? "Editar Material" : "Adicionar Novo Material"}</DialogTitle>
          <DialogDescription>
            {materialToEdit ? "Faça alterações no material existente aqui." : "Adicione um novo material à sua biblioteca."}
          </DialogDescription>
        </DialogHeader>
        <MaterialForm
          ref={formRef}
          initialMaterial={materialToEdit}
          onSubmit={handleFormSubmit}
          onCancel={onClose}
          isNewMaterial={!materialToEdit}
          availableFunctions={availableFunctions}
          userId={userId} // Passar userId para o formulário
        />
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" form={formId}>Salvar Alterações</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditMaterialModal;