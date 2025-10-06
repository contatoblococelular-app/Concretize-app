import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CustomMaterial } from "@/types/materials";
import DeletedMaterialButton from "@/components/DeletedMaterialButton";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import { useCalculatorState } from "@/contexts/CalculatorContext";

interface DeletedMaterialsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DeletedMaterialsModal: React.FC<DeletedMaterialsModalProps> = ({ isOpen, onClose }) => {
  const calculatorState = useCalculatorState();
  const materialActions = useMaterialActions(calculatorState);
  const { allUserCustomMaterials } = calculatorState;

  const deletedMaterials = allUserCustomMaterials.filter(m => m.is_deleted);

  const handleRestore = async (material: CustomMaterial) => {
    await materialActions.restoreMaterial(material);
  };

  const handlePermanentDelete = async (material: CustomMaterial) => {
    await materialActions.permanentlyDeleteItem(material);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Lixeira de Materiais</DialogTitle>
          <DialogDescription>
            Restaure ou exclua permanentemente os materiais desativados.
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-y-auto space-y-2 p-1">
          {deletedMaterials.length > 0 ? (
            deletedMaterials.map(material => (
              <DeletedMaterialButton
                key={material.id}
                material={material}
                onRestore={() => handleRestore(material)}
                onPermanentlyDelete={() => handlePermanentDelete(material)}
              />
            ))
          ) : (
            <p className="text-center text-muted-foreground py-4">A lixeira está vazia.</p>
          )}
        </div>
        <DialogFooter>
          <Button onClick={onClose}>Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeletedMaterialsModal;