import React from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusSquare, Pencil, Trash2, Redo, Link as LinkIcon, XCircle } from "lucide-react";
import { Material } from "@/types/materials";
import { cn } from "@/lib/utils";
import { functionIconMap } from "@/utils/functionIcons";
import { toast } from "sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface MaterialCardProps {
  material: Material;
  onAdd: (material: Material) => void;
  onEdit: (material: Material) => void;
  isAdded: boolean;
  isDefault: boolean;
  isDeletedCustom?: boolean; // Indica se é um material personalizado e está soft-deleted
  onRemove?: (materialId: string, type: Material['type']) => void;
  onRestore?: (materialId: string) => void;
  onPermanentlyDelete?: (materialId: string) => void;
}

const MaterialCard: React.FC<MaterialCardProps> = ({ 
  material, 
  onAdd, 
  onEdit, 
  isAdded, 
  isDefault, 
  isDeletedCustom = false, // Default para false
  onRemove,
  onRestore,
  onPermanentlyDelete,
}) => {
  const handleAddClick = () => {
    if (isAdded) {
      toast.info(`"${material.name}" já está na sua lista ativa.`);
      return;
    }
    if (isDeletedCustom) {
      toast.info(`"${material.name}" está excluído. Restaure-o primeiro.`);
      return;
    }
    onAdd(material);
  };

  const handleRemoveClick = () => {
    console.log("[MaterialCard] Remove clicked for:", material.name, "isDefault:", isDefault, "type:", material.type);
    if (onRemove) {
      onRemove(material.id, material.type);
    }
  };

  const handleRestoreClick = () => {
    console.log("[MaterialCard] Restore clicked for:", material.name);
    if (onRestore) {
      onRestore(material.id);
    }
  };

  const handlePermanentlyDeleteClick = () => {
    console.log("[MaterialCard] Permanently Delete clicked for:", material.name);
    if (onPermanentlyDelete) {
      onPermanentlyDelete(material.id);
    }
  };

  return (
    <Card className={cn(
      "flex flex-col justify-between h-full transition-all duration-200 ease-in-out",
      isDeletedCustom ? "opacity-50 border-dashed border-destructive/50 bg-destructive/5" : "hover:shadow-lg hover:-translate-y-1",
      isAdded && isDefault && !isDeletedCustom && "opacity-60 cursor-not-allowed" // Apenas desativa materiais padrão se já adicionados e não excluídos
    )}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-foreground">{material.name}</CardTitle>
        <CardDescription className="text-sm text-muted-foreground min-h-[40px]">{material.description}</CardDescription>
        {material.functionDescriptions && material.functionDescriptions.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {material.functionDescriptions.map((func, index) => {
              const functionData = functionIconMap[func];
              if (!functionData) {
                console.warn(`Function icon data not found for: ${func} in MaterialCard`);
                return null;
              }
              const IconComponent = functionData.icon;
              const iconColorClass = functionData.colorClass || 'text-gray-500';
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
        {material.purchaseLinks && material.purchaseLinks.length > 0 && (
          <div className="mt-3">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 text-xs">
                  <LinkIcon className="mr-2 h-4 w-4" /> Links de Compra ({material.purchaseLinks.length})
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-2">
                <div className="grid gap-1">
                  {material.purchaseLinks.map((link, index) => (
                    <a
                      key={index}
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 p-2 rounded-md hover:bg-accent text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <LinkIcon className="h-4 w-4 flex-shrink-0" />
                      <span className="truncate max-w-[100px]">{link.split('/')[2]}</span>
                    </a>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-col gap-2">
        {isDeletedCustom ? (
          <>
            <Button
              onClick={handleRestoreClick}
              className="w-full"
              variant="outline"
            >
              <Redo className="mr-2 h-4 w-4" /> Restaurar
            </Button>
            <Button
              onClick={handlePermanentlyDeleteClick}
              className="w-full"
              variant="destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" /> Excluir Permanentemente
            </Button>
          </>
        ) : (
          <>
            {!isDefault && ( // Apenas mostra o botão Remover para materiais personalizados ATIVOS
              <Button
                onClick={handleRemoveClick}
                className="w-full"
                variant="destructive"
              >
                <XCircle className="mr-2 h-4 w-4" /> Remover
              </Button>
            )}
            <Button
              onClick={handleAddClick}
              disabled={isAdded && isDefault} // Desabilita se já adicionado e for padrão
              className="w-full"
              variant={isAdded && isDefault ? "secondary" : "default"}
            >
              <PlusSquare className="mr-2 h-4 w-4" />
              {isAdded ? "Adicionado" : "Adicionar"}
            </Button>
            <Button
              onClick={() => onEdit(material)}
              className="w-full"
              variant="outline"
            >
              <Pencil className="mr-2 h-4 w-4" /> Editar
            </Button>
          </>
        )}
      </CardFooter>
    </Card>
  );
};

export default MaterialCard;