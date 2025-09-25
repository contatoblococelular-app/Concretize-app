import React from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusSquare, Pencil, Trash2, Redo } from "lucide-react"; // Importando Trash2 e Redo
import { Material } from "@/types/materials";
import { cn } from "@/lib/utils";
import { functionIconMap } from "@/utils/functionIcons"; // Importando o mapeamento de ícones

interface MaterialCardProps {
  material: Material;
  onAdd: (material: Material) => void;
  onEdit: (material: Material) => void;
  isAdded: boolean;
  isDefault: boolean; // Indica se é um material padrão
  isDeletedCustom?: boolean; // Indica se é um material personalizado que foi excluído do traço
  onHide?: (materialId: string) => void; // Para ocultar materiais padrão do mural
  onRestore?: (materialId: string) => void; // Para restaurar materiais personalizados excluídos
  onPermanentlyDelete?: (materialId: string) => void; // Para excluir permanentemente materiais personalizados
}

const MaterialCard: React.FC<MaterialCardProps> = ({ 
  material, 
  onAdd, 
  onEdit, 
  isAdded, 
  isDefault, 
  isDeletedCustom = false,
  onHide,
  onRestore,
  onPermanentlyDelete,
}) => {
  return (
    <Card className={cn(
      "flex flex-col justify-between h-full transition-all duration-200 ease-in-out",
      isAdded ? "opacity-60 cursor-not-allowed" : "hover:shadow-lg hover:-translate-y-1",
      isDeletedCustom && "border-dashed border-destructive/50 bg-destructive/5" // Estilo para materiais personalizados excluídos
    )}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-foreground">{material.name}</CardTitle>
        <CardDescription className="text-sm text-muted-foreground min-h-[40px]">{material.description}</CardDescription>
        {material.functionDescriptions && material.functionDescriptions.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {material.functionDescriptions.map((func, index) => {
              const functionData = functionIconMap[func];
              const IconComponent = functionData?.icon;
              const iconColorClass = functionData?.colorClass || 'text-gray-500';
              return (
                <span key={index} className="flex items-center" title={func}>
                  {IconComponent && <IconComponent size={16} className={cn(iconColorClass)} />}
                </span>
              );
            })}
          </div>
        )}
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          Preço por {material.baseQuantity} {material.baseUnit}: <span className="font-medium text-foreground">R$ {material.fullPrice.toFixed(2).replace(".", ",")}</span>
        </p>
      </CardContent>
      <CardFooter className="flex flex-col gap-2">
        {!isDeletedCustom && ( // Botão de adicionar só aparece se não for um material personalizado excluído
          <Button
            onClick={() => onAdd(material)}
            disabled={isAdded}
            className="w-full"
            variant={isAdded ? "secondary" : "default"}
          >
            <PlusSquare className="mr-2 h-4 w-4" />
            {isAdded ? "Adicionado" : "Adicionar"}
          </Button>
        )}
        
        {isDeletedCustom ? ( // Se for um material personalizado excluído
          <>
            <Button
              onClick={() => onRestore && onRestore(material.id)}
              className="w-full"
              variant="outline"
            >
              <Redo className="mr-2 h-4 w-4" /> Restaurar
            </Button>
            <Button
              onClick={() => onPermanentlyDelete && onPermanentlyDelete(material.id)}
              className="w-full"
              variant="destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" /> Excluir Permanentemente
            </Button>
          </>
        ) : ( // Se for um material padrão ou personalizado ativo
          <>
            <Button
              onClick={() => onEdit(material)}
              className="w-full"
              variant="outline"
            >
              <Pencil className="mr-2 h-4 w-4" /> Editar
            </Button>
            {isDefault && onHide && ( // Botão de ocultar só para materiais padrão
              <Button
                onClick={() => onHide(material.id)}
                className="w-full"
                variant="ghost"
              >
                <Trash2 className="mr-2 h-4 w-4" /> Ocultar do Mural
              </Button>
            )}
          </>
        )}
      </CardFooter>
    </Card>
  );
};

export default MaterialCard;