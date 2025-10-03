"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useCalculatorState } from "@/contexts/CalculatorContext";
import { useMaterialActions } from "@/hooks/useMaterialActions";
import { useMaterialModals } from "@/hooks/useMaterialModals";
import MaterialLibrarySection from "@/components/calculator/MaterialLibrarySection";
import EditMaterialModal from "@/components/calculator/EditMaterialModal";
import AddMaterialModal from "@/components/calculator/AddMaterialModal";
import { CustomMaterial, Material } from "@/types/materials";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "react-hot-toast";
import { Calculator } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { calculateMaterialProportions, calculateTotalCost } from "@/utils/calculator";
import { Textarea } from "@/components/ui/textarea";

const CalculatorPage: React.FC = () => {
  const calculatorState = useCalculatorState();
  const materialActions = useMaterialActions(calculatorState);
  const modalState = useMaterialModals(calculatorState, materialActions);

  const {
    formSize,
    setFormSize,
    basicMaterials,
    setBasicMaterials,
    aggregates,
    setAggregates,
    additives,
    setAdditives,
    activeMaterialIds,
    setActiveMaterialIds,
  } = calculatorState;

  const [allUserCustomMaterials, setAllUserCustomMaterials] = useState<CustomMaterial[]>([]);
  const [projectName, setProjectName] = useState("");
  const [projectDate, setProjectDate] = useState("");
  const [observations, setObservations] = useState("");

  const fetchUserCustomMaterials = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data, error } = await supabase
        .from('custom_materials')
        .select('*')
        .eq('user_id', user.id);

      if (error) {
        console.error("Error fetching custom materials:", error);
        toast.error("Erro ao carregar materiais personalizados.");
      } else {
        setAllUserCustomMaterials(data as CustomMaterial[]);
      }
    } else {
      setAllUserCustomMaterials([]);
    }
  }, []);

  useEffect(() => {
    fetchUserCustomMaterials();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
        fetchUserCustomMaterials();
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchUserCustomMaterials]);

  // Effect to synchronize active materials with the full list of custom materials
  useEffect(() => {
    const updateActiveMaterials = (
      currentActive: Material[],
      allCustom: CustomMaterial[]
    ): Material[] => {
      return currentActive
        .map((activeMat) => {
          const updatedMat = allCustom.find((cm) => cm.id === activeMat.id);
          if (updatedMat && !updatedMat.is_deleted) {
            // Preserve user-entered traceQuantity if it exists, otherwise use updated value
            return {
              ...updatedMat,
              trace_quantity: activeMat.trace_quantity, // Keep the user-set quantity
              calculatedCost: activeMat.calculatedCost,
              proportion: activeMat.proportion,
            };
          }
          return null;
        })
        .filter(Boolean) as Material[];
    };

    setBasicMaterials((prev) => updateActiveMaterials(prev, allUserCustomMaterials));
    setAggregates((prev) => updateActiveMaterials(prev, allUserCustomMaterials));
    setAdditives((prev) => updateActiveMaterials(prev, allUserCustomMaterials));
  }, [allUserCustomMaterials, setBasicMaterials, setAggregates, setAdditives]);

  const handleDeselectAll = () => {
    setBasicMaterials([]);
    setAggregates([]);
    setAdditives([]);
    setActiveMaterialIds(new Set());
  };

  const handleAddCustomMaterial = (type: Material['type']) => {
    modalState.openAddMaterialModal(type);
  };

  const allActiveMaterials = [...basicMaterials, ...aggregates, ...additives];
  const { materialsWithProportions, totalCost } = calculateMaterialProportions(allActiveMaterials, formSize);

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold text-center mb-8 text-primary flex items-center justify-center gap-3">
        <Calculator className="h-8 w-8" /> Calculadora de Traços
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Project Details Card */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Detalhes do Projeto</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div>
              <Label htmlFor="projectName">Nome do Projeto</Label>
              <Input
                id="projectName"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Ex: Laje da Cozinha"
              />
            </div>
            <div>
              <Label htmlFor="projectDate">Data do Projeto</Label>
              <Input
                id="projectDate"
                type="date"
                value={projectDate}
                onChange={(e) => setProjectDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="formSize">Tamanho da Forma (m³)</Label>
              <Input
                id="formSize"
                type="number"
                value={formSize}
                onChange={(e) => setFormSize(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
                min="0"
                step="0.01"
              />
            </div>
            <div>
              <Label htmlFor="observations">Observações</Label>
              <Textarea
                id="observations"
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                placeholder="Adicione quaisquer observações aqui..."
              />
            </div>
            <Button className="w-full">Salvar Traço</Button>
          </CardContent>
        </Card>

        {/* Material Library Section */}
        <div className="lg:col-span-2">
          <MaterialLibrarySection
            allUserCustomMaterials={allUserCustomMaterials}
            activeMaterialIds={activeMaterialIds}
            onAddCustomMaterial={handleAddCustomMaterial}
            onDeselectAll={handleDeselectAll}
          />
        </div>
      </div>

      {/* Active Materials and Results */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg">Materiais Ativos e Resultados</CardTitle>
        </CardHeader>
        <CardContent>
          {allActiveMaterials.length === 0 ? (
            <p className="text-center text-muted-foreground">Selecione materiais no mural para começar a calcular.</p>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Material</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead className="text-right">Quantidade de Traço</TableHead>
                    <TableHead className="text-right">Proporção</TableHead>
                    <TableHead className="text-right">Custo Calculado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {materialsWithProportions.map((material) => (
                    <TableRow key={material.id}>
                      <TableCell className="font-medium">{material.name}</TableCell>
                      <TableCell>{material.type}</TableCell>
                      <TableCell className="text-right">
                        <Input
                          type="number"
                          value={material.trace_quantity}
                          onChange={(e) => materialActions.updateMaterialTraceQuantity(material.id, parseFloat(e.target.value) || 0)}
                          className="w-24 text-right inline-block"
                          min="0"
                          step="0.01"
                        />{" "}
                        {material.trace_unit}
                      </TableCell>
                      <TableCell className="text-right">{material.proportion}</TableCell>
                      <TableCell className="text-right">R$ {material.calculatedCost.toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Separator className="my-4" />
              <div className="flex justify-end items-center text-lg font-semibold">
                <span>Custo Total Estimado:</span>
                <span className="ml-4 text-primary">R$ {totalCost.toFixed(2)}</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <AddMaterialModal
        isOpen={modalState.addMaterialModalOpen}
        onClose={modalState.closeAddMaterialModal}
        materialType={modalState.materialTypeToAdd}
      />
      <EditMaterialModal
        isOpen={modalState.editMaterialModalOpen}
        onClose={modalState.closeEditMaterialModal}
        material={modalState.materialToEdit}
      />
    </div>
  );
};

export default CalculatorPage;