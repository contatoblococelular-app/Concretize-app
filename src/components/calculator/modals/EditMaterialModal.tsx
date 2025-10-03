import React, { useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Material, MaterialPayload } from "@/types/materials";
import MaterialForm from "@/components/calculator/forms/MaterialForm";
import { Button } from "@/components/ui/button";
import AppButton from "@/components/AppButton";
import { Save } from "lucide-react";
import { toast } from "sonner";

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
  const formRef = useRef<HTMLFormElement>(null);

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
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto"> {/* Revertido sm:max-w */}
        <DialogHeader>
          <DialogTitle className="text-lg font-medium text-primary">{materialToEdit ? "Editar Material" : "Adicionar Novo Material"}</DialogTitle> {/* Revertido text-lg */}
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
        />
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <AppButton type="submit" form={formRef.current?.id} onClick={() => formRef.current?.requestSubmit()}>
            <Save className="h-3 w-3 mr-2" /> Salvar Alterações {/* Revertido h-3 w-3 */}
          </AppButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditMaterialModal;