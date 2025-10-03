import React from "react";
import { Button } from "@/components/ui/button";
import { Undo2, Trash2 } from "lucide-react"; // Import Trash2 for the delete button
import { Material, MaterialPayload } from "@/types/materials"; // Import MaterialPayload

interface DeletedMaterialButtonProps {
  material: Material;
  onRestore: (id: string) => void;
  onPermanentlyDelete: (material: MaterialPayload) => void; // Alterado para MaterialPayload
}

const DeletedMaterialButton: React.FC<DeletedMaterialButtonProps> = ({
  material,
  onRestore,
  onPermanentlyDelete,
}) => {
  return (
    <div className="relative group flex items-center justify-between p-2 border rounded-md bg-card hover:bg-accent transition-colors duration-200">
      <span className="text-sm font-medium text-foreground">{material.name}</span>
      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 border-primary text-primary hover:bg-primary hover:text-white"
          onClick={() => {
            console.log("[DeletedMaterialButton] Restore clicked for ID:", material.id);
            onRestore(material.id);
          }}
        >
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 border-destructive text-destructive hover:bg-destructive hover:text-white"
          onClick={() => {
            console.log("[DeletedMaterialButton] Permanently delete clicked for ID:", material.id);
            onPermanentlyDelete(material); // CORREÇÃO: Passar o objeto material completo
          }}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default DeletedMaterialButton;