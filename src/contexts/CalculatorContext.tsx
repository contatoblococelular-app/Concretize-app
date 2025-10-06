import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { Material, CustomMaterial } from '@/types/materials';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface CalculatorState {
  // Exemplo de outras propriedades que você pode ter aqui
  activeBasicMaterials: Material[];
  setActiveBasicMaterials: React.Dispatch<React.SetStateAction<Material[]>>;
  activeAggregates: Material[];
  setActiveAggregates: React.Dispatch<React.SetStateAction<Material[]>>;
  activeAdditives: Material[];
  setActiveAdditives: React.Dispatch<React.SetStateAction<Material[]>>;
  formSize: number;
  setFormSize: React.Dispatch<React.SetStateAction<number>>;
  availableFunctions: string[];
  setAvailableFunctions: React.Dispatch<React.SetStateAction<string[]>>;
  
  // Novas propriedades para o usuário e materiais personalizados
  userId: string | null;
  allUserCustomMaterials: CustomMaterial[];
  setAllUserCustomMaterials: React.Dispatch<React.SetStateAction<CustomMaterial[]>>;
  dataLoading: boolean;
}

const CalculatorContext = createContext<CalculatorState | undefined>(undefined);

export const CalculatorProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeBasicMaterials, setActiveBasicMaterials] = useState<Material[]>([]);
  const [activeAggregates, setActiveAggregates] = useState<Material[]>([]);
  const [activeAdditives, setActiveAdditives] = useState<Material[]>([]);
  const [formSize, setFormSize] = useState<number>(1);
  const [availableFunctions, setAvailableFunctions] = useState<string[]>([]);

  // Estado para o ID do usuário e materiais personalizados
  const [userId, setUserId] = useState<string | null>(null);
  const [allUserCustomMaterials, setAllUserCustomMaterials] = useState<CustomMaterial[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  // Efeito para obter e monitorar o estado de autenticação do usuário
  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUserId(session?.user?.id || null);
    };

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Efeito para buscar materiais personalizados do usuário
  useEffect(() => {
    const fetchCustomMaterials = async () => {
      if (!userId) {
        setAllUserCustomMaterials([]);
        setDataLoading(false);
        return;
      }

      setDataLoading(true);
      const { data, error } = await supabase
        .from('custom_materials')
        .select('*')
        .eq('user_id', userId); // Filtrar por user_id para RLS

      if (error) {
        console.error("Erro ao carregar materiais personalizados:", error);
        toast.error("Erro ao carregar materiais personalizados.");
        setAllUserCustomMaterials([]);
      } else {
        setAllUserCustomMaterials(data as CustomMaterial[]);
      }
      setDataLoading(false);
    };

    fetchCustomMaterials();
  }, [userId]); // Refetch quando o userId muda

  const calculatorState: CalculatorState = useMemo(() => ({
    activeBasicMaterials,
    setActiveBasicMaterials,
    activeAggregates,
    setActiveAggregates,
    activeAdditives,
    setActiveAdditives,
    formSize,
    setFormSize,
    availableFunctions,
    setAvailableFunctions,
    userId,
    allUserCustomMaterials,
    setAllUserCustomMaterials,
    dataLoading,
  }), [
    activeBasicMaterials,
    setActiveBasicMaterials,
    activeAggregates,
    setActiveAggregates,
    activeAdditives,
    setActiveAdditives,
    formSize,
    setFormSize,
    availableFunctions,
    setAvailableFunctions,
    userId,
    allUserCustomMaterials,
    setAllUserCustomMaterials,
    dataLoading,
  ]);

  return (
    <CalculatorContext.Provider value={calculatorState}>
      {children}
    </CalculatorContext.Provider>
  );
};

export const useCalculatorState = () => {
  const context = useContext(CalculatorContext);
  if (context === undefined) {
    throw new Error('useCalculatorState must be used within a CalculatorProvider');
  }
  return context;
};