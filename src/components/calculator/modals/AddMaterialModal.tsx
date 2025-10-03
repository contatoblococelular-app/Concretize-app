import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
    newCustomItemName, setNewCustomItemName,
    newCustomItemDescription, setNewCustomItemDescription,
    newCustomItemFunctionDescriptions, setNewCustomItemFunctionDescriptions,
    currentNewFunctionSelection, setCurrentNewFunctionSelection,
    addFunctionToNewMaterial, removeFunctionFromNewMaterial,
    newCustomItemPurchaseLinks, setNewCustomItemPurchaseLinks,
    newCustomItemCurrentLink, setNewCustomItemCurrentLink,
    addNewCustomPurchaseLink, removeNewCustomPurchaseLink,
    newCustomItemTraceQuantity, setNewCustomItemTraceQuantity,
    newCustomItemTraceUnit, setNewCustomItemTraceUnit,
    newCustomItemBaseQuantity, setNewCustomItemBaseQuantity,
    newCustomItemBaseUnit, setNewCustomItemBaseUnit,
    newCustomItemFullPrice, setNewCustomItemFullPrice,
    newCustomItemType,
    addCustomMaterial,
    setIsAddFunctionModalOpen,
  } = modalState;

  return (
    <Dialog open={isCustomMaterialModalOpen} onOpenChange={setIsCustomMaterialModalOpen}>
      <DialogContent className="w-[95%] max-w-lg p-8 flex flex-col max-h-[90vh]"> {/* Aumentado max-w e padding */}
        <DialogHeader>
          <DialogTitle className="text-xl font-medium text-primary">Adicionar Novo Material ({newCustomItemType === 'materiaisBasicos' ? 'Básico' : newCustomItemType === 'agregados' ? 'Agregado' : 'Aditivo'})</DialogTitle> {/* Aumentado text-xl */}
        </DialogHeader>
        <div className="flex-grow overflow-y-auto pr-4 -mr-4">
          <MaterialForm
            name={newCustomItemName}
            setName={setNewCustomItemName}
            description={newCustomItemDescription}
            setDescription={setNewCustomItemDescription}
            functionDescriptions={newCustomItemFunctionDescriptions}
            setFunctionDescriptions={setNewCustomItemFunctionDescriptions} // Adicionado
            currentFunctionSelection={currentNewFunctionSelection}
            setCurrentFunctionSelection={setCurrentNewFunctionSelection}
            addFunction={addFunctionToNewMaterial}
            removeFunction={removeFunctionFromNewMaterial}
            purchaseLinks={newCustomItemPurchaseLinks}
            setPurchaseLinks={setNewCustomItemPurchaseLinks} // Adicionado
            currentLink={newCustomItemCurrentLink}
            setCurrentLink={setNewCustomItemCurrentLink}
            addLink={addNewCustomPurchaseLink}
            removeLink={removeNewCustomPurchaseLink}
            traceQuantity={newCustomItemTraceQuantity}
            setTraceQuantity={setNewCustomItemTraceQuantity}
            traceUnit={newCustomItemTraceUnit}
            setTraceUnit={setNewCustomItemTraceUnit}
            baseQuantity={newCustomItemBaseQuantity}
            setBaseQuantity={setNewCustomItemBaseQuantity}
            baseUnit={newCustomItemBaseUnit}
            setBaseUnit={setNewCustomItemBaseUnit}
            fullPrice={newCustomItemFullPrice}
            setFullPrice={setNewCustomItemFullPrice}
            type={newCustomItemType}
            setType={() => {}} // Type is set when opening, not editable here
            availableFunctions={availableFunctions}
            onOpenAddFunctionModal={() => setIsAddFunctionModalOpen(true)}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsCustomMaterialModalOpen(false)}>
            Cancelar
          </Button>
          <AppButton onClick={addCustomMaterial}>
            <CheckCircle className="h-4 w-4 mr-2" /> Adicionar Material
          </AppButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddMaterialModal;