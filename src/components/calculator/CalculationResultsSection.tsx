import React from "react";
import { Material } from "@/types/materials";
import { cn } from "@/lib/utils";
import { functionIconMap } from "@/utils/functionIcons";
import AppButton from "@/components/AppButton"; // Importando AppButton
import { FileText, Circle } from "lucide-react"; // Importando FileText e Circle para fallback

interface CalculationResultsSectionProps {
  basicMaterials: Material[];
  aggregates: Material[];
  additives: Material[];
  resumoPropAreia: string;
  resumoPropGesso: string;
  resumoPropFilito: string;
  totalTraceCost: number;
  onGeneratePDF: () => void; // Nova prop para o botão PDF
}

const CalculationResultsSection: React.FC<CalculationResultsSectionProps> = ({
  basicMaterials,
  aggregates,
  additives,
  resumoPropAreia,
  resumoPropGesso,
  resumoPropFilito,
  totalTraceCost,
  onGeneratePDF, // Recebendo a função
}) => {
  const renderFunctionIcons = (functionDescriptions?: string[]) => {
    if (!functionDescriptions || functionDescriptions.length === 0) return <span className="w-4 h-4 inline-block"></span>;
    return (
      <div className="flex flex-wrap gap-1 justify-center">
        {functionDescriptions.map((func, index) => {
          const functionData = functionIconMap[func];
          const IconComponent = functionData ? functionData.icon : Circle; // Fallback para Circle
          const iconColorClass = functionData ? functionData.colorClass : 'text-gray-500'; // Fallback para cinza
          return (
            <span key={index} className="flex items-center justify-center" title={func}>
              <IconComponent size={16} className={cn(iconColorClass)} />
            </span>
          );
        })}
      </div>
    );
  };

  // Ensure arrays are valid before mapping
  const currentBasicMaterials = Array.isArray(basicMaterials) ? basicMaterials : [];
  const currentAggregates = Array.isArray(aggregates) ? aggregates : [];
  const currentAdditives = Array.isArray(additives) ? additives : [];

  return (
    <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
      <h3 className="font-semibold text-primary mb-3 pb-1 border-b border-border">Resultados do Cálculo</h3>

      <div className="mb-4">
        <h4 className="font-medium text-primary mb-2">Materiais Base</h4>
        <div className="space-y-1">
          {currentBasicMaterials.map(item => (
            <div key={`result-${item.id}`} className="flex items-center justify-between py-1 text-sm">
              <div className="flex items-center w-1/2">
                <div className="w-[60px] text-center">{renderFunctionIcons(item.functionDescriptions)}</div>
                <span className="font-medium pl-2">{item.name}:</span>
              </div>
              <div className="flex items-center justify-end w-1/2">
                <span className="font-medium">{item.traceQuantity.toFixed(2)} {item.traceUnit}</span>
                <span className="ml-2 text-muted-foreground">({item.proportion})</span>
                <span className="ml-2 font-semibold">R$ {item.calculatedCost.toFixed(2).replace(".", ",")}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <h4 className="font-medium text-primary mb-2">Agregados</h4>
        <div className="space-y-1">
          {currentAggregates.map(item => (
            <div key={`result-${item.id}`} className="flex items-center justify-between py-1 text-sm">
              <div className="flex items-center w-1/2">
                <div className="w-[60px] text-center">{renderFunctionIcons(item.functionDescriptions)}</div>
                <span className="font-medium pl-2">{item.name}:</span>
              </div>
              <div className="flex items-center justify-end w-1/2">
                <span className="font-medium">{item.traceQuantity.toFixed(2)} {item.traceUnit}</span>
                <span className="ml-2 text-muted-foreground">({item.proportion})</span>
                <span className="ml-2 font-semibold">R$ {item.calculatedCost.toFixed(2).replace(".", ",")}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <h4 className="font-medium text-primary mb-2">Aditivos</h4>
        <div className="space-y-1">
          {currentAdditives.map(item => (
            <div key={`result-${item.id}`} className="flex items-center justify-between py-1 text-sm">
              <div className="flex items-center w-1/2">
                <div className="w-[60px] text-center">{renderFunctionIcons(item.functionDescriptions)}</div>
                <span className="font-medium pl-2">{item.name}:</span>
              </div>
              <div className="flex items-center justify-end w-1/2">
                <span className="font-medium">{item.traceQuantity.toFixed(2)} {item.traceUnit}</span>
                <span className="ml-2 text-muted-foreground">({item.proportion})</span>
                <span className="ml-2 font-semibold">R$ {item.calculatedCost.toFixed(2).replace(".", ",")}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 p-3 bg-card rounded-lg border border-border">
        <h4 className="font-medium text-primary mb-2">Proporções do Traço</h4>
        <div className="text-center">
          <p className="text-lg font-semibold">1 : <span id="resumoPropAreia">{resumoPropAreia}</span> : <span id="resumoPropGesso">{resumoPropGesso}</span> : <span id="resumoPropFilito">{resumoPropFilito}</span></p>
          <p className="text-xs text-muted-foreground">(Cimento : Areia : Gesso : Filito)</p>
        </div>
        <div className="mt-4 border-t pt-4">
          <h4 className="font-medium text-primary mb-2">Custo Total do Traço</h4>
          <p className="text-lg font-bold text-center">R$ {totalTraceCost.toFixed(2).replace(".", ",")}</p>
        </div>
      </div>
      <div className="mt-6 text-center">
        <AppButton onClick={onGeneratePDF} className="flex items-center justify-center mx-auto">
          <FileText className="mr-2 h-4 w-4" /> Gerar PDF
        </AppButton>
      </div>
    </div>
  );
};

export default CalculationResultsSection;