import React, { useState, useEffect } from "react";
import { Material, MaterialPayload } from "@/types/materials";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";
import { functionIconMap } from "@/utils/functionIcons";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

interface MaterialFormContentProps {
  initialMaterial?: Material | null;
  onSubmit: (material: MaterialPayload) => void;
  onCancel: () => void;
  isNewMaterial: boolean;
  availableFunctions: string[];
  initialType?: Material['type'];
  formRef: React.RefObject<HTMLFormElement>;
  formId: string;
  userId: string | undefined; // Adicionado userId
}

const MaterialFormContent: React.FC<MaterialFormContentProps> = ({
  initialMaterial,
  onSubmit,
  onCancel,
  isNewMaterial,
  availableFunctions,
  initialType = "materiaisBasicos",
  formRef,
  formId,
  userId, // Receber userId
}) => {
  const [name, setName] = useState(initialMaterial?.name || "");
  const [description, setDescription] = useState(initialMaterial?.description || "");
  const [traceQuantity, setTraceQuantity] = useState(initialMaterial?.traceQuantity ?? 0);
  const [traceUnit, setTraceUnit] = useState(initialMaterial?.traceUnit || "kg");
  const [baseQuantity, setBaseQuantity] = useState(initialMaterial?.baseQuantity ?? 0);
  const [baseUnit, setBaseUnit] = useState(initialMaterial?.baseUnit || "kg");
  const [fullPrice, setFullPrice] = useState(initialMaterial?.fullPrice ?? 0);
  const [type, setType] = useState<Material['type']>(initialMaterial?.type || initialType);
  const [functionDescriptions, setFunctionDescriptions] = useState<string[]>(initialMaterial?.functionDescriptions || []);
  const [purchaseLinks, setPurchaseLinks] = useState<string[]>(initialMaterial?.purchaseLinks || []);
  const [newFunctionDescription, setNewFunctionDescription] = useState("");
  const [newPurchaseLink, setNewPurchaseLink] = useState("");
  const [isDefault, setIsDefault] = useState(initialMaterial?.isDefault ?? false);
  const [isDeleted, setIsDeleted] = useState(initialMaterial?.is_deleted ?? false);

  useEffect(() => {
    setName(initialMaterial?.name || "");
    setDescription(initialMaterial?.description || "");
    setTraceQuantity(initialMaterial?.traceQuantity ?? 0);
    setTraceUnit(initialMaterial?.traceUnit || "kg");
    setBaseQuantity(initialMaterial?.baseQuantity ?? 0);
    setBaseUnit(initialMaterial?.baseUnit || "kg");
    setFullPrice(initialMaterial?.fullPrice ?? 0);
    setType(initialMaterial?.type || initialType);
    setFunctionDescriptions(initialMaterial?.functionDescriptions || []);
    setPurchaseLinks(initialMaterial?.purchaseLinks || []);
    setIsDefault(initialMaterial?.isDefault ?? false);
    setIsDeleted(initialMaterial?.is_deleted ?? false);
  }, [initialMaterial, initialType]);

  const handleAddFunctionDescription = () => {
    if (newFunctionDescription.trim() && !functionDescriptions.includes(newFunctionDescription.trim())) {
      setFunctionDescriptions([...functionDescriptions, newFunctionDescription.trim()]);
      setNewFunctionDescription("");
    }
  };

  const handleRemoveFunctionDescription = (func: string) => {
    setFunctionDescriptions(functionDescriptions.filter((f) => f !== func));
  };

  const handleAddPurchaseLink = () => {
    if (newPurchaseLink.trim() && !purchaseLinks.includes(newPurchaseLink.trim())) {
      setPurchaseLinks([...purchaseLinks, newPurchaseLink.trim()]);
      setNewPurchaseLink("");
    }
  };

  const handleRemovePurchaseLink = (link: string) => {
    setPurchaseLinks(purchaseLinks.filter((l) => l !== link));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      console.error("[MaterialFormContent] User ID is missing. Cannot submit material form.");
      return;
    }
    const materialPayload: MaterialPayload = {
      id: initialMaterial?.id,
      user_id: userId, // Usar o userId recebido via props
      name,
      description,
      traceQuantity,
      traceUnit,
      baseQuantity,
      baseUnit,
      fullPrice,
      type,
      functionDescriptions,
      purchaseLinks,
      isDefault: isNewMaterial ? false : isDefault, // Novos materiais não são padrão
      is_deleted: isNewMaterial ? false : isDeleted, // Novos materiais não são deletados
      created_at: initialMaterial?.created_at,
      updated_at: new Date().toISOString(),
    };
    console.log("[MaterialFormContent] Submitting with name:", name, "Payload:", materialPayload); // LINHA ADICIONADA
    onSubmit(materialPayload);
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4 py-4" id={formId}>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialName" className="text-right">Nome</Label>
        <Input id="materialName" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" required />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialDescription" className="text-right">Descrição</Label>
        <Textarea id="materialDescription" value={description} onChange={(e) => setDescription(e.target.value)} className="col-span-3" />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialTraceQuantity" className="text-right">Quant. Traço</Label>
        <Input id="materialTraceQuantity" type="number" value={traceQuantity} onChange={(e) => setTraceQuantity(parseFloat(e.target.value) || 0)} min="0" step="0.1" className="col-span-3" />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialTraceUnit" className="text-right">Unid. Traço</Label>
        <Select value={traceUnit} onValueChange={setTraceUnit}>
          <SelectTrigger id="materialTraceUnit" className="col-span-3">
            <SelectValue placeholder="Selecione uma unidade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="kg">kg</SelectItem>
            <SelectItem value="g">g</SelectItem>
            <SelectItem value="L">L</SelectItem>
            <SelectItem value="mL">mL</SelectItem>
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
          <SelectTrigger id="materialBaseUnit" className="col-span-3">
            <SelectValue placeholder="Selecione uma unidade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="kg">kg</SelectItem>
            <SelectItem value="g">g</SelectItem>
            <SelectItem value="L">L</SelectItem>
            <SelectItem value="mL">mL</SelectItem>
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
        <Select value={type} onValueChange={setType}>
          <SelectTrigger id="materialType" className="col-span-3">
            <SelectValue placeholder="Selecione um tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="materiaisBasicos">Materiais Básicos</SelectItem>
            <SelectItem value="agregados">Agregados</SelectItem>
            <SelectItem value="aditivos">Aditivos</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Function Descriptions */}
      <div className="grid grid-cols-4 items-start gap-4">
        <Label className="text-right pt-2">Funções</Label>
        <div className="col-span-3 space-y-2">
          {functionDescriptions.map((func, index) => (
            <div key={index} className="flex items-center gap-2 bg-secondary p-2 rounded-md">
              {functionIconMap[func] && React.createElement(functionIconMap[func].icon, { className: cn("h-4 w-4", functionIconMap[func].colorClass) })}
              <span className="flex-grow text-sm">{func}</span>
              <Button variant="ghost" size="icon" onClick={() => handleRemoveFunctionDescription(func)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <div className="flex gap-2">
            <Select value={newFunctionDescription} onValueChange={setNewFunctionDescription}>
              <SelectTrigger className="flex-grow">
                <SelectValue placeholder="Selecione uma função" />
              </SelectTrigger>
              <SelectContent>
                {availableFunctions.map((func) => (
                  <SelectItem key={func} value={func}>
                    {func}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button type="button" onClick={handleAddFunctionDescription}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Purchase Links */}
      <div className="grid grid-cols-4 items-start gap-4">
        <Label className="text-right pt-2">Links de Compra</Label>
        <div className="col-span-3 space-y-2">
          {purchaseLinks.map((link, index) => (
            <div key={index} className="flex items-center gap-2 bg-secondary p-2 rounded-md">
              <a href={link} target="_blank" rel="noopener noreferrer" className="flex-grow text-sm truncate text-blue-600 hover:underline">{link}</a>
              <Button variant="ghost" size="icon" onClick={() => handleRemovePurchaseLink(link)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <div className="flex gap-2">
            <Input
              placeholder="Adicionar link de compra"
              value={newPurchaseLink}
              onChange={(e) => setNewPurchaseLink(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddPurchaseLink();
                }
              }}
            />
            <Button type="button" onClick={handleAddPurchaseLink}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Is Default Checkbox (only for existing materials, not new ones) */}
      {!isNewMaterial && (
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="isDefault" className="text-right">Material Padrão</Label>
          <div className="col-span-3 flex items-center space-x-2">
            <Checkbox
              id="isDefault"
              checked={isDefault}
              onCheckedChange={(checked) => setIsDefault(!!checked)}
              disabled={true}
            />
            <span className="text-sm text-muted-foreground">Este material é um padrão do sistema.</span>
          </div>
        </div>
      )}

      {/* Is Deleted Checkbox (only for existing materials, not new ones) */}
      {!isNewMaterial && (
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="isDeleted" className="text-right">Desativado</Label>
          <div className="col-span-3 flex items-center space-x-2">
            <Checkbox
              id="isDeleted"
              checked={isDeleted}
              onCheckedChange={(checked) => setIsDeleted(!!checked)}
            />
            <span className="text-sm text-muted-foreground">Marque para desativar este material (não aparecerá na lista).</span>
          </div>
        </div>
      )}
    </form>
  );
};

export default MaterialFormContent;