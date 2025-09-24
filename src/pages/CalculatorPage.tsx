import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppButton from "@/components/AppButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Redo, FileText, Plus, X, Save } from "lucide-react";
import { cn } from "@/lib/utils";

// Define interfaces for all materials
interface Material {
  id: string;
  name: string;
  value: number;
  unit: string;
  type: 'materiaisBasicos' | 'agregados' | 'aditivos';
  isDefault: boolean; // Indicates if it's a pre-defined material
  proportion: string; // Calculated proportion for display
}

// Interface for a saved trace
interface SavedTrace {
  id: string;
  projectName: string;
  projectDate: string;
  formSize: number;
  basicMaterials: Material[];
  calVirgemProp: number;
  aggregates: Material[];
  additives: Material[];
}

// Initial default materials (constants for easy reset)
const initialBasicMaterials: Material[] = [
  { id: 'cimento', name: 'Cimento', value: 5, unit: 'kg', type: 'materiaisBasicos', isDefault: true, proportion: '0.00%' },
  { id: 'areia', name: 'Areia', value: 12.5, unit: 'kg', type: 'materiaisBasicos', isDefault: true, proportion: '0.00%' },
  { id: 'gesso', name: 'Gesso', value: 7.5, unit: 'kg', type: 'materiaisBasicos', isDefault: true, proportion: '0.00%' },
  { id: 'filito', name: 'Filito', value: 5, unit: 'kg', type: 'materiaisBasicos', isDefault: true, proportion: '0.00%' },
];

const initialAggregates: Material[] = [
  { id: 'terra', name: 'Terra', value: 2.1, unit: 'L', type: 'agregados', isDefault: true, proportion: '0.00%' },
  { id: 'eps', name: 'EPS', value: 1.05, unit: 'L', type: 'agregados', isDefault: true, proportion: '0.00%' },
  { id: 'microfibra', name: 'Microfibra de Vidro', value: 5, unit: 'g', type: 'agregados', isDefault: true, proportion: '0.00 g/kg' },
  { id: 'espuma', name: 'Espuma', value: 3.15, unit: 'L', type: 'agregados', isDefault: true, proportion: '0.00%' },
];

const initialAdditives: Material[] = [
  { id: 'aluminio', name: 'Alumínio em pó', value: 10, unit: 'g', type: 'aditivos', isDefault: true, proportion: '0.00 g/kg' },
  { id: 'soda', name: 'Soda Cáustica', value: 25, unit: 'ml', type: 'aditivos', isDefault: true, proportion: '0.00 ml/kg' },
  { id: 'sulfato', name: 'Sulfato de Sódio', value: 15, unit: 'ml', type: 'aditivos', isDefault: true, proportion: '0.00 ml/kg' },
  { id: 'agua', name: 'Água', value: 19, unit: 'L', type: 'aditivos', isDefault: true, proportion: '0.00 L/kg' },
];

const CalculatorPage: React.FC = () => {
  const navigate = useNavigate();

  // Project Info State
  const [projectName, setProjectName] = useState<string>("");
  const [projectDate, setProjectDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [formSize, setFormSize] = useState<number>(21);

  // Material States (now unified)
  const [basicMaterials, setBasicMaterials] = useState<Material[]>(initialBasicMaterials);
  const [calVirgemProp, setCalVirgemProp] = useState<number>(1.64); // Proportion in %
  const [calVirgemKg, setCalVirgemKg] = useState<number>(0); // Calculated kg for Cal Virgem
  const [calVirgemProportionDisplay, setCalVirgemProportionDisplay] = useState<string>('0.00%');

  const [aggregates, setAggregates] = useState<Material[]>(initialAggregates);
  const [additives, setAdditives] = useState<Material[]>(initialAdditives);

  // Deleted Materials State
  const [deletedBasicMaterials, setDeletedBasicMaterials] = useState<Material[]>([]);
  const [deletedAggregates, setDeletedAggregates] = useState<Material[]>([]);
  const [deletedAdditives, setDeletedAdditives] = useState<Material[]>([]);

  // Saved Traces State
  const [savedTraces, setSavedTraces] = useState<SavedTrace[]>([]);

  // Calculated Totals
  const [massaBaseTotal, setMassaBaseTotal] = useState<number>(0);
  const [resumoPropAreia, setResumoPropAreia] = useState<string>("0.00");
  const [resumoPropGesso, setResumoPropGesso] = useState<string>("0.00");
  const [resumoPropFilito, setResumoPropFilito] = useState<string>("0.00");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalTitle, setModalTitle] = useState<string>("");
  const [newItemName, setNewItemName] = useState<string>("");
  const [newItemValue, setNewItemValue] = useState<number>(1);
  const [newItemUnit, setNewItemUnit] = useState<string>("kg");
  const [currentMaterialType, setCurrentMaterialType] = useState<'materiaisBasicos' | 'agregados' | 'aditivos' | ''>('');

  // Helper to generate unique IDs
  const generateId = (name: string) => name.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '');

  // Load saved traces from localStorage on component mount
  useEffect(() => {
    try {
      const storedTraces = localStorage.getItem('savedTraces');
      if (storedTraces) {
        setSavedTraces(JSON.parse(storedTraces));
      }
    } catch (error) {
      console.error("Failed to load saved traces from localStorage", error);
    }
  }, []);

  // Update material value handler
  const handleMaterialValueChange = useCallback((type: 'materiaisBasicos' | 'agregados' | 'aditivos', id: string, newValue: number) => {
    if (type === 'materiaisBasicos') {
      setBasicMaterials(prev => prev.map(item => item.id === id ? { ...item, value: newValue } : item));
    } else if (type === 'agregados') {
      setAggregates(prev => prev.map(item => item.id === id ? { ...item, value: newValue } : item));
    } else if (type === 'aditivos') {
      setAdditives(prev => prev.map(item => item.id === id ? { ...item, value: newValue } : item));
    }
  }, []);

  // Calculate Cal Virgem
  const calculateCalVirgem = useCallback(() => {
    const cimentoVal = basicMaterials.find(item => item.id === 'cimento')?.value || 0;
    const areiaVal = basicMaterials.find(item => item.id === 'areia')?.value || 0;
    const gessoVal = basicMaterials.find(item => item.id === 'gesso')?.value || 0;
    const filitoVal = basicMaterials.find(item => item.id === 'filito')?.value || 0;

    let otherBasicMaterialsSum = 0;
    basicMaterials.filter(item => !item.isDefault && item.id !== 'cimento' && item.id !== 'areia' && item.id !== 'gesso' && item.id !== 'filito').forEach(item => {
      otherBasicMaterialsSum += item.value;
    });

    const massaBaseSemCal = cimentoVal + areiaVal + gessoVal + filitoVal + otherBasicMaterialsSum;

    let cal = 0;
    if (calVirgemProp < 100) {
      cal = ((calVirgemProp / 100) * massaBaseSemCal) / (1 - calVirgemProp / 100);
    } else {
      cal = massaBaseSemCal; // Avoid division by zero or negative results if prop is 100% or more
    }
    setCalVirgemKg(cal);
  }, [basicMaterials, calVirgemProp]);

  // Main Calculation Function
  const calculateTrace = useCallback(() => {
    const formSizeVal = formSize;

    const cimentoVal = basicMaterials.find(item => item.id === 'cimento')?.value || 0;

    let currentMassaBase = 0;
    basicMaterials.forEach(item => {
      currentMassaBase += item.value;
    });
    currentMassaBase += calVirgemKg; // Add calculated Cal Virgem

    setMassaBaseTotal(currentMassaBase);

    // Update proportions for Basic Materials
    setBasicMaterials(prev => prev.map(item => {
      const propPercent = currentMassaBase !== 0 ? (item.value / currentMassaBase * 100).toFixed(2) + '%' : '0.00%';
      return { ...item, proportion: propPercent };
    }));
    setCalVirgemProportionDisplay(currentMassaBase !== 0 ? (calVirgemKg / currentMassaBase * 100).toFixed(2) + '%' : '0.00%');


    // Update proportions for Aggregates
    setAggregates(prev => prev.map(item => {
      let propText = '';
      if (item.unit === 'L') {
        propText = formSizeVal !== 0 ? (item.value / formSizeVal * 100).toFixed(2) + '%' : '0.00%';
      } else if (item.unit === 'g') {
        propText = cimentoVal !== 0 ? (item.value / cimentoVal).toFixed(2) + ' g/kg' : '0.00 g/kg';
      } else if (item.unit === 'ml') {
        propText = cimentoVal !== 0 ? (item.value / cimentoVal).toFixed(2) + ' ml/kg' : '0.00 ml/kg';
      } else {
        propText = currentMassaBase !== 0 ? (item.value / currentMassaBase * 100).toFixed(2) + '%' : '0.00%';
      }
      return { ...item, proportion: propText };
    }));

    // Update proportions for Additives
    setAdditives(prev => prev.map(item => {
      let propText = '';
      if (item.unit === 'g') {
        propText = cimentoVal !== 0 ? (item.value / cimentoVal).toFixed(2) + ' g/kg' : '0.00 g/kg';
      } else if (item.unit === 'ml') {
        propText = cimentoVal !== 0 ? (item.value / cimentoVal).toFixed(2) + ' ml/kg' : '0.00 ml/kg';
      } else if (item.unit === 'L') {
        propText = currentMassaBase !== 0 ? (item.value / currentMassaBase).toFixed(2) + ' L/kg' : '0.00 L/kg';
      } else {
        propText = currentMassaBase !== 0 ? (item.value / currentMassaBase * 100).toFixed(2) + '%' : '0.00%';
      }
      return { ...item, proportion: propText };
    }));

    // Summary proportions (Cimento : Areia : Gesso : Filito)
    const cimentoForRatio = basicMaterials.find(item => item.id === 'cimento')?.value || 0;
    const areiaForRatio = basicMaterials.find(item => item.id === 'areia')?.value || 0;
    const gessoForRatio = basicMaterials.find(item => item.id === 'gesso')?.value || 0;
    const filitoForRatio = basicMaterials.find(item => item.id === 'filito')?.value || 0;

    setResumoPropAreia(cimentoForRatio !== 0 ? (areiaForRatio / cimentoForRatio).toFixed(2) : '0.00');
    setResumoPropGesso(cimentoForRatio !== 0 ? (gessoForRatio / cimentoForRatio).toFixed(2) : '0.00');
    setResumoPropFilito(cimentoForRatio !== 0 ? (filitoForRatio / cimentoForRatio).toFixed(2) : '0.00');

  }, [formSize, basicMaterials, aggregates, additives, calVirgemKg]);


  useEffect(() => {
    calculateCalVirgem();
  }, [calculateCalVirgem]);

  useEffect(() => {
    calculateTrace();
  }, [calculateTrace]);


  // Reset Function
  const resetForm = () => {
    setProjectName("");
    setProjectDate(new Date().toISOString().split("T")[0]);
    setFormSize(21);

    setBasicMaterials([...initialBasicMaterials]); // Restore initial defaults
    setCalVirgemProp(1.64);

    setAggregates([...initialAggregates]); // Restore initial defaults
    setAdditives([...initialAdditives]); // Restore initial defaults

    setDeletedBasicMaterials([]); // Clear deleted materials
    setDeletedAggregates([]);
    setDeletedAdditives([]);
  };

  // Modal Handlers
  const openModal = (type: 'materiaisBasicos' | 'agregados' | 'aditivos') => {
    setCurrentMaterialType(type);
    let title = '';
    let defaultUnit = 'kg';

    if (type === 'materiaisBasicos') {
      title = 'Adicionar Novo Material Base';
      defaultUnit = 'kg';
    } else if (type === 'agregados') {
      title = 'Adicionar Novo Agregado';
      defaultUnit = 'L';
    } else if (type === 'aditivos') {
      title = 'Adicionar Novo Aditivo';
      defaultUnit = 'g';
    }
    setModalTitle(title);
    setNewItemName('');
    setNewItemValue(1);
    setNewItemUnit(defaultUnit);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const addNewItem = () => {
    if (!newItemName.trim()) {
      alert('Por favor, insira um nome para o material.');
      return;
    }

    const id = generateId(newItemName);

    // Check for duplicate ID across all lists
    const allMaterials = [...basicMaterials, ...aggregates, ...additives];
    if (allMaterials.some(item => item.id === id)) {
      alert('Já existe um material com este nome. Por favor, escolha outro nome.');
      return;
    }

    const newItem: Material = {
      id,
      name: newItemName.trim(),
      value: newItemValue,
      unit: newItemUnit,
      type: currentMaterialType as 'materiaisBasicos' | 'agregados' | 'aditivos',
      isDefault: false, // New items are not default
      proportion: '0.00%', // Initial proportion
    };

    if (currentMaterialType === 'materiaisBasicos') {
      setBasicMaterials(prev => [...prev, newItem]);
    } else if (currentMaterialType === 'agregados') {
      setAggregates(prev => [...prev, newItem]);
    } else if (currentMaterialType === 'aditivos') {
      setAdditives(prev => [...prev, newItem]);
    }

    closeModal();
  };

  const removeItem = (idToRemove: string, type: 'materiaisBasicos' | 'agregados' | 'aditivos') => {
    if (type === 'materiaisBasicos') {
      setBasicMaterials(prev => {
        const itemToRemove = prev.find(item => item.id === idToRemove);
        if (itemToRemove) {
          setDeletedBasicMaterials(deletedPrev => [...deletedPrev, itemToRemove]);
        }
        return prev.filter(item => item.id !== idToRemove);
      });
    } else if (type === 'agregados') {
      setAggregates(prev => {
        const itemToRemove = prev.find(item => item.id === idToRemove);
        if (itemToRemove) {
          setDeletedAggregates(deletedPrev => [...deletedPrev, itemToRemove]);
        }
        return prev.filter(item => item.id !== idToRemove);
      });
    } else if (type === 'aditivos') {
      setAdditives(prev => {
        const itemToRemove = prev.find(item => item.id === idToRemove);
        if (itemToRemove) {
          setDeletedAdditives(deletedPrev => [...deletedPrev, itemToRemove]);
        }
        return prev.filter(item => item.id !== idToRemove);
      });
    }
  };

  const restoreItem = (idToRestore: string, type: 'materiaisBasicos' | 'agregados' | 'aditivos') => {
    if (type === 'materiaisBasicos') {
      setDeletedBasicMaterials(prev => {
        const itemToRestore = prev.find(item => item.id === idToRestore);
        if (itemToRestore) {
          setBasicMaterials(activePrev => [...activePrev, { ...itemToRestore, proportion: '0.00%' }]); // Reset proportion on restore
        }
        return prev.filter(item => item.id !== idToRestore);
      });
    } else if (type === 'agregados') {
      setDeletedAggregates(prev => {
        const itemToRestore = prev.find(item => item.id === idToRestore);
        if (itemToRestore) {
          setAggregates(activePrev => [...activePrev, { ...itemToRestore, proportion: '0.00%' }]);
        }
        return prev.filter(item => item.id !== idToRestore);
      });
    } else if (type === 'aditivos') {
      setDeletedAdditives(prev => {
        const itemToRestore = prev.find(item => item.id === idToRestore);
        if (itemToRestore) {
          setAdditives(activePrev => [...activePrev, { ...itemToRestore, proportion: '0.00%' }]);
        }
        return prev.filter(item => item.id !== idToRestore);
      });
    }
  };

  const permanentlyDeleteItem = (idToRemove: string, type: 'materiaisBasicos' | 'agregados' | 'aditivos') => {
    if (type === 'materiaisBasicos') {
      setDeletedBasicMaterials(prev => prev.filter(item => item.id !== idToRemove));
    } else if (type === 'agregados') {
      setDeletedAggregates(prev => prev.filter(item => item.id !== idToRemove));
    } else if (type === 'aditivos') {
      setDeletedAdditives(prev => prev.filter(item => item.id !== idToRemove));
    }
  };

  const saveTrace = () => {
    if (!projectName.trim()) {
      alert("Por favor, insira um nome para o projeto antes de salvar.");
      return;
    }

    const newTrace: SavedTrace = {
      id: `trace-${Date.now()}`,
      projectName,
      projectDate,
      formSize,
      basicMaterials,
      calVirgemProp,
      aggregates,
      additives,
    };

    const updatedTraces = [...savedTraces, newTrace];
    setSavedTraces(updatedTraces);
    localStorage.setItem('savedTraces', JSON.stringify(updatedTraces));
    alert(`Traço "${projectName}" salvo com sucesso!`);
    resetForm(); // Reset the form after saving
  };

  const loadTrace = useCallback((trace: SavedTrace) => {
    setProjectName(trace.projectName);
    setProjectDate(trace.projectDate);
    setFormSize(trace.formSize);
    setBasicMaterials(trace.basicMaterials);
    setCalVirgemProp(trace.calVirgemProp);
    setAggregates(trace.aggregates);
    setAdditives(trace.additives);
    // The useEffects for calculateCalVirgem and calculateTrace will run automatically
    // after state updates, ensuring proportions are recalculated.
  }, []);

  const deleteSavedTrace = useCallback((idToDelete: string) => {
    const updatedTraces = savedTraces.filter(trace => trace.id !== idToDelete);
    setSavedTraces(updatedTraces);
    localStorage.setItem('savedTraces', JSON.stringify(updatedTraces));
    alert("Traço salvo excluído com sucesso!");
  }, [savedTraces]);

  // PDF Generation
  const generatePDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Por favor, permita pop-ups para gerar o PDF.');
      return;
    }

    const getMaterialsHTML = (materials: Material[], includeCalVirgem: boolean = false) => {
      let html = materials.map(item => `
        <tr>
          <td>${item.name}</td>
          <td>${item.value.toFixed(2)}</td>
          <td>${item.unit}</td>
          <td>${item.proportion}</td>
        </tr>
      `).join('');

      if (includeCalVirgem) {
        html += `
          <tr>
            <td>Cal Virgem</td>
            <td>${calVirgemKg.toFixed(2)}</td>
            <td>kg</td>
            <td>${calVirgemProportionDisplay}</td>
          </tr>
        `;
      }
      return html;
    };

    const printContent = `
      <!DOCTYPE html>
      <html lang="pt-br">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Traço de Concreto - ${projectName || 'Projeto sem nome'}</title>
          <style>
              @page {
                  size: A4;
                  margin: 2cm;
              }
              body {
                  font-family: Arial, sans-serif;
                  line-height: 1.5;
                  color: #333;
                  max-width: 21cm;
                  margin: 0 auto;
              }
              .header {
                  text-align: center;
                  margin-bottom: 20px;
                  padding-bottom: 10px;
                  border-bottom: 2px solid hsl(var(--primary));
                  display: flex;
                  align-items: center;
                  justify-content: center;
              }
              .logo-container {
                  width: 80px;
                  height: 80px;
                  margin-right: 20px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
              }
              .logo-image {
                  max-width: 100%;
                  max-height: 100%;
                  object-fit: contain;
              }
              .header-text {
                  text-align: left;
              }
              .header-text h1 {
                  color: hsl(var(--primary));
                  margin-bottom: 5px;
              }
              .info {
                  display: flex;
                  justify-content: space-between;
                  margin-bottom: 20px;
              }
              .info-item {
                  flex: 1;
              }
              .section {
                  margin-bottom: 20px;
              }
              .section h2 {
                  color: hsl(var(--primary));
                  border-bottom: 1px solid #ddd;
                  padding-bottom: 5px;
                  margin-bottom: 10px;
              }
              table {
                  width: 100%;
                  border-collapse: collapse;
                  margin-bottom: 15px;
              }
              th, td {
                  border: 1px solid #ddd;
                  padding: 8px;
                  text-align: left;
              }
              th {
                  background-color: hsl(var(--primary) / 0.05); /* Light primary background */
                  font-weight: bold;
              }
              tr:nth-child(even) {
                  background-color: #f9f9f9;
              }
              .summary {
                  background-color: hsl(var(--primary) / 0.05);
                  padding: 15px;
                  border-radius: 5px;
                  margin-top: 20px;
                  text-align: center;
              }
              .summary h3 {
                  color: hsl(var(--primary));
                  margin-top: 0;
              }
              .summary p {
                  font-size: 18px;
                  font-weight: bold;
              }
              .footer {
                  text-align: center;
                  margin-top: 30px;
                  font-size: 12px;
                  color: #666;
                  border-top: 1px solid #ddd;
                  padding-top: 10px;
              }
          </style>
      </head>
      <body>
          <div class="header">
              <div class="logo-container">
                  <img src="https://i.postimg.cc/Wb34rfD0/concretize.png" alt="Concretize Logo" class="logo-image">
              </div>
              <div class="header-text">
                  <h1>Traço de Concreto Celular</h1>
                  <p>Concretize - Soluções Construtivas</p>
              </div>
          </div>

          <div class="info">
              <div class="info-item">
                  <strong>Projeto:</strong> ${projectName || 'N/A'}
              </div>
              <div class="info-item">
                  <strong>Data:</strong> ${projectDate}
              </div>
              <div class="info-item">
                  <strong>Tamanho da Forma:</strong> ${formSize.toFixed(1)} L
              </div>
          </div>

          <div class="section">
              <h2>Materiais Base</h2>
              <table>
                  <thead>
                      <tr>
                          <th>Material</th>
                          <th>Quantidade</th>
                          <th>Unidade</th>
                          <th>Proporção</th>
                      </tr>
                  </thead>
                  <tbody>
                      ${getMaterialsHTML(basicMaterials, true)}
                      <tr>
                          <td><strong>Massa Base Total</strong></td>
                          <td><strong>${massaBaseTotal.toFixed(2)}</strong></td>
                          <td><strong>kg</strong></td>
                          <td><strong>100%</strong></td>
                      </tr>
                  </tbody>
              </table>
          </div>

          <div class="section">
              <h2>Agregados</h2>
              <table>
                  <thead>
                      <tr>
                          <th>Material</th>
                          <th>Quantidade</th>
                          <th>Unidade</th>
                          <th>Proporção</th>
                      </tr>
                  </thead>
                  <tbody>
                      ${getMaterialsHTML(aggregates)}
                  </tbody>
              </table>
          </div>

          <div class="section">
              <h2>Aditivos e Líquidos</h2>
              <table>
                  <thead>
                      <tr>
                          <th>Material</th>
                          <th>Quantidade</th>
                          <th>Unidade</th>
                          <th>Proporção</th>
                      </tr>
                  </thead>
                  <tbody>
                      ${getMaterialsHTML(additives)}
                  </tbody>
              </table>
          </div>

          <div class="summary">
              <h3>Proporções do Traço</h3>
              <p>1 : ${resumoPropAreia} : ${resumoPropGesso} : ${resumoPropFilito}</p>
              <p style="font-size: 12px; color: #666;">(Cimento : Areia : Gesso : Filito)</p>
          </div>

          <div class="footer">
              <p>© 2025 Archverso.3d - Soluções - 35 9 91362207</p>
              <p class="mt-1">Desenvolvido para cálculo de traços de concreto celular</p>
          </div>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-background text-foreground p-6">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <header className="mb-8 flex flex-col sm:flex-row items-center justify-center">
          <div className="w-20 h-20 mr-0 sm:mr-5 mb-4 sm:mb-0 flex items-center justify-center">
            <img src="https://i.postimg.cc/Wb34rfD0/concretize.png" alt="Concretize Logo" className="max-w-full max-h-full object-contain" />
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-bold text-primary">Calculadora de Traço de Concreto</h1>
            <p className="text-muted-foreground">Concretize - Soluções Construtivas</p>
          </div>
        </header>

        <div className="bg-card rounded-lg shadow-md p-6 mb-8 border border-border">
          <div className="flex flex-col sm:flex-row justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-primary mb-4 sm:mb-0">Informações do Projeto</h2>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={resetForm} className="flex items-center text-sm">
                <Redo className="mr-1 h-4 w-4" /> Resetar
              </Button>
              <AppButton onClick={saveTrace} className="flex items-center text-sm">
                <Save className="mr-1 h-4 w-4" /> Salvar Traço
              </AppButton>
              <AppButton onClick={generatePDF} className="flex items-center text-sm">
                <FileText className="mr-1 h-4 w-4" /> Gerar PDF
              </AppButton>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <Label htmlFor="nomeDoProjeto" className="block text-sm font-medium text-foreground mb-1">Nome do Projeto</Label>
              <Input
                type="text"
                id="nomeDoProjeto"
                className="w-full"
                placeholder="Ex: Concreto para Parede"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="dataProjeto" className="block text-sm font-medium text-foreground mb-1">Data</Label>
              <Input
                type="date"
                id="dataProjeto"
                className="w-full"
                value={projectDate}
                onChange={(e) => setProjectDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="tamanhoForma" className="block text-sm font-medium text-foreground mb-1">Tamanho da Forma (L)</Label>
              <Input
                type="number"
                id="tamanhoForma"
                className="w-full"
                value={formSize}
                min="0"
                step="0.1"
                onChange={(e) => setFormSize(parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Coluna da esquerda - Inputs */}
            <div>
              <div className="mb-6">
                <div className="font-semibold text-primary mb-3 pb-1 border-b border-border flex justify-between items-center">
                  <span>Materiais Básicos</span>
                  <Button variant="outline" className="px-3 py-1 text-sm" onClick={() => openModal('materiaisBasicos')}>
                    <Plus className="h-3 w-3 mr-1" /> Adicionar
                  </Button>
                </div>

                <div className="flex items-center py-1 font-medium text-foreground border-b border-border mb-2 text-sm">
                  <div className="w-[180px] pl-2">Material</div>
                  <div className="w-[100px] text-center">Valor</div>
                  <div className="ml-2 w-10">Unid.</div>
                  <div className="ml-2 w-[60px] text-center">Proporção</div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center py-1">
                    <Label className="w-[180px] text-sm text-muted-foreground pl-2">Massa Base Total:</Label>
                    <Input type="number" value={massaBaseTotal.toFixed(2)} readOnly className="w-[100px] p-1 border border-input rounded-md text-right bg-muted cursor-not-allowed text-foreground" />
                    <span className="ml-2 text-sm text-muted-foreground w-10">kg</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">100%</span>
                  </div>

                  {basicMaterials.map(item => (
                    <div key={item.id} className="flex items-center py-1">
                      <Label htmlFor={item.id} className="w-[180px] text-sm text-muted-foreground pl-2">{item.name}:</Label>
                      <Input
                        type="number"
                        id={item.id}
                        value={item.value}
                        min="0"
                        step="0.1"
                        onChange={(e) => handleMaterialValueChange(item.type, item.id, parseFloat(e.target.value) || 0)}
                        className="w-[100px] p-1 border border-input rounded-md text-right"
                      />
                      <span className="ml-2 text-sm text-muted-foreground w-10">{item.unit}</span>
                      <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{item.proportion}</span>
                      <X className="ml-2 h-4 w-4 text-destructive cursor-pointer hover:text-destructive/80" onClick={() => removeItem(item.id, item.type)} />
                    </div>
                  ))}
                  {/* Cal Virgem input is special as its value is calculated */}
                  <div className="flex items-center py-1">
                    <Label htmlFor="propCalVirgem" className="w-[180px] text-sm text-muted-foreground pl-2">Cal Virgem:</Label>
                    <Input type="number" id="propCalVirgem" value={calVirgemProp} min="0" step="0.01" onChange={(e) => setCalVirgemProp(parseFloat(e.target.value) || 0)} className="w-[100px] p-1 border border-input rounded-md text-right" />
                    <span className="ml-2 text-sm text-muted-foreground w-10">%</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{calVirgemKg.toFixed(2)} kg</span>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <div className="font-semibold text-primary mb-3 pb-1 border-b border-border flex justify-between items-center">
                  <span>Agregados</span>
                  <Button variant="outline" className="px-3 py-1 text-sm" onClick={() => openModal('agregados')}>
                    <Plus className="h-3 w-3 mr-1" /> Adicionar
                  </Button>
                </div>

                <div className="flex items-center py-1 font-medium text-foreground border-b border-border mb-2 text-sm">
                  <div className="w-[180px] pl-2">Material</div>
                  <div className="w-[100px] text-center">Valor</div>
                  <div className="ml-2 w-10">Unid.</div>
                  <div className="ml-2 w-[60px] text-center">% Forma</div>
                </div>

                <div className="space-y-1">
                  {aggregates.map(item => (
                    <div key={item.id} className="flex items-center py-1">
                      <Label htmlFor={item.id} className="w-[180px] text-sm text-muted-foreground pl-2">{item.name}:</Label>
                      <Input
                        type="number"
                        id={item.id}
                        value={item.value}
                        min="0"
                        step="0.1"
                        onChange={(e) => handleMaterialValueChange(item.type, item.id, parseFloat(e.target.value) || 0)}
                        className="w-[100px] p-1 border border-input rounded-md text-right"
                      />
                      <span className="ml-2 text-sm text-muted-foreground w-10">{item.unit}</span>
                      <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{item.proportion}</span>
                      <X className="ml-2 h-4 w-4 text-destructive cursor-pointer hover:text-destructive/80" onClick={() => removeItem(item.id, item.type)} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <div className="font-semibold text-primary mb-3 pb-1 border-b border-border flex justify-between items-center">
                  <span>Aditivos e Líquidos</span>
                  <Button variant="outline" className="px-3 py-1 text-sm" onClick={() => openModal('aditivos')}>
                    <Plus className="h-3 w-3 mr-1" /> Adicionar
                  </Button>
                </div>

                <div className="flex items-center py-1 font-medium text-foreground border-b border-border mb-2 text-sm">
                  <div className="w-[180px] pl-2">Material</div>
                  <div className="w-[100px] text-center">Valor</div>
                  <div className="ml-2 w-10">Unid.</div>
                  <div className="ml-2 w-[60px] text-center">Proporção</div>
                </div>

                <div className="space-y-1">
                  {additives.map(item => (
                    <div key={item.id} className="flex items-center py-1">
                      <Label htmlFor={item.id} className="w-[180px] text-sm text-muted-foreground pl-2">{item.name}:</Label>
                      <Input
                        type="number"
                        id={item.id}
                        value={item.value}
                        min="0"
                        step="0.1"
                        onChange={(e) => handleMaterialValueChange(item.type, item.id, parseFloat(e.target.value) || 0)}
                        className="w-[100px] p-1 border border-input rounded-md text-right"
                      />
                      <span className="ml-2 text-sm text-muted-foreground w-10">{item.unit}</span>
                      <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{item.proportion}</span>
                      <X className="ml-2 h-4 w-4 text-destructive cursor-pointer hover:text-destructive/80" onClick={() => removeItem(item.id, item.type)} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Section for Deleted Materials */}
              {(deletedBasicMaterials.length > 0 || deletedAggregates.length > 0 || deletedAdditives.length > 0) && (
                <div className="mb-6">
                  <div className="font-semibold text-primary mb-3 pb-1 border-b border-border flex justify-between items-center">
                    <span>Materiais Excluídos</span>
                  </div>
                  <div className="space-y-1">
                    {deletedBasicMaterials.map(item => (
                      <div key={item.id} className="flex items-center py-1 justify-between bg-gray-50 rounded-md pr-2">
                        <Label className="w-[180px] text-sm text-muted-foreground pl-2 line-through">{item.name}</Label>
                        <div className="flex space-x-2">
                          <Button variant="outline" className="px-3 py-1 text-xs" onClick={() => restoreItem(item.id, item.type)}>
                            <Redo className="h-3 w-3 mr-1" /> Restaurar
                          </Button>
                          <Button variant="destructive" className="px-3 py-1 text-xs" onClick={() => permanentlyDeleteItem(item.id, item.type)}>
                            <X className="h-3 w-3 mr-1" /> Excluir
                          </Button>
                        </div>
                      </div>
                    ))}
                    {deletedAggregates.map(item => (
                      <div key={item.id} className="flex items-center py-1 justify-between bg-gray-50 rounded-md pr-2">
                        <Label className="w-[180px] text-sm text-muted-foreground pl-2 line-through">{item.name}</Label>
                        <div className="flex space-x-2">
                          <Button variant="outline" className="px-3 py-1 text-xs" onClick={() => restoreItem(item.id, item.type)}>
                            <Redo className="h-3 w-3 mr-1" /> Restaurar
                          </Button>
                          <Button variant="destructive" className="px-3 py-1 text-xs" onClick={() => permanentlyDeleteItem(item.id, item.type)}>
                            <X className="h-3 w-3 mr-1" /> Excluir
                          </Button>
                        </div>
                      </div>
                    ))}
                    {deletedAdditives.map(item => (
                      <div key={item.id} className="flex items-center py-1 justify-between bg-gray-50 rounded-md pr-2">
                        <Label className="w-[180px] text-sm text-muted-foreground pl-2 line-through">{item.name}</Label>
                        <div className="flex space-x-2">
                          <Button variant="outline" className="px-3 py-1 text-xs" onClick={() => restoreItem(item.id, item.type)}>
                            <Redo className="h-3 w-3 mr-1" /> Restaurar
                          </Button>
                          <Button variant="destructive" className="px-3 py-1 text-xs" onClick={() => permanentlyDeleteItem(item.id, item.type)}>
                            <X className="h-3 w-3 mr-1" /> Excluir
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Coluna da direita - Resultados */}
            <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
              <h3 className="font-semibold text-primary mb-3 pb-1 border-b border-border">Resultados do Cálculo</h3>

              <div className="mb-4">
                <h4 className="font-medium text-primary mb-2">Materiais Base</h4>
                <div className="space-y-1">
                  {basicMaterials.map(item => (
                    <div key={`result-${item.id}`} className="flex items-center py-1">
                      <Label className="w-[180px] text-sm text-muted-foreground pl-2">{item.name}:</Label>
                      <span className="w-[100px] font-medium text-right pr-2">{item.value.toFixed(2)}</span>
                      <span className="text-sm text-muted-foreground w-10">{item.unit}</span>
                      <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{item.proportion}</span>
                    </div>
                  ))}
                  <div className="flex items-center py-1">
                    <Label className="w-[180px] text-sm text-muted-foreground pl-2">Cal Virgem:</Label>
                    <span className="w-[100px] font-medium text-right pr-2">{calVirgemKg.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground w-10">kg</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{calVirgemProportionDisplay}</span>
                  </div>
                  <div className="flex items-center py-1 font-medium">
                    <Label className="w-[180px] text-sm text-foreground pl-2">Massa Base Total:</Label>
                    <span className="w-[100px] font-bold text-right pr-2">{massaBaseTotal.toFixed(2)}</span>
                    <span className="text-sm text-foreground w-10">kg</span>
                    <span className="ml-2 text-sm text-foreground w-[60px] text-right">100%</span>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <h4 className="font-medium text-primary mb-2">Agregados</h4>
                <div className="space-y-1">
                  {aggregates.map(item => (
                    <div key={`result-${item.id}`} className="flex items-center py-1">
                      <Label className="w-[180px] text-sm text-muted-foreground pl-2">{item.name}:</Label>
                      <span className="w-[100px] font-medium text-right pr-2">{item.value.toFixed(2)}</span>
                      <span className="text-sm text-muted-foreground w-10">{item.unit}</span>
                      <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{item.proportion}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <h4 className="font-medium text-primary mb-2">Aditivos e Líquidos</h4>
                <div className="space-y-1">
                  {additives.map(item => (
                    <div key={`result-${item.id}`} className="flex items-center py-1">
                      <Label className="w-[180px] text-sm text-muted-foreground pl-2">{item.name}:</Label>
                      <span className="w-[100px] font-medium text-right pr-2">{item.value.toFixed(2)}</span>
                      <span className="text-sm text-muted-foreground w-10">{item.unit}</span>
                      <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{item.proportion}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 p-3 bg-card rounded-lg border border-border">
                <h4 className="font-medium text-primary mb-2">Proporções do Traço</h4>
                <div className="text-center">
                  <p className="text-lg font-semibold">1 : <span id="resumoPropAreia">{resumoPropAreia}</span> : <span id="resumoPropGesso">{resumoPropGesso}</span> : <span id="resumoPropFilito">{resumoPropFilito}</span></p>
                  <p className="text-xs text-muted-foreground">(Cimento : Areia : Gesso : Filito)</p>
                </div>
              </div>

              {/* Nova seção para Traços Salvos */}
              <div className="mt-6 p-3 bg-card rounded-lg border border-border">
                <h4 className="font-medium text-primary mb-2">Traços Salvos</h4>
                {savedTraces.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center">Nenhum traço salvo ainda.</p>
                ) : (
                  <div className="flex flex-wrap gap-2 justify-center">
                    {savedTraces.map((trace) => (
                      <div key={trace.id} className="relative group">
                        <Button
                          variant="secondary"
                          className="flex items-center gap-1 pr-2 py-1 h-auto text-sm"
                          onClick={() => loadTrace(trace)}
                        >
                          {trace.projectName}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-destructive text-white hover:bg-destructive/80 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                          onClick={() => deleteSavedTrace(trace.id)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <footer className="text-center text-muted-foreground text-sm mt-8">
          <p>© 2025 Archverso.3d - Soluções - 35 9 91362207</p>
          <p className="mt-1">Desenvolvido para cálculo de traços de concreto celular</p>
        </footer>
      </div>

      {/* Modal para adicionar novo item */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="w-[90%] max-w-md p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-medium text-primary">{modalTitle}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="novoItemNome" className="text-right">Nome</Label>
              <Input
                id="novoItemNome"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder="Ex: Fibra de Carbono"
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="novoItemValor" className="text-right">Valor</Label>
              <Input
                id="novoItemValor"
                type="number"
                value={newItemValue}
                onChange={(e) => setNewItemValue(parseFloat(e.target.value) || 0)}
                min="0"
                step="0.1"
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="novoItemUnidade" className="text-right">Unidade</Label>
              <Select value={newItemUnit} onValueChange={setNewItemUnit}>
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
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeModal}>
              Cancelar
            </Button>
            <AppButton onClick={addNewItem}>
              Adicionar
            </AppButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CalculatorPage;