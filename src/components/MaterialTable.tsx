import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Pencil, Trash2, Redo, Link as LinkIcon, Circle, XCircle } from "lucide-react";
import { Material, CustomMaterial } from "@/types/materials";
import { cn } from "@/lib/utils";
import { functionIconMap } from "@/utils/functionIcons";

interface MaterialTableProps {
  allMaterials: (Material | CustomMaterial)[];
  onEdit: (material: Material) => void;
  onRemove: (materialId: string, type: Material['type']) => void; // For soft delete of custom materials
  onRestore: (materialId: string) => void;
  onPermanentlyDelete: (materialId: string) => void;
}

const MaterialTable: React.FC<MaterialTableProps> = ({
  allMaterials,
  onEdit,
  onRemove,
  onRestore,
  onPermanentlyDelete,
}) => {
  const renderFunctionIcons = (functionDescriptions?: string[]) => {
    if (!functionDescriptions || functionDescriptions.length === 0) return <span className="text-muted-foreground text-xs">N/A</span>;
    return (
      <div className="flex flex-wrap gap-1 justify-center">
        {functionDescriptions.map((func, index) => {
          const functionData = functionIconMap[func];
          const IconComponent = functionData ? functionData.icon : Circle;
          const iconColorClass = functionData ? functionData.colorClass : 'text-gray-500';
          return (
            <span key={index} className="flex items-center justify-center" title={func}>
              <IconComponent size={16} className={cn(iconColorClass)} />
            </span>
          );
        })}
      </div>
    );
  };

  const getMaterialTypeLabel = (type: Material['type']) => {
    switch (type) {
      case 'materiaisBasicos': return 'Básico';
      case 'agregados': return 'Agregado';
      case 'aditivos': return 'Aditivo';
      default: return 'Desconhecido';
    }
  };

  return (
    <div className="bg-card rounded-lg shadow-md p-6 border border-border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[150px]">Nome</TableHead>
            <TableHead className="w-[80px] text-center">Tipo</TableHead>
            <TableHead className="w-[200px]">Descrição</TableHead>
            <TableHead className="w-[100px] text-center">Funções</TableHead>
            <TableHead className="w-[120px] text-center">Quant. Traço</TableHead>
            <TableHead className="w-[120px] text-center">Quant. Base</TableHead>
            <TableHead className="w-[100px] text-right">Preço Cheio</TableHead>
            <TableHead className="w-[120px] text-center">Links</TableHead>
            <TableHead className="w-[80px] text-center">Status</TableHead>
            <TableHead className="w-[150px] text-center">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {allMaterials.length === 0 ? (
            <TableRow>
              <TableCell colSpan={10} className="h-24 text-center text-muted-foreground">
                Nenhum material encontrado.
              </TableCell>
            </TableRow>
          ) : (
            allMaterials.map((material) => (
              <TableRow key={material.id} className={cn(
                (material as CustomMaterial).is_deleted && "opacity-60 bg-destructive/5"
              )}>
                <TableCell className="font-medium">{material.name}</TableCell>
                <TableCell className="text-center">{getMaterialTypeLabel(material.type)}</TableCell>
                <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">{material.description}</TableCell>
                <TableCell className="text-center">{renderFunctionIcons(material.functionDescriptions)}</TableCell>
                <TableCell className="text-center">{material.traceQuantity} {material.traceUnit}</TableCell>
                <TableCell className="text-center">{material.baseQuantity} {material.baseUnit}</TableCell>
                <TableCell className="text-right">R$ {material.fullPrice.toFixed(2).replace(".", ",")}</TableCell>
                <TableCell className="text-center">
                  {material.purchaseLinks && material.purchaseLinks.length > 0 ? (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" size="sm" className="h-7 px-2 text-xs">
                          <LinkIcon className="mr-1 h-3 w-3" /> ({material.purchaseLinks.length})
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
                              <span className="truncate">{link.split('/')[2]}</span>
                            </a>
                          ))}
                        </div>
                      </PopoverContent>
                    </Popover>
                  ) : (
                    <span className="text-muted-foreground text-xs">N/A</span>
                  )}
                </TableCell>
                <TableCell className="text-center">
                  {(material as CustomMaterial).is_deleted && (
                    <Badge variant="destructive" className="text-xs">Excluído</Badge>
                  )}
                  {material.isDefault && !(material as CustomMaterial).is_deleted && (
                    <Badge variant="secondary" className="text-xs">Padrão</Badge>
                  )}
                  {!material.isDefault && !(material as CustomMaterial).is_deleted && (
                    <Badge variant="default" className="text-xs bg-primary/20 text-primary-foreground">Personalizado</Badge>
                  )}
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex justify-center gap-1">
                    {(material as CustomMaterial).is_deleted ? (
                      <>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7 border-primary text-primary hover:bg-primary hover:text-white"
                          onClick={() => onRestore(material.id)}
                          title="Restaurar Material"
                        >
                          <Redo className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => onPermanentlyDelete(material.id)}
                          title="Excluir Permanentemente"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => onEdit(material)}
                          title="Editar Material"
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        {!material.isDefault && ( // Only show soft delete for custom materials
                          <Button
                            variant="destructive"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => onRemove(material.id, material.type)}
                            title="Remover da Biblioteca (Soft Delete)"
                          >
                            <XCircle className="h-3 w-3" />
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default MaterialTable;