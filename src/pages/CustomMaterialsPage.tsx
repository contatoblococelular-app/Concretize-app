import React, { useState, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, ExternalLink, Settings, Undo2, Upload, Download } from "lucide-react"; // Importar Download
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import AddMaterialModal from "@/components/calculator/modals/AddMaterialModal";
import EditMaterialModal from "@/components/calculator/modals/EditMaterialModal";
import DeletedMaterialsModal from "@/components/calculator/modals/DeletedMaterialsModal";
import { Material, CustomMaterial } from "@/types/materials";
import { functionIconMap } from "@/utils/functionIcons";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import FunctionLegend from "@/components/calculator/FunctionLegend";

const CustomMaterialsPage: React.FC = () => {
  const calculatorState = useCalculatorState();
  const materialModals = useMaterialModals(calculatorState);
  const materialActions = useMaterialActions(calculatorState);

  const { allUserCustomMaterials, availableFunctions, userId, dataLoading, importMaterialsFromCsv, exportMaterialsToCsv } = calculatorState; // Adicionar exportMaterialsToCsv
  const { openEditMaterialModal, isCustomMaterialModalOpen, setIsCustomMaterialModalOpen, newMaterialInitialType, handleAddNewMaterial, isEditMaterialModalOpen, setIsEditMaterialModalOpen, editingMaterial, saveEditedMaterialHandler } = materialModals;
  const { softDeleteAndRemoveActiveItem } = materialActions;

  const [isDeletedMaterialsModalOpen, setIsDeletedMaterialsModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null); // Ref para o input de arquivo

  const activeCustomMaterials = useMemo(() => {
    return allUserCustomMaterials.filter(m => !m.is_deleted);
  }, [allUserCustomMaterials]);

  const handleEditMaterial = (material: Material) => {
    openEditMaterialModal(material);
  };

  const handleDeleteMaterial = async (material: Material) => {
    if (material.isDefault) {
      toast.info("Materiais padrão do sistema não podem ser excluídos, apenas desativados.");
    }
    await softDeleteAndRemoveActiveItem(material);
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type !== 'text/csv') {
        toast.error("Por favor, selecione um arquivo CSV.");
        return;
      }
      const reader = new FileReader();
      reader.onload = async (e) => {
        const csvContent = e.target?.result as string;
        await importMaterialsFromCsv(csvContent);
      };
      reader.readAsText(file);
    }
  };

  if (dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        Carregando seus materiais...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center bg-background text-foreground p-6">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <header className="mb-8 flex flex-col sm:flex-row items-center justify-center">
          <Settings className="h-20 w-20 text-primary mr-0 sm:mr-5 mb-4 sm:mb-0" />
          <div className="text-center">
            <h1 className="text-3xl font-bold text-primary">Meus Materiais Personalizados</h1>
            <p className="text-muted-foreground">Gerencie seus materiais, adicione novos e edite os existentes.</p>
          </div>
        </header>

        <Card className="bg-card rounded-lg shadow-md p-4 sm:p-6 border border-border mb-8">
          <CardHeader className="flex flex-col sm:flex-row items-center justify-between pb-3 gap-4">
            <CardTitle className="text-lg font-semibold text-primary text-center sm:text-left">Biblioteca de Materiais</CardTitle>
            <div className="flex gap-2 flex-wrap justify-center">
              <Button variant="outline" className="h-9 px-3 text-sm" onClick={() => setIsCustomMaterialModalOpen(true)}>
                <Plus className="h-4 w-4 mr-2" /> Adicionar Novo Material
              </Button>
              <Button variant="outline" className="h-9 px-3 text-sm" onClick={() => setIsDeletedMaterialsModalOpen(true)}>
                <Trash2 className="h-4 w-4 mr-2" /> Lixeira ({allUserCustomMaterials.filter(m => m.is_deleted).length})
              </Button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".csv"
                className="hidden"
              />
              <Button variant="outline" className="h-9 px-3 text-sm" onClick={() => fileInputRef.current?.click()}>
                <Upload className="h-4 w-4 mr-2" /> Importar CSV
              </Button>
              <Button variant="outline" className="h-9 px-3 text-sm" onClick={exportMaterialsToCsv}> {/* Novo botão de exportar */}
                <Download className="h-4 w-4 mr-2" /> Exportar CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            {activeCustomMaterials.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-muted-foreground/30 rounded-md text-muted-foreground text-sm">
                <p>Nenhum material personalizado ativo encontrado.</p>
                <p className="mt-1">Adicione um novo material para começar!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[150px]">Nome</TableHead>
                      <TableHead className="min-w-[100px]">Quant. Traço</TableHead>
                      <TableHead className="min-w-[100px]">Quant. Compra</TableHead>
                      <TableHead className="min-w-[100px]">Preço Total</TableHead>
                      <TableHead className="min-w-[100px]">Tipo</TableHead>
                      <TableHead className="text-center min-w-[100px]">Funções</TableHead>
                      <TableHead className="text-center min-w-[80px]">Links</TableHead>
                      <TableHead className="text-right min-w-[100px]">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeCustomMaterials.map((material) => (
                      <TableRow key={material.id}>
                        <TableCell className="font-medium">
                          {material.description ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span>{material.name}</span>
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs p-2 text-sm">
                                {material.description}
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            <span>{material.name}</span>
                          )}
                        </TableCell>
                        <TableCell>{material.traceQuantity.toFixed(2)} {material.traceUnit}</TableCell>
                        <TableCell>{material.baseQuantity.toFixed(2)} {material.baseUnit}</TableCell>
                        <TableCell>R$ {material.fullPrice.toFixed(2).replace(".", ",")}</TableCell>
                        <TableCell>{material.type === 'materiaisBasicos' ? 'Básicos' : material.type === 'agregados' ? 'Agregados' : 'Aditivos'}</TableCell>
                        <TableCell className="text-sm text-center">
                          <div className="flex flex-wrap gap-1 justify-center">
                            {(material.functionDescriptions || []).length > 0 ? (
                              (material.functionDescriptions || []).map((func, index) => {
                                const functionData = functionIconMap[func];
                                if (!functionData) return null;
                                const IconComponent = functionData.icon;
                                return (
                                  <span key={index} title={func}>
                                    <IconComponent size={16} className={cn(functionData.colorClass)} />
                                  </span>
                                );
                              })
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          {(material.purchaseLinks && material.purchaseLinks.length > 0) ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <ExternalLink className="h-4 w-4 text-blue-600" />
                                  <span className="sr-only">Ver Links de Compra</span>
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent className="w-64 p-2">
                                <div className="flex flex-col gap-1">
                                  <p className="text-sm font-semibold mb-1">Links de Compra:</p>
                                  {(material.purchaseLinks || []).map((link, index) => (
                                    <a
                                      key={index}
                                      href={link}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-blue-600 hover:underline text-xs truncate"
                                    >
                                      {link}
                                    </a>
                                  ))}
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleEditMaterial(material)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="destructive" size="icon" className="h-8 w-8" onClick={() => handleDeleteMaterial(material)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <FunctionLegend availableFunctions={availableFunctions} />

        <footer className="text-center text-muted-foreground text-sm mt-8">
          <p>© 2025 Archverso.3d - Soluções - 35 9 91362207</p>
          <p className="mt-1">Gerencie seus materiais para a calculadora de traços de concreto</p>
        </footer>
      </div>

      <AddMaterialModal
        modalState={{ ...materialModals, isCustomMaterialModalOpen, setIsCustomMaterialModalOpen }}
        calculatorState={calculatorState}
      />
      <EditMaterialModal
        isOpen={isEditMaterialModalOpen}
        onClose={() => setIsEditMaterialModalOpen(false)}
        materialToEdit={editingMaterial}
        onSave={saveEditedMaterialHandler}
        availableFunctions={availableFunctions}
      />
      <DeletedMaterialsModal
        isOpen={isDeletedMaterialsModalOpen}
        onClose={() => setIsDeletedMaterialsModalOpen(false)}
      />
    </div>
  );
};

export default CustomMaterialsPage;