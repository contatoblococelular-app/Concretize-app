"use client";

import React, { useState, useEffect } from 'react';
import { Material } from '@/types/materials';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useMaterialActions } from '@/hooks/useMaterialActions';
import { useCalculatorState } from '@/contexts/CalculatorContext';
import { toast } from 'react-hot-toast';

interface EditMaterialModalProps {
  isOpen: boolean;
  onClose: () => void;
  material: Material | null;
}

const EditMaterialModal: React.FC<EditMaterialModalProps> = ({ isOpen, onClose, material }) => {
  const calculatorState = useCalculatorState();
  const materialActions = useMaterialActions(calculatorState);
  const { saveCustomMaterialToSupabase } = materialActions;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<Material['type']>('materiaisBasicos');
  const [traceQuantity, setTraceQuantity] = useState<string>('0');
  const [traceUnit, setTraceUnit] = useState('kg');
  const [baseQuantity, setBaseQuantity] = useState<string>('0');
  const [baseUnit, setBaseUnit] = useState('kg');
  const [fullPrice, setFullPrice] = useState<string>('0');
  const [purchaseLinks, setPurchaseLinks] = useState<string[]>([]);
  const [functionDescriptions, setFunctionDescriptions] = useState<string>('');

  useEffect(() => {
    if (isOpen && material) {
      setName(material.name);
      setDescription(material.description || '');
      setType(material.type);
      setTraceQuantity(material.trace_quantity.toString());
      setTraceUnit(material.trace_unit);
      setBaseQuantity(material.base_quantity.toString());
      setBaseUnit(material.base_unit);
      setFullPrice(material.full_price.toString());
      setPurchaseLinks(material.purchase_links || []);
      setFunctionDescriptions(material.function_descriptions ? JSON.stringify(material.function_descriptions) : '');
    }
  }, [isOpen, material]);

  const handleSave = async () => {
    if (!material || !name || !type) {
      toast.error('Nome e tipo do material são obrigatórios.');
      return;
    }

    const updatedMaterial: Material = {
      ...material,
      name,
      description,
      type,
      trace_quantity: parseFloat(traceQuantity),
      trace_unit: traceUnit,
      base_quantity: parseFloat(baseQuantity),
      base_unit: baseUnit,
      full_price: parseFloat(fullPrice),
      purchase_links: purchaseLinks.filter(link => link.trim() !== ''),
      function_descriptions: functionDescriptions ? JSON.parse(functionDescriptions) : null,
    };

    try {
      await saveCustomMaterialToSupabase(updatedMaterial);
      toast.success('Material atualizado com sucesso!');
      onClose();
    } catch (error) {
      console.error('Erro ao atualizar material:', error);
      toast.error('Erro ao atualizar material.');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Material</DialogTitle>
          <DialogDescription>
            Edite os detalhes do material selecionado.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Nome
            </Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="type" className="text-right">
              Tipo
            </Label>
            <Select value={type} onValueChange={(value: Material['type']) => setType(value)}>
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
            <Label htmlFor="description" className="text-right">
              Descrição
            </Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="traceQuantity" className="text-right">
              Quantidade de Traço
            </Label>
            <Input
              id="traceQuantity"
              type="number"
              value={traceQuantity}
              onChange={(e) => setTraceQuantity(e.target.value)}
              className="col-span-2"
            />
            <Select value={traceUnit} onValueChange={setTraceUnit}>
              <SelectTrigger className="col-span-1">
                <SelectValue placeholder="Unidade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="kg">kg</SelectItem>
                <SelectItem value="g">g</SelectItem>
                <SelectItem value="L">L</SelectItem>
                <SelectItem value="ml">ml</SelectItem>
                <SelectItem value="m3">m³</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="baseQuantity" className="text-right">
              Quantidade Base
            </Label>
            <Input
              id="baseQuantity"
              type="number"
              value={baseQuantity}
              onChange={(e) => setBaseQuantity(e.target.value)}
              className="col-span-2"
            />
            <Select value={baseUnit} onValueChange={setBaseUnit}>
              <SelectTrigger className="col-span-1">
                <SelectValue placeholder="Unidade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="kg">kg</SelectItem>
                <SelectItem value="g">g</SelectItem>
                <SelectItem value="L">L</SelectItem>
                <SelectItem value="ml">ml</SelectItem>
                <SelectItem value="m3">m³</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="fullPrice" className="text-right">
              Preço Total
            </Label>
            <Input
              id="fullPrice"
              type="number"
              value={fullPrice}
              onChange={(e) => setFullPrice(e.target.value)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="functionDescriptions" className="text-right">
              Funções (JSON)
            </Label>
            <Textarea
              id="functionDescriptions"
              value={functionDescriptions}
              onChange={(e) => setFunctionDescriptions(e.target.value)}
              className="col-span-3"
              placeholder='Ex: {"densidade": "1.5", "absorcao": "0.02"}'
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="purchaseLinks" className="text-right">
              Links de Compra
            </Label>
            <Input
              id="purchaseLinks"
              value={purchaseLinks.join(', ')}
              onChange={(e) => setPurchaseLinks(e.target.value.split(',').map(link => link.trim()))}
              className="col-span-3"
              placeholder="Link 1, Link 2"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>
            Salvar Alterações
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditMaterialModal;