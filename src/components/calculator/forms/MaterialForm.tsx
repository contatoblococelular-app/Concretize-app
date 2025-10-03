import React, { useState, useEffect } from "react";
import { Material, MaterialPayload } from "@/types/materials";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { functionIconMap } from "@/utils/functionIcons";
import { toast } from "sonner";

interface MaterialFormProps {
  initialMaterial?: Material | null;
  onSave: (material: MaterialPayload) => void;
  onCancel: () => void;
  isNewMaterial: boolean;
}

const MaterialForm: React.FC<MaterialFormProps> = ({
  initialMaterial,
  onSave,
  onCancel,
  isNewMaterial,
}) => {
  const [name, setName] = useState(initialMaterial?.name || "");
  const [description, setDescription] = useState(initialMaterial?.description || "");
  const [functionDescriptions, setFunctionDescriptions] = useState<string[]>(initialMaterial?.functionDescriptions || []);
  const [purchaseLinks, setPurchaseLinks] = useState<string[]>(initialMaterial?.purchaseLinks || []);
  const [traceQuantity, setTraceQuantity] = useState<number>(initialMaterial?.traceQuantity ?? 0);
  const [traceUnit, setTraceUnit] = useState<string>(initialMaterial?.traceUnit || "kg");
  const [baseQuantity, setBaseQuantity] = useState<number>(initialMaterial?.baseQuantity ?? 0);
  const [baseUnit, setBaseUnit] = useState<string>(initialMaterial?.baseUnit || "kg");
  const [fullPrice, setFullPrice] = useState<number>(initialMaterial?.fullPrice ?? 0);
  const [type, setType] = useState<Material['type']>(initialMaterial?.type || "materiaisBasicos");
  const [isDefault, setIsDefault] = useState<boolean>(initialMaterial?.isDefault ?? false);
  const [isDeleted, setIsDeleted] = useState<boolean>(initialMaterial?.is_deleted ?? false);

  useEffect(() => {
    if (initialMaterial) {
      setName(initialMaterial.name || "");
      setDescription(initialMaterial.description || "");
      setFunctionDescriptions(initialMaterial.functionDescriptions || []);
      setPurchaseLinks(initialMaterial.purchaseLinks || []);
      setTraceQuantity(initialMaterial.traceQuantity ?? 0);
      setTraceUnit(initialMaterial.traceUnit || "kg");
      setBaseQuantity(initialMaterial.baseQuantity ?? 0);
      setBaseUnit(initialMaterial.baseUnit || "kg");
      setFullPrice(initialMaterial.fullPrice ?? 0);
      setType(initialMaterial.type || "materiaisBasicos");
      setIsDefault(initialMaterial.isDefault ?? false);
      setIsDeleted(initialMaterial.is_deleted ?? false);
    } else {
      // Reset form for new material
      setName("");
      setDescription("");
      setFunctionDescriptions([]);
      setPurchaseLinks([]);
      setTraceQuantity(0);
      setTraceUnit("kg");
      setBaseQuantity(0);
      setBaseUnit("kg");
      setFullPrice(0);
      setType("materiaisBasicos");
      setIsDefault(false);
      setIsDeleted(false);
    }
  }, [initialMaterial]);

  const handleSave = () => {
    if (!name.trim()) {
      toast.error("O nome do material é obrigatório.");
      return;
    }

    const materialToSave: MaterialPayload = {
      id: initialMaterial?.id, // Keep ID for updates
      name,
      description,
      functionDescriptions,
      purchaseLinks,
      traceQuantity,
      traceUnit,
      baseQuantity,
      baseUnit,
      fullPrice,
      type,
      isDefault,
      is_deleted: isDeleted,
      created_at: initialMaterial?.created_at,
      updated_at: new Date().toISOString(),
    };
    console.log("[MaterialForm] Material payload before calling onSave:", JSON.stringify(materialToSave, null, 2)); // NEW LOG
    onSave(materialToSave);
  };

  const handleAddFunction = () => {
    setFunctionDescriptions([...functionDescriptions, ""]);
  };

  const handleFunctionChange = (index: number, value: string) => {
    const newFunctions = [...functionDescriptions];
    newFunctions[index] = value;
    setFunctionDescriptions(newFunctions);
  };

  const handleRemoveFunction = (index: number) => {
    const newFunctions = functionDescriptions.filter((_, i) => i !== index);
    setFunctionDescriptions(newFunctions);
  };

  const handleAddLink = () => {
    setPurchaseLinks([...purchaseLinks, ""]);
  };

  const handleLinkChange = (index: number, value: string) => {
    const newLinks = [...purchaseLinks];
    newLinks[index] = value;
    setPurchaseLinks(newLinks);
  };

  const handleRemoveLink = (index: number) => {
    const newLinks = purchaseLinks.filter((_, i) => i !== index);
    setPurchaseLinks(newLinks);
  };

  return (
    <div className="grid gap-4 py-4">
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialName" className="text-right">Nome</Label>
        <Input id="materialName" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialDescription" className="text-right">Descrição</Label>
        <Textarea id="materialDescription" value={description} onChange={(e) => setDescription(e.target.value)} className="col-span-3" />
      </div>

      {/* Function Descriptions */}
      <div className="grid grid-cols-4 items-start gap-4">
        <Label className="text-right pt-2">Funções</Label>
        <div className="col-span-3 space-y-2">
          {functionDescriptions.map((funcDesc, index) => (
            <div key={index} className="flex items-center gap-2">
              <Select value={funcDesc} onValueChange={(value) => handleFunctionChange(index, value)}>
                <SelectTrigger className="flex-grow">
                  <SelectValue placeholder="Selecione uma função" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(functionIconMap).map((key) => (
                    <SelectItem key={key} value={key}>
                      {key}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon" onClick={() => handleRemoveFunction(index)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button variant="outline" onClick={handleAddFunction} className="w-full">
            Adicionar Função
          </Button>
        </div>
      </div>

      {/* Purchase Links */}
      <div className="grid grid-cols-4 items-start gap-4">
        <Label className="text-right pt-2">Links de Compra</Label>
        <div className="col-span-3 space-y-2">
          {purchaseLinks.map((link, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                value={link}
                onChange={(e) => handleLinkChange(index, e.target.value)}
                placeholder="URL do link de compra"
                className="flex-grow"
              />
              <Button variant="outline" size="icon" onClick={() => handleRemoveLink(index)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button variant="outline" onClick={handleAddLink} className="w-full">
            Adicionar Link
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialTraceQuantity" className="text-right">Quant. Traço</Label>
        <Input id="materialTraceQuantity" type="number" value={traceQuantity} onChange={(e) => setTraceQuantity(parseFloat(e.target.value) || 0)} min="0" step="0.1" className="col-span-3" />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialTraceUnit" className="text-right">Unid. Traço</Label>
        <Select value={traceUnit} onValueChange={setTraceUnit}>
          <SelectTrigger className="col-span-3">
            <SelectValue placeholder="Selecione a unidade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="kg">kg</SelectItem>
            <SelectItem value="g">g</SelectItem>
            <SelectItem value="L">L</SelectItem>
            <SelectItem value="ml">ml</SelectItem>
            <SelectItem value="m">m</SelectItem>
            <SelectItem value="cm">cm</SelectItem>
            <SelectItem value="un">un</SelectItem>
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
          <SelectTrigger className="col-span-3">
            <SelectValue placeholder="Selecione a unidade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="kg">kg</SelectItem>
            <SelectItem value="g">g</SelectItem>
            <SelectItem value="L">L</SelectItem>
            <SelectItem value="ml">ml</SelectItem>
            <SelectItem value="m">m</SelectItem>
            <SelectItem value="cm">cm</SelectItem>
            <SelectItem value="un">un</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialFullPrice" className="text-right">Preço Total</Label>
        <Input id="materialFullPrice" type="number" value={fullPrice} onChange={(e) => setFullPrice(parseFloat(e.target.value) || 0)} min="0" step="0.01" className="col-span-3" />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialType" className="text-right">Tipo</Label>
        <Select value={type} onValueChange={(value) => setType(value as Material['type'])}>
          <SelectTrigger className="col-span-3">
            <SelectValue placeholder="Selecione o tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="materiaisBasicos">Materiais Básicos</SelectItem>
            <SelectItem value="agregados">Agregados</SelectItem>
            <SelectItem value="aditivos">Aditivos</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialIsDefault" className="text-right">Padrão</Label>
        <Checkbox
          id="materialIsDefault"
          checked={isDefault}
          onCheckedChange={(checked) => setIsDefault(!!checked)}
          className="col-span-3"
        />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialIsDeleted" className="text-right">Deletado (Soft)</Label>
        <Checkbox
          id="materialIsDeleted"
          checked={isDeleted}
          onCheckedChange={(checked) => setIsDeleted(!!checked)}
          className="col-span-3"
        />
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <Button variant="outline" onClick={onCancel}>Cancelar</Button>
        <Button onClick={handleSave}>Salvar</Button>
      </div>
    </div>
  );
};

export default MaterialForm;