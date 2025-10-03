import React from "react";
import { Material } from "@/types/materials";
import { cn } from "@/lib/utils";
import { functionIconMap } from "@/utils/functionIcons";
import AppButton from "@/components/AppButton";
import { FileText, Circle } from "lucide-react";

interface CalculationResultsSectionProps {
  basicMaterials: Material[];
  aggregates: Material[];
  additives: Material[];
  resumoPropAreia: string;
  resumoPropGesso: string;
  resumoPropFilito: string;
  totalTraceCost: number;
  onGeneratePDF: () => void;
}

const CalculationResultsSection: React.FC<CalculationResultsSectionProps> = ({
  basicMaterials,
  aggregates,
  additives,
  resumoPropAreia,
  resumoPropGesso,
  resumoPropFilito,
  totalTraceCost,
  onGeneratePDF,
}) => {
  const renderFunctionIcons = (functionDescriptions?: string[]) => {
    if (!functionDescriptions || functionDescriptions.length === 0) return <span className="w-4 h-4 inline-block"></span>;
    return (
      <div className="flex flex-wrap gap-1 justify-center">
        {functionDescriptions.map((func, index) => {
          const functionData = functionIconMap[func];
          if (!functionData) return null;
          const IconComponent = functionData.icon;
          const iconColorClass = functionData ? functionData.colorClass : 'text-gray-500';
          return (
            <span key={index} className="flex items-center justify-center" title={func}>
              <IconComponent size={16} className={cn(iconColorClass)} /> {/* Revertido size */}
            </span>
          );
        })}
      </div>
    );
  };

  const renderMaterialRow = (item: Material) => (
    <div key={`result-${item.id}`} className="flex flex-col sm:flex-row items-start sm:items-center justify-between py-2 text-sm border-b border-border/50 last:border-b-0"> {/* Revertido text-sm */}
      <div className="flex items-center w-full sm:w-1/2 mb-2 sm:mb-0">
        <div className="w-[60px] text-center">{renderFunctionIcons(item.functionDescriptions)}</div>
        <span className="font-medium pl-2">{item.name}:</span>
      </div>
      <div className="flex items-center justify-between sm:justify-end w-full sm:w-1/2">
        <div className="flex items-baseline">
          <span className="font-medium">{(item.traceQuantity ?? 0).toFixed(2)} {item.traceUnit}</span>
          <span className="ml-2 text-muted-foreground text-xs">({item.proportion})</span> {/* Revertido text-xs */}
        </div>
        <span className="ml-4 font-semibold">R$ {(item.calculatedCost ?? 0).toFixed(2).replace(".", ",")}</span>
      </div>
    </div>
  );

  const currentBasicMaterials = Array.isArray(basicMaterials) ? basicMaterials : [];
  const currentAggregates = Array.isArray(aggregates) ? aggregates : [];
  const currentAdditives = Array.isArray(additives) ? additives : [];

  return (
    <div className="bg-primary/5 p-4 sm:p-6 rounded-lg border border-primary/20">
      <h3 className="font-semibold text-lg text-primary mb-3 pb-2 border-b border-border">Resultados do Cálculo</h3> {/* Revertido text-lg */}

      <div className="mb-4">
        <h4 className="font-medium text-base text-primary mb-2">Materiais Base</h4> {/* Revertido text-base */}
        <div className="space-y-1">
          {currentBasicMaterials.map(renderMaterialRow)}
        </div>
      </div>

      <div className="mb-4">
        <h4 className="font-medium text-base text-primary mb-2">Agregados</h4> {/* Revertido text-base */}
        <div className="space-y-1">
          {currentAggregates.map(renderMaterialRow)}
        </div>
      </div>

      <div className="mb-4">
        <h4 className="font-medium text-base text-primary mb-2">Aditivos</h4> {/* Revertido text-base */}
        <div className="space-y-1">
          {currentAdditives.map(renderMaterialRow)}
        </div>
      </div>

      <div className="mt-4 p-4 bg-card rounded-lg border border-border">
        <h4 className="font-medium text-base text-primary mb-2">Proporções do Traço</h4> {/* Revertido text-base */}
        <div className="text-center">
          <p className="text-lg font-semibold">1 : <span id="resumoPropAreia">{resumoPropAreia}</span> : <span id="resumoPropGesso">{resumoPropGesso}</span> : <span id="resumoPropFilito">{resumoPropFilito}</span></p> {/* Revertido text-lg */}
          <p className="text-xs text-muted-foreground">(Cimento : Areia : Gesso : Filito)</p> {/* Revertido text-xs */}
        </div>
        <div className="mt-4 border-t pt-4">
          <h4 className="font-medium text-base text-primary mb-2">Custo Total do Traço</h4> {/* Revertido text-base */}
          <p className="text-2xl font-bold text-center">R$ {totalTraceCost.toFixed(2).replace(".", ",")}</p> {/* Revertido text-2xl */}
        </div>
      </div>
      <div className="mt-6 text-center">
        <AppButton onClick={onGeneratePDF} className="flex items-center justify-center mx-auto h-10 px-5 text-base"> {/* Revertido h, px, text-base */}
          <FileText className="mr-2 h-4 w-4" /> Gerar PDF {/* Revertido h-4 w-4 */}
        </AppButton>
      </div>
    </div>
  );
};

export default CalculationResultsSection;