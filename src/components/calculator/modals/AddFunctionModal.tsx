import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import AppButton from "@/components/AppButton";

interface AddFunctionModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  newFunctionInput: string;
  setNewFunctionInput: (value: string) => void;
  onAddFunction: () => void;
}

const AddFunctionModal: React.FC<AddFunctionModalProps> = ({
  isOpen,
  onOpenChange,
  newFunctionInput,
  setNewFunctionInput,
  onAddFunction,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="w-[90%] max-w-sm p-6">
        <DialogHeader>
          <DialogTitle className="text-lg font-medium text-primary">Adicionar Nova Função</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="newFunctionInput" className="text-right">Nome da Função</Label>
            <Input
              id="newFunctionInput"
              value={newFunctionInput}
              onChange={(e) => setNewFunctionInput(e.target.value)}
              placeholder="Ex: Impermeabilizante"
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <AppButton onClick={onAddFunction}>
            Adicionar Função
          </AppButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddFunctionModal;