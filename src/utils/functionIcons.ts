import { LucideIcon, Leaf, ShieldCheck, Thermometer, Gauge, Flame, DollarSign, Droplet, Sparkles, Blend, FlaskConical, HardHat, Scale, Lightbulb, Zap, Snowflake, Waves, Shrink, Expand, Water } from "lucide-react";

interface FunctionIconData {
  icon: LucideIcon;
  colorClass: string;
}

type FunctionIconMap = {
  [key: string]: FunctionIconData;
};

export const functionIconMap: FunctionIconMap = {
  'Aglomerante': { icon: Blend, colorClass: 'text-purple-600' },
  'Agregado Miúdo': { icon: Scale, colorClass: 'text-gray-600' },
  'Regulador de Pega': { icon: Thermometer, colorClass: 'text-orange-600' },
  'Pozolânico': { icon: FlaskConical, colorClass: 'text-green-600' },
  'Plasticidade': { icon: Droplet, colorClass: 'text-blue-600' },
  'Agregado Leve': { icon: Leaf, colorClass: 'text-lime-600' },
  'Isolamento Térmico': { icon: Snowflake, colorClass: 'text-cyan-600' },
  'Controle de Fissuras': { icon: Shrink, colorClass: 'text-red-600' },
  'Agente Espumante': { icon: Sparkles, colorClass: 'text-yellow-600' },
  'Flexibilidade': { icon: Waves, colorClass: 'text-indigo-600' },
  'Aderência': { icon: HardHat, colorClass: 'text-brown-600' }, // Usando HardHat para aderência
  'Espessamento': { icon: Expand, colorClass: 'text-teal-600' },
  'Acelerador de Pega': { icon: Zap, colorClass: 'text-red-700' },
  'Retardante': { icon: Lightbulb, colorClass: 'text-amber-600' },
  'Ag. Exotérmico': { icon: Flame, colorClass: 'text-red-800' },
  'Hidrofugante': { icon: Droplet, colorClass: 'text-blue-800' },
  'Impermeabilizante': { icon: ShieldCheck, colorClass: 'text-sky-600' },
  'Redutor de Retração': { icon: Gauge, colorClass: 'text-fuchsia-600' },
  'Melhorador de Resistência': { icon: DollarSign, colorClass: 'text-emerald-600' }, // Reutilizando DollarSign
  'Solvente': { icon: Water, colorClass: 'text-blue-500' }, // Novo ícone para Solvente (Água)
};