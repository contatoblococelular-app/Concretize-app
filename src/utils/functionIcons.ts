import { LucideIcon, Leaf, ShieldCheck, Thermometer, Gauge, Flame, DollarSign, Droplet, Sparkles, Blend, FlaskConical, HardHat, Scale, Lightbulb, Zap, Snowflake, Waves, Shrink, Expand, Pipette, Hand, Layers, Clock, Sun, CloudRain, MinusSquare, PlusSquare, ZapOff, Atom, Anchor } from "lucide-react";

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
      'Aderência': { icon: Anchor, colorClass: 'text-amber-700' },
      'Espessamento': { icon: Expand, colorClass: 'text-teal-600' },
      'Acelerador de Pega': { icon: Zap, colorClass: 'text-red-700' },
      'Retardante': { icon: ZapOff, colorClass: 'text-amber-600' },
      'Ag. Exotérmico': { icon: Sun, colorClass: 'text-red-800' },
      'Hidrofugante': { icon: CloudRain, colorClass: 'text-blue-800' },
      'Impermeabilizante': { icon: ShieldCheck, colorClass: 'text-sky-600' },
      'Redutor de Retração': { icon: MinusSquare, colorClass: 'text-fuchsia-600' },
      'Melhorador de Resistência': { icon: PlusSquare, colorClass: 'text-emerald-600' },
      'Solvente': { icon: Pipette, colorClass: 'text-blue-500' },
      'Resistência Estrutural': { icon: HardHat, colorClass: 'text-orange-800' }, // Novo
      'Filler': { icon: Layers, colorClass: 'text-stone-500' }, // Novo
      'Superplastificante': { icon: Atom, colorClass: 'text-sky-500' }, // Novo
      'Plastificante': { icon: Hand, colorClass: 'text-pink-500' }, // Novo
    };