import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import AppButton from "@/components/AppButton";
import { Trash2 } from "lucide-react";
import MaterialForm from "../forms/MaterialForm";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { MaterialPayload } from "@/types/materials"; // Import MaterialPayload
import { toast } from "sonner"; // Import toast

interface EditMaterialModalProps {
  modalState: ReturnType<typeof useMaterialModals>;
  calculatorState: ReturnType<typeof useCalculatorState>;
  materialActions: ReturnType<typeof useMaterialActions>;
}

const EditMaterialModal: React.FC<EditMaterialModalProps> = ({ modalState, calculatorState, materialActions }) => {
  const { availableFunctions, userId } = calculatorState; // Get userId from calculatorState
  const {
    isEditMaterialModalOpen, setIsEditMaterialModalOpen,
    editingMaterial,
    editMaterialName, setEditMaterialName,
    editMaterialDescription, setEditMaterialDescription,
    editMaterialFunctionDescriptions, setEditMaterialFunctionDescriptions,
    currentEditFunctionSelection, setCurrentEditFunctionSelection,
    addFunctionToEditMaterial, removeFunctionFromEditMaterial,
    editMaterialPurchaseLinks, setEditMaterialPurchaseLinks,
    editMaterialCurrentLink, setEditMaterialCurrentLink,
    addEditPurchaseLink, removeEditPurchaseLink,
    editMaterialTraceQuantity, setEditMaterialTraceQuantity,
    editMaterialTraceUnit, setEditMaterialTraceUnit,
    editMaterialBaseQuantity, setEditMaterialBaseQuantity,
    editMaterialBaseUnit, setEditMaterialBaseUnit,
    editMaterialFullPrice, setEditMaterialFullPrice,
    editMaterialType, setEditMaterialType,
    saveEditedMaterialHandler,
    setIsAddFunctionModalOpen,
  } = modalState;

  const { permanentlyDeleteItem } = materialActions;

  const handlePermanentDelete = () => {
    if (!userId) {
      toast.error("Você precisa estar logado para excluir materiais.");
      return;
    }
    if (editingMaterial) {
      const materialPayload: MaterialPayload = {
        ...editingMaterial,
        user_id: userId, // Ensure user_id is always present
        functionDescriptions: editingMaterial.functionDescriptions || [],
        purchaseLinks: editingMaterial.purchaseLinks || [],
      };
      permanentlyDeleteItem(materialPayload);
      setIsEditMaterialModalOpen(false);
    }
  };

  return (
    <Dialog open={isEditMaterialModalOpen} onOpenChange={setIsEditMaterialModalOpen}>
      <DialogContent className="w-[90%] max-w-md p-6 flex flex-col max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-lg font-medium text-primary">Editar Material: {editMaterialName}</DialogTitle>
        </DialogHeader>
        <div className="flex-grow overflow-y-auto pr-4 -mr-4">
          <MaterialForm
            name={editMaterialName}
            setName={setEditMaterialName}
            description={editMaterialDescription}
            setDescription={setEditMaterialDescription}
            functionDescriptions={editMaterialFunctionDescriptions}
            setFunctionDescriptions={setEditMaterialFunctionDescriptions}
            currentFunctionSelection={currentEditFunctionSelection}
            setCurrentFunctionSelection={setCurrentEditFunctionSelection}
            addFunction={addFunctionToEditMaterial}
            removeFunction={removeFunctionFromEditMaterial}
            purchaseLinks={editMaterialPurchaseLinks}
            setPurchaseLinks={setEditMaterialPurchaseLinks}
            currentLink={editMaterialCurrentLink}
            setCurrentLink={setEditMaterialCurrentLink}
            addLink={addEditPurchaseLink}
            removeLink={removeEditPurchaseLink}
            traceQuantity={editMaterialTraceQuantity}
            setTraceQuantity={setEditMaterialTraceQuantity}
            traceUnit={editMaterialTraceUnit}
            setTraceUnit={setEditMaterialTraceUnit}
            baseQuantity={editMaterialBaseQuantity}
            setBaseQuantity={setEditMaterialBaseQuantity}
            baseUnit={editMaterialBaseUnit}
            setBaseUnit={setEditMaterialBaseUnit}
            fullPrice={editMaterialFullPrice}
            setFullPrice={setEditMaterialFullPrice}
            type={editMaterialType}
            setType={setEditMaterialType}
            availableFunctions={availableFunctions}
            onOpenAddFunctionModal={() => setIsAddFunctionModalOpen(true)}
          />
        </div>
        <DialogFooter className="flex w-full flex-wrap items-center justify-between gap-y-2 pt-4">
          <div>
            {editingMaterial && !editingMaterial.isDefault && (
              <Button variant="destructive" onClick={handlePermanentDelete}>
                <Trash2 className="mr-2 h-4 w-4" /> Excluir Permanentemente
              </Button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setIsEditMaterialModalOpen(false)}>
              Cancelar
            </Button>
            <AppButton onClick={saveEditedMaterialHandler}>
              Salvar Alterações
            </AppButton>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditMaterialModal;