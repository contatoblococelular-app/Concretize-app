import React, { useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Material, MaterialPayload } from "@/types/materials";
import MaterialForm from "@/components/calculator/forms/MaterialForm";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import { Trash2 } from "lucide-react";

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
  const calculatorState = useCalculatorState();
  const materialActions = useMaterialActions(calculatorState);
  const { userId } = calculatorState;
  const formRef = useRef<HTMLFormElement>(null);
  const formId = materialToEdit ? `edit-material-form-${materialToEdit.id}` : "new-material-form-edit-modal";

  const handleFormSubmit = async (materialPayload: MaterialPayload) => {
    try {
      await onSave(materialPayload);
      // onClose() will be called by onSave's success path
    } catch (error: any) {
      console.error("[EditMaterialModal] Error saving material:", error.message);
      toast.error("Erro ao salvar material: " + error.message);
    }
  };

  const handleSoftDelete = async () => {
    if (!materialToEdit) return;
    await materialActions.softDeleteAndRemoveActiveItem(materialToEdit);
    onClose();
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
          formId={formId}
          userId={userId}
        />
        <DialogFooter className="flex flex-col sm:flex-row sm:justify-between gap-2 mt-4">
          {materialToEdit && !materialToEdit.isDefault && (
            <Button
              variant="destructive"
              onClick={handleSoftDelete}
              className="flex items-center gap-2"
            >
              <Trash2 className="h-4 w-4" /> Desativar Material
            </Button>
          )}
          <div className="flex gap-2 justify-end w-full sm:w-auto">
            <Button variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" form={formId}>Salvar Alterações</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditMaterialModal;