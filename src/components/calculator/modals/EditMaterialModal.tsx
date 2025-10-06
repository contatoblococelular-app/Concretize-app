import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import MaterialForm from "@/components/calculator/forms/MaterialForm"; // Importação padrão corrigida
import { Material, CustomMaterial, MaterialPayload } from "@/types/materials";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { toast } from "sonner";

interface EditMaterialModalProps {
  isOpen: boolean;
  onClose: () => void;
  materialToEdit: Material | null;
  onSave: (material: CustomMaterial) => Promise<void>;
  availableFunctions: string[];
}

const EditMaterialModal: React.FC<EditMaterialModalProps> = ({
  isOpen,
  onClose,
  materialToEdit,
  onSave,
  availableFunctions,
}) => {
  const { userId } = useCalculatorState();
  const [editedMaterial, setEditedMaterial] = useState<CustomMaterial | null>(null);

  useEffect(() => {
    if (isOpen && materialToEdit) {
      // Certifique-se de que materialToEdit é do tipo CustomMaterial para o estado
      setEditedMaterial({
        ...materialToEdit,
        user_id: materialToEdit.user_id || userId || '', // Garante user_id
        description: materialToEdit.description || null, // Descrição pode ser nula
        functionDescriptions: materialToEdit.functionDescriptions || [],
        purchaseLinks: materialToEdit.purchaseLinks || [],
        isDefault: materialToEdit.isDefault || false,
        is_deleted: materialToEdit.is_deleted || false,
        created_at: materialToEdit.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    } else {
      setEditedMaterial(null);
    }
  }, [isOpen, materialToEdit, userId]);

  const handleFormChange = (updatedFields: Partial<CustomMaterial>) => {
    if (editedMaterial) {
      setEditedMaterial(prev => (prev ? { ...prev, ...updatedFields } : null));
    }
  };

  const handleSubmit = async () => {
    if (!editedMaterial) {
      toast.error("Nenhum material para salvar.");
      return;
    }
    if (!editedMaterial.name.trim()) {
      toast.error("O nome do material é obrigatório.");
      return;
    }
    if (!userId) {
      toast.error("Usuário não autenticado. Por favor, faça login.");
      return;
    }

    // O onSave espera um CustomMaterial, então passamos o editedMaterial diretamente
    await onSave(editedMaterial);
    onClose();
  };

  if (!isOpen || !editedMaterial) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Material</DialogTitle>
          <DialogDescription>
            Faça alterações no seu material personalizado aqui. Clique em salvar quando terminar.
          </DialogDescription>
        </DialogHeader>
        <MaterialForm
          material={editedMaterial}
          onFormChange={handleFormChange}
          availableFunctions={availableFunctions}
        />
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSubmit}>Salvar Alterações</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditMaterialModal;