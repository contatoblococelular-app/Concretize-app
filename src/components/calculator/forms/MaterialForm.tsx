import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CustomMaterial } from "@/types/materials";
import { MultiSelect } from "@/components/ui/multi-select";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";

interface MaterialFormProps {
  material: CustomMaterial; // O material sendo editado/adicionado
  onFormChange: (updatedFields: Partial<CustomMaterial>) => void; // Callback para as mudanças
  availableFunctions: string[];
}

const MaterialForm: React.FC<MaterialFormProps> = ({
  material,
  onFormChange,
  availableFunctions,
}) => {
  const handleInputChange = (field: keyof CustomMaterial, value: any) => {
    onFormChange({ [field]: value });
  };

  const handleFunctionChange = (selectedFunctions: string[]) => {
    onFormChange({ functionDescriptions: selectedFunctions });
  };

  const handleAddLink = () => {
    onFormChange({ purchaseLinks: [...(material.purchaseLinks || []), ""] });
  };

  const handleLinkChange = (index: number, value: string) => {
    const newLinks = [...(material.purchaseLinks || [])];
    newLinks[index] = value;
    onFormChange({ purchaseLinks: newLinks });
  };

  const handleRemoveLink = (index: number) => {
    const newLinks = (material.purchaseLinks || []).filter((_, i) => i !== index);
    onFormChange({ purchaseLinks: newLinks });
  };

  return (
    <div className="grid gap-4 py-4">
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialName" className="text-right">Nome</Label>
        <Input
          id="materialName"
          value={material.name}
          onChange={(e) => handleInputChange("name", e.target.value)}
          className="col-span-3"
        />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialDescription" className="text-right">Descrição</Label>
        <Textarea
          id="materialDescription"
          value={material.description || ""}
          onChange={(e) => handleInputChange("description", e.target.value)}
          className="col-span-3"
        />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialTraceQuantity" className="text-right">Quant. Traço</Label>
        <Input
          id="materialTraceQuantity"
          type="number"
          value={material.traceQuantity}
          onChange={(e) => handleInputChange("traceQuantity", parseFloat(e.target.value) || 0)}
          min="0"
          step="0.1"
          className="col-span-3"
        />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialTraceUnit" className="text-right">Unid. Traço</Label>
        <Input
          id="materialTraceUnit"
          value={material.traceUnit}
          onChange={(e) => handleInputChange("traceUnit", e.target.value)}
          className="col-span-3"
        />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialBaseQuantity" className="text-right">Quant. Compra</Label>
        <Input
          id="materialBaseQuantity"
          type="number"
          value={material.baseQuantity}
          onChange={(e) => handleInputChange("baseQuantity", parseFloat(e.target.value) || 0)}
          min="0"
          step="0.1"
          className="col-span-3"
        />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialBaseUnit" className="text-right">Unid. Compra</Label>
        <Input
          id="materialBaseUnit"
          value={material.baseUnit}
          onChange={(e) => handleInputChange("baseUnit", e.target.value)}
          className="col-span-3"
        />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialFullPrice" className="text-right">Preço Total</Label>
        <Input
          id="materialFullPrice"
          type="number"
          value={material.fullPrice}
          onChange={(e) => handleInputChange("fullPrice", parseFloat(e.target.value) || 0)}
          min="0"
          step="0.01"
          className="col-span-3"
        />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialType" className="text-right">Tipo</Label>
        <select
          id="materialType"
          value={material.type}
          onChange={(e) => handleInputChange("type", e.target.value)}
          className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="materiaisBasicos">Materiais Básicos</option>
          <option value="agregados">Agregados</option>
          <option value="aditivos">Aditivos</option>
        </select>
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="materialFunctions" className="text-right">Funções</Label>
        <div className="col-span-3">
          <MultiSelect
            options={availableFunctions.map(f => ({ label: f, value: f }))}
            selected={material.functionDescriptions || []}
            onSelectedChange={handleFunctionChange}
            placeholder="Selecione as funções"
          />
        </div>
      </div>
      <div className="grid grid-cols-4 items-start gap-4">
        <Label className="text-right pt-2">Links de Compra</Label>
        <div className="col-span-3 flex flex-col gap-2">
          {(material.purchaseLinks || []).map((link, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                type="url"
                value={link}
                onChange={(e) => handleLinkChange(index, e.target.value)}
                placeholder="URL do link de compra"
              />
              <Button variant="ghost" size="icon" onClick={() => handleRemoveLink(index)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={handleAddLink} className="w-fit">
            <Plus className="h-4 w-4 mr-2" /> Adicionar Link
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MaterialForm;