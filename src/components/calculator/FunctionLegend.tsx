import React from "react";
import { cn } from "@/lib/utils";
import { functionIconMap } from "@/utils/functionIcons";

interface FunctionLegendProps {
  availableFunctions: string[];
}

const FunctionLegend: React.FC<FunctionLegendProps> = ({ availableFunctions }) => {
  return (
    <div className="bg-card rounded-lg shadow-md p-6 mt-8 border border-border">
      <h3 className="text-xl font-semibold text-primary mb-4">Legenda de Funções</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {availableFunctions.map(func => {
          const functionData = functionIconMap[func];
          if (!functionData) return null;
          const IconComponent = functionData.icon;
          return (
            <div key={func} className="flex items-center text-sm text-muted-foreground">
              <IconComponent size={16} className={cn("mr-2", functionData.colorClass)} />
              {func}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FunctionLegend;