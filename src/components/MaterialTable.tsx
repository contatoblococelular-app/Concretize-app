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
import { Pencil, Trash2, Link as LinkIcon, Circle } from "lucide-react";
import { Material, CustomMaterial, MaterialPayload } from "@/types/materials"; // Import MaterialPayload
import { cn } from "@/lib/utils";
import { functionIconMap } from "@/utils/functionIcons";
import { toast } from "sonner"; // Import toast

interface MaterialTableProps {
  allMaterials: (Material | CustomMaterial)[];
  onEdit: (material: Material) => void;
  onPermanentlyDelete: (material: MaterialPayload) => void; // Updated signature
  userId: string | undefined; // Added userId prop
}

const MaterialTable: React.FC<MaterialTableProps> = ({
  allMaterials,
  onEdit,
  onPermanentlyDelete,
  userId, // Receive userId
}) => {
  const renderFunctionIcons = (functionDescriptions?: string[]) => {
    if (!functionDescriptions || functionDescriptions.length === 0) return <span className="text-muted-foreground text-xs">N/A</span>;
    return (
      <div className="flex flex-wrap gap-1 justify-start">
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
    <div className="bg-card rounded-lg shadow-md p-4 sm:p-6 border border-border">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[160px]">Nome</TableHead>
              <TableHead className="w-[70px] text-center">Tipo</TableHead>
              <TableHead className="w-[160px]">Descrição</TableHead>
              <TableHead className="w-[70px] text-center">Funções</TableHead>
              <TableHead className="w-[90px] text-center">Quant. Base</TableHead>
              <TableHead className="w-[80px] text-right">Preço Cheio</TableHead>
              <TableHead className="w-[70px] text-center">Links</TableHead>
              <TableHead className="w-[70px] text-center">Status</TableHead>
              <TableHead className="w-[100px] text-center">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allMaterials.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                  Nenhum material encontrado.
                </TableCell>
              </TableRow>
            ) : (
              allMaterials.map((material) => (
                <TableRow key={material.id}>
                  <TableCell className="font-medium">{material.name}</TableCell>
                  <TableCell className="text-center">{getMaterialTypeLabel(material.type)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground max-w-[160px] truncate">{material.description}</TableCell>
                  <TableCell className="text-center">{renderFunctionIcons(material.functionDescriptions)}</TableCell>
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
                              <a key={index} href={link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-2 rounded-md hover:bg-accent text-sm text-muted-foreground hover:text-foreground transition-colors">
                                <LinkIcon className="h-4 w-4 flex-shrink-0" />
                                <span className="truncate">{link.split('/')[2] || link}</span>
                              </a>
                            ))}
                          </div>
                        </PopoverContent>
                      </Popover>
                    ) : <span className="text-muted-foreground text-xs">N/A</span>}
                  </TableCell>
                  <TableCell className="text-center">
                    {material.isDefault ? <Badge variant="secondary" className="text-xs">Padrão</Badge> : <Badge variant="default" className="text-xs bg-primary/20 text-primary-foreground">Personalizado</Badge>}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center gap-1">
                      <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => onEdit(material)} title="Editar Material"><Pencil className="h-3 w-3" /></Button>
                      <Button variant="destructive" size="icon" className="h-7 w-7" onClick={() => {
                        if (!userId) {
                          toast.error("Você precisa estar logado para excluir materiais.");
                          return;
                        }
                        const materialPayload: MaterialPayload = {
                          ...material,
                          user_id: userId,
                          functionDescriptions: material.functionDescriptions || [],
                          purchaseLinks: material.purchaseLinks || [],
                        };
                        onPermanentlyDelete(materialPayload);
                      }} title="Excluir Permanentemente"><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-4">
        {allMaterials.length === 0 ? (
          <div className="h-24 text-center text-muted-foreground flex items-center justify-center">Nenhum material encontrado.</div>
        ) : (
          allMaterials.map((material) => (
            <div key={material.id} className="border rounded-lg p-4 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-foreground">{material.name}</h3>
                  <p className="text-sm text-muted-foreground truncate max-w-[200px]">{material.description}</p>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => onEdit(material)} title="Editar Material"><Pencil className="h-4 w-4" /></Button>
                  <Button variant="destructive" size="icon" className="h-8 w-8" onClick={() => {
                    if (!userId) {
                      toast.error("Você precisa estar logado para excluir materiais.");
                      return;
                    }
                    const materialPayload: MaterialPayload = {
                      ...material,
                      user_id: userId,
                      functionDescriptions: material.functionDescriptions || [],
                      purchaseLinks: material.purchaseLinks || [],
                    };
                    onPermanentlyDelete(materialPayload);
                  }} title="Excluir Permanentemente"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <div><strong className="text-muted-foreground">Tipo:</strong> {getMaterialTypeLabel(material.type)}</div>
                <div><strong className="text-muted-foreground">Status:</strong> {material.isDefault ? <Badge variant="secondary" className="text-xs">Padrão</Badge> : <Badge variant="default" className="text-xs bg-primary/20 text-primary-foreground">Personalizado</Badge>}</div>
                <div><strong className="text-muted-foreground">Quant. Base:</strong> {material.baseQuantity} {material.baseUnit}</div>
                <div><strong className="text-muted-foreground">Preço:</strong> R$ {material.fullPrice.toFixed(2).replace(".", ",")}</div>
                <div className="col-span-2"><strong className="text-muted-foreground">Funções:</strong> <div className="inline-flex ml-2">{renderFunctionIcons(material.functionDescriptions)}</div></div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MaterialTable;