"use client";

import { useState, useCallback } from 'react';
import { Material } from '@/types/materials';
import { useCalculatorState } from '@/contexts/CalculatorContext';
import { useMaterialActions } from './useMaterialActions';

export const useMaterialModals = (
  calculatorState: ReturnType<typeof useCalculatorState>,
  materialActions: ReturnType<typeof useMaterialActions>
) => {
  const [addMaterialModalOpen, setAddMaterialModalOpen] = useState(false);
  const [editMaterialModalOpen, setEditMaterialModalOpen] = useState(false);
  const [materialToEdit, setMaterialToEdit] = useState<Material | null>(null);
  const [materialTypeToAdd, setMaterialTypeToAdd] = useState<Material['type'] | null>(null);

  const openAddMaterialModal = useCallback((type: Material['type']) => {
    setMaterialTypeToAdd(type);
    setAddMaterialModalOpen(true);
  }, []);

  const closeAddMaterialModal = useCallback(() => {
    setAddMaterialModalOpen(false);
    setMaterialTypeToAdd(null);
  }, []);

  const openEditMaterialModal = useCallback((material: Material) => {
    setMaterialToEdit(material);
    setEditMaterialModalOpen(true);
  }, []);

  const closeEditMaterialModal = useCallback(() => {
    setEditMaterialModalOpen(false);
    setMaterialToEdit(null);
  }, []);

  return {
    addMaterialModalOpen,
    openAddMaterialModal,
    closeAddMaterialModal,
    materialTypeToAdd,
    editMaterialModalOpen,
    openEditMaterialModal,
    closeEditMaterialModal,
    materialToEdit,
  };
};