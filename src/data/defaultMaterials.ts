import { Material } from "@/types/materials";

export const allDefaultMaterials: Material[] = [
  { id: 'cimento', name: 'Cimento', value: 5, unit: 'kg', type: 'materiaisBasicos', isDefault: true, proportion: '0.00%', description: 'Principal aglomerante do concreto, responsável pela resistência e endurecimento.' },
  { id: 'areia', name: 'Areia', value: 12.5, unit: 'kg', type: 'materiaisBasicos', isDefault: true, proportion: '0.00%', description: 'Agregado miúdo que preenche vazios e contribui para a trabalhabilidade da mistura.' },
  { id: 'gesso', name: 'Gesso', value: 7.5, unit: 'kg', type: 'materiaisBasicos', isDefault: true, proportion: '0.00%', description: 'Regulador de pega, controla o tempo de endurecimento do cimento.' },
  { id: 'filito', name: 'Filito', value: 5, unit: 'kg', type: 'materiaisBasicos', isDefault: true, proportion: '0.00%', description: 'Material pozolânico que melhora a resistência e durabilidade do concreto.' },
  { id: 'terra', name: 'Terra', value: 2.1, unit: 'L', type: 'agregados', isDefault: true, proportion: '0.00%', description: 'Utilizada como agregado leve para reduzir a densidade do concreto.' },
  { id: 'eps', name: 'EPS', value: 1.05, unit: 'L', type: 'agregados', isDefault: true, proportion: '0.00%', description: 'Pérolas de poliestireno expandido para leveza e isolamento térmico.' },
  { id: 'microfibra', name: 'Microfibra de Vidro', value: 5, unit: 'g', type: 'agregados', isDefault: true, proportion: '0.00 g/kg', description: 'Reforço para controle de fissuras e aumento da tenacidade.' },
  { id: 'espuma', name: 'Espuma', value: 3.15, unit: 'L', type: 'agregados', isDefault: true, proportion: '0.00%', description: 'Agente espumante para criar a estrutura celular do concreto leve.' },
  { id: 'aluminio', name: 'Alumínio em pó', value: 10, unit: 'g', type: 'aditivos', isDefault: true, proportion: '0.00 g/kg', description: 'Reage com a cal para gerar hidrogênio, formando bolhas de ar.' },
  { id: 'soda', name: 'Soda Cáustica', value: 25, unit: 'ml', type: 'aditivos', isDefault: true, proportion: '0.00 ml/kg', description: 'Acelerador de reação para o pó de alumínio.' },
  { id: 'sulfato', name: 'Sulfato de Sódio', value: 15, unit: 'ml', type: 'aditivos', isDefault: true, proportion: '0.00 ml/kg', description: 'Aditivo para controle de tempo de pega e resistência inicial.' },
  { id: 'agua', name: 'Água', value: 19, unit: 'L', type: 'aditivos', isDefault: true, proportion: '0.00 L/kg', description: 'Essencial para a hidratação do cimento e trabalhabilidade da mistura.' },
];