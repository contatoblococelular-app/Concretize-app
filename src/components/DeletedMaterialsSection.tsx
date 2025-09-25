"use client";

import React from 'react';
import { CustomMaterial } from '@/types/materials';
import { Button } from '@/components/ui/button';
import { Trash2, Undo2 } from 'lucide-react';

interface DeletedMaterialsSectionProps {
  currentDeletedMaterials: CustomMaterial[];
  onRestore: (id: string) => void;
  onPermanentlyDelete: (id: string) => void;
}

const DeletedMaterialsSection: React.FC<DeletedMaterialsSectionProps> = ({
  currentDeletedMaterials,
  onRestore,
  onPermanentlyDelete,
}) => {
  // Garante que currentDeletedMaterials seja sempre um array, mesmo que undefined seja passado
  const materialsToDisplay = currentDeletedMaterials || [];

  console.log("[DeletedMaterialsSection] Materiais excluídos recebidos:", materialsToDisplay);

  return (
    <div className="mt-8 p-4 border rounded-lg bg-gray-50">
      <h2 className="text-xl font-semibold mb-4 text-gray-700">Materiais Excluídos</h2>
      {materialsToDisplay.length === 0 ? (
        <div className="text-center py-8 border border-dashed border-muted-foreground/30 rounded-md text-muted-foreground text-lg">
          <p>Nenhum material excluído ainda.</p>
          <p className="mt-2 text-sm">Remova um material personalizado para vê-lo aqui!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {materialsToDisplay.map((material) => (
            <div
              key={material.id}
              className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-md shadow-sm"
            >
              <span className="font-medium text-gray-800">{material.name}</span>
              <div className="flex space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRestore(material.id)}
                  title="Restaurar material"
                  className="text-green-600 hover:bg-green-50"
                >
                  <Undo2 className="h-4 w-4 mr-1" /> Restaurar
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onPermanentlyDelete(material.id)}
                  title="Excluir permanentemente"
                  className="text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4 mr-1" /> Excluir
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DeletedMaterialsSection;