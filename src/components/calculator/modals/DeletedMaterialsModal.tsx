import React, { useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import DeletedMaterialButton from "@/components/DeletedMaterialButton";
import { Button } from "@/components/ui/button";
import { RefreshCcw } from "lucide-react";
import { toast } from "sonner";

interface DeletedMaterialsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DeletedMaterialsModal: React.FC<DeletedMaterialsModalProps> = ({ isOpen, onClose }) => {
  const calculatorState = useCalculatorState();
  const { allUserCustomMaterials, fetchUserData, userId, saveCustomMaterialToSupabase } = calculatorState; // Corrected
  const { permanentlyDeleteItem } = useMaterialActions(calculatorState); // Corrected

  const deletedMaterials = useMemo(() => {
    return allUserCustomMaterials.filter(m => m.is_deleted);
  }, [allUserCustomMaterials]);

  const handleRestoreMaterial = async (materialId: string) => {
    if (!userId) {
      toast.error("Você precisa estar logado para restaurar materiais.");
      return;
    }
    const materialToRestore = allUserCustomMaterials.find(m => m.id === materialId);
    if (materialToRestore) {
      const updatedMaterial = {
        ...materialToRestore,
        is_deleted: false,
        updated_at: new Date().toISOString(),
      };
      try {
        await saveCustomMaterialToSupabase(updatedMaterial);
        await fetchUserData();
        toast.success(`Material "${materialToRestore.name}" restaurado com sucesso!`);
      } catch (error: any) {
        console.error("Error restoring material:", error.message);
        toast.error("Erro ao restaurar material.");
      }
    }
  };

  const handlePermanentlyDeleteMaterial = async (materialId: string) => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir materiais permanentemente.");
      return;
    }
    const materialToDelete = allUserCustomMaterials.find(m => m.id === materialId);
    if (materialToDelete) {
      if (!window.confirm(`Tem certeza que deseja excluir "${materialToDelete.name}" PERMANENTEMENTE? Esta ação não pode ser desfeita.`)) {
        return;
      }
      try {
        await permanentlyDeleteItem(materialToDelete);
        await fetchUserData();
        toast.success(`Material "${materialToDelete.name}" excluído permanentemente.`);
      } catch (error: any) {
        console.error("Error permanently deleting material:", error.message);
        toast.error("Erro ao excluir material permanentemente.");
      }
    }
  };

  const handleRestoreAll = async () => {
    if (!userId) {
      toast.error("Você precisa estar logado para restaurar todos os materiais.");
      return;
    }
    if (!window.confirm("Tem certeza que deseja restaurar TODOS os materiais da lixeira?")) {
      return;
    }

    const loadingToast = toast.loading("Restaurando todos os materiais...");
    const materialsToRestore = deletedMaterials.map(m => ({
      ...m,
      is_deleted: false,
      updated_at: new Date().toISOString(),
    }));

    try {
      await calculatorState.batchUpsertCustomMaterialsToSupabase(materialsToRestore);
      await fetchUserData();
      toast.dismiss(loadingToast);
      toast.success("Todos os materiais foram restaurados!");
    } catch (error: any) {
      toast.dismiss(loadingToast);
      console.error("Error restoring all materials:", error.message);
      toast.error("Erro ao restaurar todos os materiais.");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Lixeira de Materiais</DialogTitle>
          <DialogDescription>
            Materiais desativados ou excluídos temporariamente. Você pode restaurá-los ou excluí-los permanentemente.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-3">
          {deletedMaterials.length === 0 ? (
            <p className="text-center text-muted-foreground">A lixeira está vazia.</p>
          ) : (
            <>
              <div className="flex justify-end mb-4">
                <Button variant="outline" onClick={handleRestoreAll} className="flex items-center gap-2">
                  <RefreshCcw className="h-4 w-4" /> Restaurar Todos
                </Button>
              </div>
              {deletedMaterials.map(material => (
                <DeletedMaterialButton
                  key={material.id}
                  material={material}
                  onRestore={handleRestoreMaterial}
                  onPermanentlyDelete={handlePermanentlyDeleteMaterial}
                />
              ))}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeletedMaterialsModal;