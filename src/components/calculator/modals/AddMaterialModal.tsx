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
import { CustomMaterial, MaterialPayload } from "@/types/materials";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { toast } from "sonner";
import { v4 as uuidv4 } from 'uuid';

interface AddMaterialModalProps {
  modalState: {
    isCustomMaterialModalOpen: boolean;
    setIsCustomMaterialModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
    newMaterialInitialType: 'materiaisBasicos' | 'agregados' | 'aditivos';
    handleAddNewMaterial: (material: CustomMaterial) => Promise<void>;
  };
  calculatorState: ReturnType<typeof useCalculatorState>;
}

const AddMaterialModal: React.FC<AddMaterialModalProps> = ({ modalState, calculatorState }) => {
  const { isCustomMaterialModalOpen, setIsCustomMaterialModalOpen, newMaterialInitialType, handleAddNewMaterial } = modalState;
  const { userId, availableFunctions } = calculatorState;

  const initialMaterialState: CustomMaterial = {
    id: uuidv4(),
    user_id: userId || '',
    name: "",
    description: null, // Descrição pode ser nula
    functionDescriptions: [],
    purchaseLinks: [],
    traceQuantity: 0,
    traceUnit: "kg",
    baseQuantity: 0,
    baseUnit: "kg",
    fullPrice: 0,
    type: newMaterialInitialType,
    isDefault: false,
    is_deleted: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const [newMaterial, setNewMaterial] = useState<CustomMaterial>(initialMaterialState);

  useEffect(() => {
    if (isCustomMaterialModalOpen) {
      setNewMaterial({
        ...initialMaterialState,
        id: uuidv4(), // Garante um novo ID para cada abertura
        user_id: userId || '',
        type: newMaterialInitialType,
      });
    }
  }, [isCustomMaterialModalOpen, newMaterialInitialType, userId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFormChange = (updatedFields: Partial<CustomMaterial>) => {
    setNewMaterial(prev => ({ ...prev, ...updatedFields }));
  };

  const handleSubmit = async () => {
    if (!newMaterial.name.trim()) {
      toast.error("O nome do material é obrigatório.");
      return;
    }
    if (!userId) {
      toast.error("Usuário não autenticado. Por favor, faça login.");
      return;
    }

    const materialPayload: MaterialPayload = {
      ...newMaterial,
      user_id: userId,
      name: newMaterial.name.trim(),
      description: newMaterial.description?.trim() || null,
      // 'observations' removido, pois não pertence a materiais
      function_descriptions: newMaterial.functionDescriptions,
      purchase_links: newMaterial.purchaseLinks,
      trace_quantity: newMaterial.traceQuantity,
      trace_unit: newMaterial.traceUnit,
      base_quantity: newMaterial.baseQuantity,
      base_unit: newMaterial.baseUnit,
      full_price: newMaterial.fullPrice,
      is_default: newMaterial.isDefault,
      is_deleted: newMaterial.is_deleted,
    };

    await handleAddNewMaterial(materialPayload as CustomMaterial); // handleAddNewMaterial espera CustomMaterial
    setIsCustomMaterialModalOpen(false);
  };

  return (
    <Dialog open={isCustomMaterialModalOpen} onOpenChange={setIsCustomMaterialModalOpen}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Adicionar Novo Material</DialogTitle>
          <DialogDescription>
            Preencha os detalhes do seu novo material personalizado.
          </DialogDescription>
        </DialogHeader>
        <MaterialForm
          material={newMaterial}
          onFormChange={handleFormChange}
          availableFunctions={availableFunctions}
        />
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsCustomMaterialModalOpen(false)}>Cancelar</Button>
          <Button onClick={handleSubmit}>Adicionar Material</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddMaterialModal;