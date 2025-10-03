import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Material, MaterialPayload } from "@/types/materials";
import MaterialForm from "@/components/calculator/forms/MaterialForm";
import { toast } from "sonner";

interface EditMaterialModalProps {
  isOpen: boolean;
  onClose: () => void;
  materialToEdit: Material | null;
  onSave: (materialPayload: MaterialPayload) => Promise<void>; // Alterado para aceitar MaterialPayload
  availableFunctions: string[];
}

const EditMaterialModal: React.FC<EditMaterialModalProps> = ({
  isOpen,
  onClose,
  materialToEdit,
  onSave,
  availableFunctions,
}) => {
  const handleFormSubmit = async (materialPayload: MaterialPayload) => {
    console.log("[EditMaterialModal] handleFormSubmit called with payload:", JSON.stringify(materialPayload, null, 2));
    try {
      await onSave(materialPayload); // Passa o payload completo diretamente
      toast.success("Material salvo com sucesso!");
      onClose();
    } catch (error: any) {
      console.error("[EditMaterialModal] Error saving material:", error.message);
      toast.error("Erro ao salvar material: " + error.message);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto"> {/* Aumentado sm:max-w */}
        <DialogHeader>
          <DialogTitle className="text-xl font-medium text-primary">{materialToEdit ? "Editar Material" : "Adicionar Novo Material"}</DialogTitle> {/* Aumentado text-xl */}
          <DialogDescription>
            {materialToEdit ? "Faça alterações no material existente aqui." : "Adicione um novo material à sua biblioteca."}
          </DialogDescription>
        </DialogHeader>
        <MaterialForm
          initialMaterial={materialToEdit}
          onSubmit={handleFormSubmit}
          onCancel={onClose}
          isNewMaterial={!materialToEdit}
          availableFunctions={availableFunctions}
        />
      </DialogContent>
    </Dialog>
  );
};

export default EditMaterialModal;