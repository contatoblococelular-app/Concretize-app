import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Plus, X, Settings, Link as LinkIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Material } from "@/types/materials";

interface MaterialFormProps {
  name: string;
  setName: (value: string) => void;
  description: string;
  setDescription: (value: string) => void;
  functionDescriptions: string[];
  // setFunctionDescriptions: (value: string[]) => void; // Removido, pois não é uma prop direta
  currentFunctionSelection: string;
  setCurrentFunctionSelection: (value: string) => void;
  addFunction: () => void;
  removeFunction: (func: string) => void;
  purchaseLinks: string[];
  // setPurchaseLinks: (value: string[]) => void; // Removido, pois não é uma prop direta
  currentLink: string;
  setCurrentLink: (value: string) => void;
  addLink: () => void;
  removeLink: (link: string) => void;
  traceQuantity: number;
  setTraceQuantity: (value: number) => void;
  traceUnit: string;
  setTraceUnit: (value: string) => void;
  baseQuantity: number;
  setBaseQuantity: (value: number) => void;
  baseUnit: string;
  setBaseUnit: (value: string) => void;
  fullPrice: number;
  setFullPrice: (value: number) => void;
  type: Material['type'];
  setType: (value: Material['type']) => void; // CORREÇÃO: Garantir que setType aceita Material['type']
  availableFunctions: string[];
  onOpenAddFunctionModal: () => void;
}

const MaterialForm: React.FC<MaterialFormProps> = ({
  name, setName,
  description, setDescription,
  functionDescriptions,
  // setFunctionDescriptions, // Removido
  currentFunctionSelection, setCurrentFunctionSelection,
  addFunction, removeFunction,
  purchaseLinks,
  // setPurchaseLinks, // Removido
  currentLink, setCurrentLink,
  addLink, removeLink,
  traceQuantity, setTraceQuantity,
  traceUnit, setTraceUnit,
  baseQuantity, setBaseQuantity,
  baseUnit, setBaseUnit,
  fullPrice, setFullPrice,
  type, setType,
  availableFunctions,
  onOpenAddFunctionModal,
}) => {
  return (
    <div className="grid gap-4 py-4">
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialName" className="text-right">Nome</Label>
        <Input id="materialName" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Fibra de Carbono" className="col-span-3" />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialDescription" className="text-right">Descrição</Label>
        <Input id="materialDescription" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Breve descrição do material" className="col-span-3" />
      </div>
      <div className="grid grid-cols-4 items-start gap-4">
        <Label htmlFor="materialFunctionSelection" className="text-right pt-2">Funções</Label>
        <div className="col-span-3 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Select value={currentFunctionSelection} onValueChange={setCurrentFunctionSelection}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Selecione a função" />
              </SelectTrigger>
              <SelectContent>
                {availableFunctions.filter(func => !functionDescriptions.includes(func)).map(func => (
                  <SelectItem key={func} value={func}>{func}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={addFunction} disabled={!currentFunctionSelection}>
                  <Plus className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Adicionar função existente</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={onOpenAddFunctionModal}>
                  <Settings className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Adicionar nova função personalizada</TooltipContent>
            </Tooltip>
          </div>
          {functionDescriptions.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {functionDescriptions.map(func => (
                <Badge key={func} variant="secondary" className="flex items-center gap-1">
                  {func}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => removeFunction(func)} />
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="grid grid-cols-4 items-start gap-4">
        <Label htmlFor="materialCurrentLink" className="text-right pt-2">Links de Compra</Label>
        <div className="col-span-3 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Input id="materialCurrentLink" value={currentLink} onChange={(e) => setCurrentLink(e.target.value)} placeholder="https://loja.com/material" className="flex-1" />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={addLink} disabled={!currentLink.trim()}>
                  <Plus className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Adicionar link de compra</TooltipContent>
            </Tooltip>
          </div>
          {purchaseLinks.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {purchaseLinks.map((link, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-1">
                  <LinkIcon className="h-3 w-3" />
                  <span className="truncate max-w-[100px]">{link.split('/')[2]}</span>
                  <X className="h-3 w-3 cursor-pointer" onClick={() => removeLink(link)} />
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialTraceQuantity" className="text-right">Quant. Traço</Label>
        <Input id="materialTraceQuantity" type="number" value={traceQuantity} onChange={(e) => setTraceQuantity(parseFloat(e.target.value) || 0)} min="0" step="0.1" className="col-span-3" />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialTraceUnit" className="text-right">Unid. Traço</Label>
        <Select value={traceUnit} onValueChange={setTraceUnit}>
          <SelectTrigger className="col-span-3"><SelectValue placeholder="Selecione a unidade" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="kg">kg</SelectItem>
            <SelectItem value="L">L</SelectItem>
            <SelectItem value="g">g</SelectItem>
            <SelectItem value="ml">ml</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialBaseQuantity" className="text-right">Quant. Base</Label>
        <Input id="materialBaseQuantity" type="number" value={baseQuantity} onChange={(e) => setBaseQuantity(parseFloat(e.target.value) || 0)} min="0" step="0.1" className="col-span-3" />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialBaseUnit" className="text-right">Unid. Base</Label>
        <Select value={baseUnit} onValueChange={setBaseUnit}>
          <SelectTrigger className="col-span-3"><SelectValue placeholder="Selecione a unidade" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="kg">kg</SelectItem>
            <SelectItem value="L">L</SelectItem>
            <SelectItem value="g">g</SelectItem>
            <SelectItem value="ml">ml</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialFullPrice" className="text-right">Preço Cheio (R$)</Label>
        <Input id="materialFullPrice" type="number" value={fullPrice} onChange={(e) => setFullPrice(parseFloat(e.target.value) || 0)} min="0" step="0.01" className="col-span-3" />
      </div>
      {setType && (
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="materialType" className="text-right">Tipo</Label>
          <Select value={type} onValueChange={(value: Material['type']) => setType(value)}>
            <SelectTrigger className="col-span-3"><SelectValue placeholder="Selecione o tipo" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="materiaisBasicos">Materiais Básicos</SelectItem>
              <SelectItem value="agregados">Agregados</SelectItem>
              <SelectItem value="aditivos">Aditivos</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
};

export default MaterialForm;