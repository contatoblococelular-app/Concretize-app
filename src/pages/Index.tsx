import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Material, MaterialPayload, MaterialType } from '@/types/materials';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import MaterialForm from '@/components/calculator/forms/MaterialForm';
import MaterialCard from '@/components/calculator/MaterialCard';
import { PlusCircle } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';

const availableFunctions = [
  "Resistência à Compressão",
  "Durabilidade",
  "Trabalhabilidade",
  "Estética",
  "Sustentabilidade",
  "Custo",
];

function Index() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [isNewMaterial, setIsNewMaterial] = useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);

  const fetchMaterials = useCallback(async () => {
    const { data, error } = await supabase
      .from('custom_materials')
      .select('*')
      .eq('is_deleted', false); // Only fetch active materials

    if (error) {
      console.error('Error fetching materials:', error);
      showError('Erro ao carregar materiais.');
    } else {
      setMaterials(data as Material[]);
    }
  }, []);

  useEffect(() => {
    fetchMaterials();
  }, [fetchMaterials]);

  const handleAddMaterial = () => {
    setEditingMaterial(null);
    setIsNewMaterial(true);
    setIsEditDialogOpen(true);
  };

  const handleEditMaterial = (material: Material) => {
    setEditingMaterial(material);
    setIsNewMaterial(false);
    setIsEditDialogOpen(true);
  };

  const handleSaveMaterial = async (materialPayload: MaterialPayload) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      showError('Você precisa estar logado para salvar materiais.');
      return;
    }

    let error = null;
    if (isNewMaterial) {
      const { error: insertError } = await supabase
        .from('custom_materials')
        .insert({ ...materialPayload, user_id: user.id, isDefault: false });
      error = insertError;
    } else if (materialPayload.id) {
      const { error: updateError } = await supabase
        .from('custom_materials')
        .update(materialPayload)
        .eq('id', materialPayload.id)
        .eq('user_id', user.id); // Ensure user can only update their own materials
      error = updateError;
    }

    if (error) {
      console.error('Error saving material:', error);
      showError(`Erro ao salvar material: ${error.message}`);
    } else {
      showSuccess('Material salvo com sucesso!');
      setIsEditDialogOpen(false);
      setEditingMaterial(null);
      fetchMaterials(); // Refresh the list
    }
  };

  const handleDeleteMaterial = async (materialId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      showError('Você precisa estar logado para desativar materiais.');
      return;
    }

    const { error } = await supabase
      .from('custom_materials')
      .update({ is_deleted: true }) // Soft delete
      .eq('id', materialId)
      .eq('user_id', user.id); // Ensure user can only delete their own materials

    if (error) {
      console.error('Error deleting material:', error);
      showError('Erro ao desativar material.');
    } else {
      showSuccess('Material desativado com sucesso!');
      fetchMaterials(); // Refresh the list
    }
  };

  const handleToggleDefault = async (material: Material) => {
    showError("A funcionalidade de definir material como padrão está desabilitada para materiais personalizados.");
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Meus Materiais Personalizados</h1>

      <div className="flex justify-end mb-4">
        <Button onClick={handleAddMaterial}>
          <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Material
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {materials.map((material) => (
          <MaterialCard
            key={material.id}
            material={material}
            onEdit={handleEditMaterial}
            onDelete={handleDeleteMaterial}
            onToggleDefault={handleToggleDefault}
          />
        ))}
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{isNewMaterial ? "Adicionar Novo Material" : "Editar Material"}</DialogTitle>
          </DialogHeader>
          <MaterialForm
            ref={formRef}
            initialMaterial={editingMaterial}
            onSubmit={handleSaveMaterial}
            onCancel={() => setIsEditDialogOpen(false)}
            isNewMaterial={isNewMaterial}
            availableFunctions={availableFunctions}
            initialType={editingMaterial?.type || "materiaisBasicos"}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancelar</Button>
            <Button type="submit" form={isNewMaterial ? "add-material-form" : `edit-material-form-${editingMaterial?.id}`}>Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default Index;