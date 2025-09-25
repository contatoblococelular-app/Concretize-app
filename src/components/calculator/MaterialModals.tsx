import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import AppButton from "@/components/AppButton";
import { Plus, X, CheckCircle, Settings, Link as LinkIcon, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Material } from "@/types/materials";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useMaterialActions } from "@/hooks/useMaterialActions";

interface MaterialModalsProps {
  modalState: ReturnType<typeof useMaterialModals>;
  calculatorState: ReturnType<typeof useCalculatorState>;
  materialActions: ReturnType<typeof useMaterialActions>;
}

const MaterialModals: React.FC<MaterialModalsProps> = ({ modalState, calculatorState, materialActions }) => {
  const { availableFunctions } = calculatorState;
  const {
    isCustomMaterialModalOpen, setIsCustomMaterialModalOpen,
    newCustomItemName, setNewCustomItemName,
    newCustomItemTraceQuantity, setNewCustomItemTraceQuantity,
    newCustomItemTraceUnit, setNewCustomItemTraceUnit,
    newCustomItemBaseQuantity, setNewCustomItemBaseQuantity,
    newCustomItemBaseUnit, setNewCustomItemBaseUnit,
    newCustomItemFullPrice, setNewCustomItemFullPrice,
    newCustomItemDescription, setNewCustomItemDescription,
    newCustomItemFunctionDescriptions, setNewCustomItemFunctionDescriptions,
    newCustomItemPurchaseLinks, setNewCustomItemPurchaseLinks,
    newCustomItemCurrentLink, setNewCustomItemCurrentLink,
    newCustomItemType,
    currentNewFunctionSelection, setCurrentNewFunctionSelection,
    addCustomMaterial,
    addFunctionToNewMaterial,
    removeFunctionFromNewMaterial,
    addNewCustomPurchaseLink,
    removeNewCustomPurchaseLink,

    isEditMaterialModalOpen, setIsEditMaterialModalOpen,
    editingMaterial,
    editMaterialName, setEditMaterialName,
    editMaterialTraceQuantity, setEditMaterialTraceQuantity,
    editMaterialTraceUnit, setEditMaterialTraceUnit,
    editMaterialBaseQuantity, setEditMaterialBaseQuantity,
    editMaterialBaseUnit, setEditMaterialBaseUnit,
    editMaterialFullPrice, setEditMaterialFullPrice,
    editMaterialDescription, setEditMaterialDescription,
    editMaterialFunctionDescriptions, setEditMaterialFunctionDescriptions,
    editMaterialPurchaseLinks, setEditMaterialPurchaseLinks,
    editMaterialCurrentLink, setEditMaterialCurrentLink,
    editMaterialType, setEditMaterialType,
    currentEditFunctionSelection, setCurrentEditFunctionSelection,
    saveEditedMaterialHandler,
    addFunctionToEditMaterial,
    removeFunctionFromEditMaterial,
    addEditPurchaseLink,
    removeEditPurchaseLink,

    isAddFunctionModalOpen, setIsAddFunctionModalOpen,
    newFunctionInput, setNewFunctionInput,
    handleAddFunction,
  } = modalState;

  const { permanentlyDeleteCustomItem } = materialActions;

  const handlePermanentDelete = () => {
    if (editingMaterial) {
      permanentlyDeleteCustomItem(editingMaterial.id);
      setIsEditMaterialModalOpen(false); // Close modal
    }
  };

  return (
    <>
      {/* Modal para adicionar novo material *personalizado* */}
      <Dialog open={isCustomMaterialModalOpen} onOpenChange={setIsCustomMaterialModalOpen}>
        <DialogContent className="w-[90%] max-w-md p-6 flex flex-col max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="text-lg font-medium text-primary">Adicionar Novo Material Personalizado ({newCustomItemType === 'materiaisBasicos' ? 'Básico' : newCustomItemType === 'agregados' ? 'Agregado' : 'Aditivo'})</DialogTitle>
          </DialogHeader>
          <div className="flex-grow overflow-y-auto pr-4 -mr-4">
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="newCustomItemName" className="text-right">Nome</Label>
                <Input
                  id="newCustomItemName"
                  value={newCustomItemName}
                  onChange={(e) => setNewCustomItemName(e.target.value)}
                  placeholder="Ex: Fibra de Carbono"
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="newCustomItemDescription" className="text-right">Descrição</Label>
                <Input
                  id="newCustomItemDescription"
                  value={newCustomItemDescription}
                  onChange={(e) => setNewCustomItemDescription(e.target.value)}
                  placeholder="Breve descrição do material"
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="newCustomItemFunctionSelection" className="text-right pt-2">Funções</Label>
                <div className="col-span-3 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Select value={currentNewFunctionSelection} onValueChange={setCurrentNewFunctionSelection}>
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Selecione a função" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableFunctions.filter(func => !newCustomItemFunctionDescriptions.includes(func)).map(func => (
                          <SelectItem key={func} value={func}>{func}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="icon" onClick={addFunctionToNewMaterial} disabled={!currentNewFunctionSelection}>
                          <Plus className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Adicionar função existente</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="icon" onClick={() => setIsAddFunctionModalOpen(true)}>
                          <Settings className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Adicionar nova função personalizada</TooltipContent>
                    </Tooltip>
                  </div>
                  {newCustomItemFunctionDescriptions.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {newCustomItemFunctionDescriptions.map(func => (
                        <Badge key={func} variant="secondary" className="flex items-center gap-1">
                          {func}
                          <X className="h-3 w-3 cursor-pointer" onClick={() => removeFunctionFromNewMaterial(func)} />
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              {/* Purchase Links Section */}
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="newCustomItemCurrentLink" className="text-right pt-2">Links de Compra</Label>
                <div className="col-span-3 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Input
                      id="newCustomItemCurrentLink"
                      value={newCustomItemCurrentLink}
                      onChange={(e) => setNewCustomItemCurrentLink(e.target.value)}
                      placeholder="https://loja.com/material"
                      className="flex-1"
                    />
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="icon" onClick={addNewCustomPurchaseLink} disabled={!newCustomItemCurrentLink.trim()}>
                          <Plus className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Adicionar link de compra</TooltipContent>
                    </Tooltip>
                  </div>
                  {newCustomItemPurchaseLinks.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {newCustomItemPurchaseLinks.map((link, index) => (
                        <Badge key={index} variant="secondary" className="flex items-center gap-1">
                          <LinkIcon className="h-3 w-3" />
                          <span className="truncate max-w-[100px]">{link.split('/')[2]}</span>
                          <X className="h-3 w-3 cursor-pointer" onClick={() => removeNewCustomPurchaseLink(link)} />
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="newCustomItemTraceQuantity" className="text-right">Quant. Traço</Label>
                <Input
                  id="newCustomItemTraceQuantity"
                  type="number"
                  value={newCustomItemTraceQuantity}
                  onChange={(e) => setNewCustomItemTraceQuantity(parseFloat(e.target.value) || 0)}
                  min="0"
                  step="0.1"
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="newCustomItemTraceUnit" className="text-right">Unid. Traço</Label>
                <Select value={newCustomItemTraceUnit} onValueChange={setNewCustomItemTraceUnit}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Selecione a unidade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kg">kg</SelectItem>
                    <SelectItem value="L">L</SelectItem>
                    <SelectItem value="g">g</SelectItem>
                    <SelectItem value="ml">ml</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="newCustomItemBaseQuantity" className="text-right">Quant. Base</Label>
                <Input
                  id="newCustomItemBaseQuantity"
                  type="number"
                  value={newCustomItemBaseQuantity}
                  onChange={(e) => setNewCustomItemBaseQuantity(parseFloat(e.target.value) || 0)}
                  min="0"
                  step="0.1"
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="newCustomItemBaseUnit" className="text-right">Unid. Base</Label>
                <Select value={newCustomItemBaseUnit} onValueChange={setNewCustomItemBaseUnit}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Selecione a unidade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kg">kg</SelectItem>
                    <SelectItem value="L">L</SelectItem>
                    <SelectItem value="g">g</SelectItem>
                    <SelectItem value="ml">ml</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="newCustomItemFullPrice" className="text-right">Preço Cheio (R$)</Label>
                <Input
                  id="newCustomItemFullPrice"
                  type="number"
                  value={newCustomItemFullPrice}
                  onChange={(e) => setNewCustomItemFullPrice(parseFloat(e.target.value) || 0)}
                  min="0"
                  step="0.01"
                  className="col-span-3"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCustomMaterialModalOpen(false)}>
              Cancelar
            </Button>
            <AppButton onClick={addCustomMaterial}>
              <CheckCircle className="h-4 w-4 mr-2" /> Adicionar Material
            </AppButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal para editar material existente */}
      <Dialog open={isEditMaterialModalOpen} onOpenChange={setIsEditMaterialModalOpen}>
        <DialogContent className="w-[90%] max-w-md p-6 flex flex-col max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="text-lg font-medium text-primary">Editar Material: {editMaterialName}</DialogTitle>
          </DialogHeader>
          <div className="flex-grow overflow-y-auto pr-4 -mr-4">
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editMaterialName" className="text-right">Nome</Label>
                <Input
                  id="editMaterialName"
                  value={editMaterialName}
                  onChange={(e) => setEditMaterialName(e.target.value)}
                  placeholder="Nome do Material"
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editMaterialDescription" className="text-right">Descrição</Label>
                <Input
                  id="editMaterialDescription"
                  value={editMaterialDescription}
                  onChange={(e) => setEditMaterialDescription(e.target.value)}
                  placeholder="Breve descrição do material"
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="editMaterialFunctionSelection" className="text-right pt-2">Funções</Label>
                <div className="col-span-3 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Select value={currentEditFunctionSelection} onValueChange={setCurrentEditFunctionSelection}>
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Selecione a função" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableFunctions.filter(func => !editMaterialFunctionDescriptions.includes(func)).map(func => (
                          <SelectItem key={func} value={func}>{func}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="icon" onClick={addFunctionToEditMaterial} disabled={!currentEditFunctionSelection}>
                          <Plus className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Adicionar função existente</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="icon" onClick={() => setIsAddFunctionModalOpen(true)}>
                          <Settings className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Adicionar nova função personalizada</TooltipContent>
                    </Tooltip>
                  </div>
                  {editMaterialFunctionDescriptions.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {editMaterialFunctionDescriptions.map(func => (
                        <Badge key={func} variant="secondary" className="flex items-center gap-1">
                          {func}
                          <X className="h-3 w-3 cursor-pointer" onClick={() => removeFunctionFromEditMaterial(func)} />
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              {/* Purchase Links Section */}
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="editMaterialCurrentLink" className="text-right pt-2">Links de Compra</Label>
                <div className="col-span-3 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Input
                      id="editMaterialCurrentLink"
                      value={editMaterialCurrentLink}
                      onChange={(e) => setEditMaterialCurrentLink(e.target.value)}
                      placeholder="https://loja.com/material"
                      className="flex-1"
                    />
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="icon" onClick={addEditPurchaseLink} disabled={!editMaterialCurrentLink.trim()}>
                          <Plus className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Adicionar link de compra</TooltipContent>
                    </Tooltip>
                  </div>
                  {editMaterialPurchaseLinks.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {editMaterialPurchaseLinks.map((link, index) => (
                        <Badge key={index} variant="secondary" className="flex items-center gap-1">
                          <LinkIcon className="h-3 w-3" />
                          <span className="truncate max-w-[100px]">{link.split('/')[2]}</span>
                          <X className="h-3 w-3 cursor-pointer" onClick={() => removeEditPurchaseLink(link)} />
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editMaterialTraceQuantity" className="text-right">Quant. Traço</Label>
                <Input
                  id="editMaterialTraceQuantity"
                  type="number"
                  value={editMaterialTraceQuantity}
                  onChange={(e) => setEditMaterialTraceQuantity(parseFloat(e.target.value) || 0)}
                  min="0"
                  step="0.1"
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editMaterialTraceUnit" className="text-right">Unid. Traço</Label>
                <Select value={editMaterialTraceUnit} onValueChange={setEditMaterialTraceUnit}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Selecione a unidade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kg">kg</SelectItem>
                    <SelectItem value="L">L</SelectItem>
                    <SelectItem value="g">g</SelectItem>
                    <SelectItem value="ml">ml</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editMaterialBaseQuantity" className="text-right">Quant. Base</Label>
                <Input
                  id="editMaterialBaseQuantity"
                  type="number"
                  value={editMaterialBaseQuantity}
                  onChange={(e) => setEditMaterialBaseQuantity(parseFloat(e.target.value) || 0)}
                  min="0"
                  step="0.1"
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editMaterialBaseUnit" className="text-right">Unid. Base</Label>
                <Select value={editMaterialBaseUnit} onValueChange={setEditMaterialBaseUnit}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Selecione a unidade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kg">kg</SelectItem>
                    <SelectItem value="L">L</SelectItem>
                    <SelectItem value="g">g</SelectItem>
                    <SelectItem value="ml">ml</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editMaterialFullPrice" className="text-right">Preço Cheio (R$)</Label>
                <Input
                  id="editMaterialFullPrice"
                  type="number"
                  value={editMaterialFullPrice}
                  onChange={(e) => setEditMaterialFullPrice(parseFloat(e.target.value) || 0)}
                  min="0"
                  step="0.01"
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editMaterialType" className="text-right">Tipo</Label>
                <Select value={editMaterialType} onValueChange={(value: 'materiaisBasicos' | 'agregados' | 'aditivos') => setEditMaterialType(value)}>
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
            </div>
          </div>
          <DialogFooter className="flex w-full flex-wrap items-center justify-between gap-y-2 pt-4">
            <div>
              {editingMaterial && !editingMaterial.isDefault && (
                <Button variant="destructive" onClick={handlePermanentDelete}>
                  <Trash2 className="mr-2 h-4 w-4" /> Excluir Permanentemente
                </Button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setIsEditMaterialModalOpen(false)}>
                Cancelar
              </Button>
              <AppButton onClick={saveEditedMaterialHandler}>
                Salvar Alterações
              </AppButton>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal para adicionar nova função */}
      <Dialog open={isAddFunctionModalOpen} onOpenChange={setIsAddFunctionModalOpen}>
        <DialogContent className="w-[90%] max-w-sm p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-medium text-primary">Adicionar Nova Função</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="newFunctionInput" className="text-right">Nome da Função</Label>
              <Input
                id="newFunctionInput"
                value={newFunctionInput}
                onChange={(e) => setNewFunctionInput(e.target.value)}
                placeholder="Ex: Impermeabilizante"
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddFunctionModalOpen(false)}>
              Cancelar
            </Button>
            <AppButton onClick={handleAddFunction}>
              Adicionar Função
            </AppButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default MaterialModals;