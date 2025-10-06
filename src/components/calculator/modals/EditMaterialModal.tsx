import React, { useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Material, MaterialPayload } from "@/types/materials";
import MaterialForm from "@/components/calculator/forms/MaterialForm";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useMaterialActions } from "@/hooks/useMaterialActions"; // Importar useMaterialActions
import { Trash2 } from "lucide-react"; // Importar o ícone de lixeira

interface EditMaterialModalProps {
  isOpen: boolean;
  onClose: () => void;
  materialToEdit: Material | null;
  onSave: (materialPayload: MaterialPayload) => Promise<void>;
  availableFunctions: string[];
  materialActions: ReturnType<typeof useMaterialActions>; // Receber materialActions
}

const EditMaterialModal: React.FC<EditMaterialModalProps> = ({
  isOpen,
  onClose,
  materialToEdit,
  onSave,
  availableFunctions,
  materialActions, // Destruturar materialActions
}) => {
  const { userId } = useCalculatorState();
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

  const handleSoftDelete = async () => {
    if (!materialToEdit) return;
    const materialPayload: MaterialPayload = {
      ...materialToEdit,
      user_id: userId!,
      is_deleted: true,
      updated_at: new Date().toISOString(),
    };
    try {
      await materialActions.softDeleteAndRemoveActiveItem(materialPayload);
      onClose();
    } catch (error) {
      console.error("Error soft deleting material from modal:", error);
      toast.error("Erro ao desativar material.");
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
          userId={userId}
        />
        <DialogFooter className="flex flex-col sm:flex-row sm:justify-between gap-2 mt-4">
          {materialToEdit && !materialToEdit.isDefault && ( // Mostrar botão de desativar apenas para materiais personalizados e não padrão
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