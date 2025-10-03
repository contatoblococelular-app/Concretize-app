"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Material } from '@/types/materials';
import { allDefaultMaterials } from '@/data/defaultMaterials';

interface CalculatorState {
  formSize: number;
  setFormSize: React.Dispatch<React.SetStateAction<number>>;
  basicMaterials: Material[];
  setBasicMaterials: React.Dispatch<React.SetStateAction<Material[]>>;
  aggregates: Material[];
  setAggregates: React.Dispatch<React.SetStateAction<Material[]>>;
  additives: Material[];
  setAdditives: React.Dispatch<React.SetStateAction<Material[]>>;
  activeMaterialIds: Set<string>;
  setActiveMaterialIds: React.Dispatch<React.SetStateAction<Set<string>>>;
}

const CalculatorContext = createContext<CalculatorState | undefined>(undefined);

export const CalculatorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [formSize, setFormSize] = useState<number>(1);
  const [basicMaterials, setBasicMaterials] = useState<Material[]>([]);
  const [aggregates, setAggregates] = useState<Material[]>([]);
  const [additives, setAdditives] = useState<Material[]>([]);
  const [activeMaterialIds, setActiveMaterialIds] = useState<Set<string>>(new Set());

  // Effect to update activeMaterialIds when any of the material lists change
  useEffect(() => {
    const newActiveIds = new Set<string>();
    basicMaterials.forEach(m => newActiveIds.add(m.id));
    aggregates.forEach(m => newActiveIds.add(m.id));
    additives.forEach(m => newActiveIds.add(m.id));
    setActiveMaterialIds(newActiveIds);
  }, [basicMaterials, aggregates, additives]);

  const value = {
    formSize,
    setFormSize,
    basicMaterials,
    setBasicMaterials,
    aggregates,
    setAggregates,
    additives,
    setAdditives,
    activeMaterialIds,
    setActiveMaterialIds,
  };

  return <CalculatorContext.Provider value={value}>{children}</CalculatorContext.Provider>;
};

export const useCalculatorState = () => {
  const context = useContext(CalculatorContext);
  if (context === undefined) {
    throw new Error('useCalculatorState must be used within a CalculatorProvider');
  }
  return context;
};