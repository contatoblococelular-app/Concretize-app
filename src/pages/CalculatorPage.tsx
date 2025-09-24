import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppButton from "@/components/AppButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Redo, FileText, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

// Define interfaces for custom materials
interface CustomMaterial {
  id: string;
  name: string;
  value: number;
  unit: string;
  type: 'materiaisBasicos' | 'agregados' | 'aditivos';
  proportion?: string; // Added for display in results
}

const CalculatorPage: React.FC = () => {
  const navigate = useNavigate();

  // Project Info State
  const [projectName, setProjectName] = useState<string>("");
  const [projectDate, setProjectDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [formSize, setFormSize] = useState<number>(21);

  // Basic Materials State
  const [cimento, setCimento] = useState<number>(5);
  const [areia, setAreia] = useState<number>(12.5);
  const [gesso, setGesso] = useState<number>(7.5);
  const [filito, setFilito] = useState<number>(5);
  const [calVirgemProp, setCalVirgemProp] = useState<number>(1.64); // Proportion in %

  // Aggregates State
  const [terra, setTerra] = useState<number>(2.1);
  const [eps, setEps] = useState<number>(1.05);
  const [microfibra, setMicrofibra] = useState<number>(5);
  const [espuma, setEspuma] = useState<number>(3.15);

  // Additives State
  const [aluminio, setAluminio] = useState<number>(10);
  const [soda, setSoda] = useState<number>(25);
  const [sulfato, setSulfato] = useState<number>(15);
  const [agua, setAgua] = useState<number>(19);

  // Calculated Results State
  const [massaBaseTotal, setMassaBaseTotal] = useState<number>(0);
  const [calVirgemKg, setCalVirgemKg] = useState<number>(0);

  // Proportions for display
  const [propCimentoPercent, setPropCimentoPercent] = useState<string>("0.00%");
  const [propAreiaPercent, setPropAreiaPercent] = useState<string>("0.00%");
  const [propGessoPercent, setPropGessoPercent] = useState<string>("0.00%");
  const [propFilitoPercent, setPropFilitoPercent] = useState<string>("0.00%");
  const [propCalVirgemPercent, setPropCalVirgemPercent] = useState<string>("0.00%");

  const [propTerraPercent, setPropTerraPercent] = useState<string>("0.00%");
  const [propEPSPercent, setPropEPSPercent] = useState<string>("0.00%");
  const [propMicrofibraRatio, setPropMicrofibraRatio] = useState<string>("0.00 g/kg");
  const [propEspumaPercent, setPropEspumaPercent] = useState<string>("0.00%");

  const [propAluminioRatio, setPropAluminioRatio] = useState<string>("0.00 g/kg");
  const [propSodaRatio, setPropSodaRatio] = useState<string>("0.00 ml/kg");
  const [propSulfatoRatio, setPropSulfatoRatio] = useState<string>("0.00 ml/kg");
  const [propAguaRatio, setPropAguaRatio] = useState<string>("0.00 L/kg");

  const [resumoPropAreia, setResumoPropAreia] = useState<string>("0.00");
  const [resumoPropGesso, setResumoPropGesso] = useState<string>("0.00");
  const [resumoPropFilito, setResumoPropFilito] = useState<string>("0.00");

  // Custom Materials State
  const [customBasicMaterials, setCustomBasicMaterials] = useState<CustomMaterial[]>([]);
  const [customAggregates, setCustomAggregates] = useState<CustomMaterial[]>([]);
  const [customAdditives, setCustomAdditives] = useState<CustomMaterial[]>([]);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalTitle, setModalTitle] = useState<string>("");
  const [newItemName, setNewItemName] = useState<string>("");
  const [newItemValue, setNewItemValue] = useState<number>(1);
  const [newItemUnit, setNewItemUnit] = useState<string>("kg");
  const [currentMaterialType, setCurrentMaterialType] = useState<'materiaisBasicos' | 'agregados' | 'aditivos' | ''>('');

  // Helper to generate unique IDs
  const generateId = (name: string) => name.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '');

  // Calculate Cal Virgem
  const calculateCalVirgem = useCallback(() => {
    const cimentoVal = cimento;
    const areiaVal = areia;
    const gessoVal = gesso;
    const filitoVal = filito;

    let outrosMateriais = 0;
    customBasicMaterials.forEach(item => {
      outrosMateriais += item.value;
    });

    const massaBaseSemCal = cimentoVal + areiaVal + gessoVal + filitoVal + outrosMateriais;

    let cal = 0;
    if (calVirgemProp < 100) {
      cal = ((calVirgemProp / 100) * massaBaseSemCal) / (1 - calVirgemProp / 100);
    } else {
      cal = massaBaseSemCal;
    }
    setCalVirgemKg(cal);
  }, [cimento, areia, gesso, filito, calVirgemProp, customBasicMaterials]);

  // Main Calculation Function
  const calculateTrace = useCallback(() => {
    const formSizeVal = formSize;

    const cimentoVal = cimento;
    const areiaVal = areia;
    const gessoVal = gesso;
    const filitoVal = filito;
    const calVirgemVal = calVirgemKg;

    let outrosMateriaisBasicos = 0;
    customBasicMaterials.forEach(item => {
      outrosMateriaisBasicos += item.value;
    });

    const massaBase = cimentoVal + areiaVal + gessoVal + filitoVal + calVirgemVal + outrosMateriaisBasicos;
    setMassaBaseTotal(massaBase);

    const terraVal = terra;
    const epsVal = eps;
    const microfibraVal = microfibra;
    const espumaVal = espuma;

    const aluminioVal = aluminio;
    const sodaVal = soda;
    const sulfatoVal = sulfato;
    const aguaVal = agua;

    // Proportions
    const propAreia = cimentoVal !== 0 ? areiaVal / cimentoVal : 0;
    const propGesso = cimentoVal !== 0 ? gessoVal / cimentoVal : 0;
    const propFilito = cimentoVal !== 0 ? filitoVal / cimentoVal : 0;

    // Proportions in relation to total base mass
    setPropCimentoPercent((cimentoVal / massaBase * 100).toFixed(2) + '%');
    setPropAreiaPercent((areiaVal / massaBase * 100).toFixed(2) + '%');
    setPropGessoPercent((gessoVal / massaBase * 100).toFixed(2) + '%');
    setPropFilitoPercent((filitoVal / massaBase * 100).toFixed(2) + '%');
    setPropCalVirgemPercent((calVirgemVal / massaBase * 100).toFixed(2) + '%');

    // Proportions for aggregates in relation to form size
    setPropTerraPercent((terraVal / formSizeVal * 100).toFixed(2) + '%');
    setPropEPSPercent((epsVal / formSizeVal * 100).toFixed(2) + '%');
    setPropEspumaPercent((espumaVal / formSizeVal * 100).toFixed(2) + '%');

    // Proportions for additives in relation to cement or total mass
    setPropMicrofibraRatio(cimentoVal !== 0 ? (microfibraVal / cimentoVal).toFixed(2) + ' g/kg' : '0.00 g/kg');
    setPropAluminioRatio(cimentoVal !== 0 ? (aluminioVal / cimentoVal).toFixed(2) + ' g/kg' : '0.00 g/kg');
    setPropSodaRatio(cimentoVal !== 0 ? (sodaVal / cimentoVal).toFixed(2) + ' ml/kg' : '0.00 ml/kg');
    setPropSulfatoRatio(cimentoVal !== 0 ? (sulfatoVal / cimentoVal).toFixed(2) + ' ml/kg' : '0.00 ml/kg');
    setPropAguaRatio(massaBase !== 0 ? (aguaVal / massaBase).toFixed(2) + ' L/kg' : '0.00 L/kg');

    // Summary proportions
    setResumoPropAreia(propAreia.toFixed(2));
    setResumoPropGesso(propGesso.toFixed(2));
    setResumoPropFilito(propFilito.toFixed(2));

  }, [
    formSize, cimento, areia, gesso, filito, calVirgemKg, customBasicMaterials,
    terra, eps, microfibra, espuma, aluminio, soda, sulfato, agua
  ]);

  // Update custom material proportions
  const updateCustomMaterialProportions = useCallback(() => {
    const formSizeVal = formSize;
    const cimentoVal = cimento;
    const massaBaseVal = massaBaseTotal;

    // Basic Materials
    setCustomBasicMaterials(prev => prev.map(item => {
      const propPercent = massaBaseVal !== 0 ? (item.value / massaBaseVal * 100).toFixed(2) + '%' : '0.00%';
      return { ...item, proportion: propPercent };
    }));

    // Aggregates
    setCustomAggregates(prev => prev.map(item => {
      let propText = '';
      if (item.unit === 'L') {
        propText = formSizeVal !== 0 ? (item.value / formSizeVal * 100).toFixed(2) + '%' : '0.00%';
      } else if (item.unit === 'g') {
        propText = cimentoVal !== 0 ? (item.value / cimentoVal).toFixed(2) + ' g/kg' : '0.00 g/kg';
      } else if (item.unit === 'ml') {
        propText = cimentoVal !== 0 ? (item.value / cimentoVal).toFixed(2) + ' ml/kg' : '0.00 ml/kg';
      } else {
        propText = massaBaseVal !== 0 ? (item.value / massaBaseVal * 100).toFixed(2) + '%' : '0.00%';
      }
      return { ...item, proportion: propText };
    }));

    // Additives
    setCustomAdditives(prev => prev.map(item => {
      let propText = '';
      if (item.unit === 'g') {
        propText = cimentoVal !== 0 ? (item.value / cimentoVal).toFixed(2) + ' g/kg' : '0.00 g/kg';
      } else if (item.unit === 'ml') {
        propText = cimentoVal !== 0 ? (item.value / cimentoVal).toFixed(2) + ' ml/kg' : '0.00 ml/kg';
      } else if (item.unit === 'L') {
        propText = massaBaseVal !== 0 ? (item.value / massaBaseVal).toFixed(2) + ' L/kg' : '0.00 L/kg';
      } else {
        propText = massaBaseVal !== 0 ? (item.value / massaBaseVal * 100).toFixed(2) + '%' : '0.00%';
      }
      return { ...item, proportion: propText };
    }));

  }, [formSize, cimento, massaBaseTotal, customBasicMaterials, customAggregates, customAdditives]);


  useEffect(() => {
    calculateCalVirgem();
  }, [calculateCalVirgem]);

  useEffect(() => {
    calculateTrace();
  }, [calculateTrace]);

  useEffect(() => {
    updateCustomMaterialProportions();
  }, [updateCustomMaterialProportions]);


  // Reset Function
  const resetForm = () => {
    setProjectName("");
    setProjectDate(new Date().toISOString().split("T")[0]);
    setFormSize(21);

    setCimento(5);
    setAreia(12.5);
    setGesso(7.5);
    setFilito(5);
    setCalVirgemProp(1.64);

    setTerra(2.1);
    setEps(1.05);
    setMicrofibra(5);
    setEspuma(3.15);

    setAluminio(10);
    setSoda(25);
    setSulfato(15);
    setAgua(19);

    setCustomBasicMaterials([]);
    setCustomAggregates([]);
    setCustomAdditives([]);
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

    // Check for duplicate ID across all custom lists
    const allCustomItems = [...customBasicMaterials, ...customAggregates, ...customAdditives];
    if (allCustomItems.some(item => item.id === id)) {
      alert('Já existe um material com este nome. Por favor, escolha outro nome.');
      return;
    }

    const newItem: CustomMaterial = {
      id,
      name: newItemName.trim(),
      value: newItemValue,
      unit: newItemUnit,
      type: currentMaterialType as 'materiaisBasicos' | 'agregados' | 'aditivos',
    };

    if (currentMaterialType === 'materiaisBasicos') {
      setCustomBasicMaterials(prev => [...prev, newItem]);
    } else if (currentMaterialType === 'agregados') {
      setCustomAggregates(prev => [...prev, newItem]);
    } else if (currentMaterialType === 'aditivos') {
      setCustomAdditives(prev => [...prev, newItem]);
    }

    closeModal();
  };

  const removeItem = (idToRemove: string, type: 'materiaisBasicos' | 'agregados' | 'aditivos') => {
    if (type === 'materiaisBasicos') {
      setCustomBasicMaterials(prev => prev.filter(item => item.id !== idToRemove));
    } else if (type === 'agregados') {
      setCustomAggregates(prev => prev.filter(item => item.id !== idToRemove));
    } else if (type === 'aditivos') {
      setCustomAdditives(prev => prev.filter(item => item.id !== idToRemove));
    }
  };

  // PDF Generation
  const generatePDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Por favor, permita pop-ups para gerar o PDF.');
      return;
    }

    const getCustomMaterialsHTML = (materials: CustomMaterial[]) => {
      return materials.map(item => `
        <tr>
          <td>${item.name}</td>
          <td>${item.value.toFixed(2)}</td>
          <td>${item.unit}</td>
          <td>${item.proportion || '-'}</td>
        </tr>
      `).join('');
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
                      <tr>
                          <td>Cimento</td>
                          <td>${cimento.toFixed(2)}</td>
                          <td>kg</td>
                          <td>${propCimentoPercent}</td>
                      </tr>
                      <tr>
                          <td>Areia</td>
                          <td>${areia.toFixed(2)}</td>
                          <td>kg</td>
                          <td>${propAreiaPercent}</td>
                      </tr>
                      <tr>
                          <td>Gesso</td>
                          <td>${gesso.toFixed(2)}</td>
                          <td>kg</td>
                          <td>${propGessoPercent}</td>
                      </tr>
                      <tr>
                          <td>Filito</td>
                          <td>${filito.toFixed(2)}</td>
                          <td>kg</td>
                          <td>${propFilitoPercent}</td>
                      </tr>
                      <tr>
                          <td>Cal Virgem</td>
                          <td>${calVirgemKg.toFixed(2)}</td>
                          <td>kg</td>
                          <td>${propCalVirgemPercent}</td>
                      </tr>
                      ${getCustomMaterialsHTML(customBasicMaterials)}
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
                      <tr>
                          <td>Terra</td>
                          <td>${terra.toFixed(2)}</td>
                          <td>L</td>
                          <td>${propTerraPercent}</td>
                      </tr>
                      <tr>
                          <td>EPS</td>
                          <td>${eps.toFixed(2)}</td>
                          <td>L</td>
                          <td>${propEPSPercent}</td>
                      </tr>
                      <tr>
                          <td>Microfibra de Vidro</td>
                          <td>${microfibra.toFixed(2)}</td>
                          <td>g</td>
                          <td>${propMicrofibraRatio}</td>
                      </tr>
                      <tr>
                          <td>Espuma</td>
                          <td>${espuma.toFixed(2)}</td>
                          <td>L</td>
                          <td>${propEspumaPercent}</td>
                      </tr>
                      ${getCustomMaterialsHTML(customAggregates)}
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
                      <tr>
                          <td>Alumínio em pó</td>
                          <td>${aluminio.toFixed(2)}</td>
                          <td>g</td>
                          <td>${propAluminioRatio}</td>
                      </tr>
                      <tr>
                          <td>Soda Cáustica</td>
                          <td>${soda.toFixed(2)}</td>
                          <td>ml</td>
                          <td>${propSodaRatio}</td>
                      </tr>
                      <tr>
                          <td>Sulfato de Sódio</td>
                          <td>${sulfato.toFixed(2)}</td>
                          <td>ml</td>
                          <td>${propSulfatoRatio}</td>
                      </tr>
                      <tr>
                          <td>Água</td>
                          <td>${agua.toFixed(2)}</td>
                          <td>L</td>
                          <td>${propAguaRatio}</td>
                      </tr>
                      ${getCustomMaterialsHTML(customAdditives)}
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
              <AppButton variant="outline" onClick={resetForm} className="flex items-center text-sm">
                <Redo className="mr-1 h-4 w-4" /> Resetar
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
                  <AppButton variant="outline" className="add-btn text-xs h-auto py-1 px-2" onClick={() => openModal('materiaisBasicos')}>
                    <Plus className="h-3 w-3 mr-1" /> Adicionar
                  </AppButton>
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

                  <div className="flex items-center py-1">
                    <Label htmlFor="cimento" className="w-[180px] text-sm text-muted-foreground pl-2">Cimento:</Label>
                    <Input type="number" id="cimento" value={cimento} min="0" step="0.1" onChange={(e) => setCimento(parseFloat(e.target.value) || 0)} className="w-[100px] p-1 border border-input rounded-md text-right" />
                    <span className="ml-2 text-sm text-muted-foreground w-10">kg</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propCimentoPercent}</span>
                  </div>

                  <div className="flex items-center py-1">
                    <Label htmlFor="areia" className="w-[180px] text-sm text-muted-foreground pl-2">Areia:</Label>
                    <Input type="number" id="areia" value={areia} min="0" step="0.1" onChange={(e) => setAreia(parseFloat(e.target.value) || 0)} className="w-[100px] p-1 border border-input rounded-md text-right" />
                    <span className="ml-2 text-sm text-muted-foreground w-10">kg</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propAreiaPercent}</span>
                  </div>

                  <div className="flex items-center py-1">
                    <Label htmlFor="gesso" className="w-[180px] text-sm text-muted-foreground pl-2">Gesso:</Label>
                    <Input type="number" id="gesso" value={gesso} min="0" step="0.1" onChange={(e) => setGesso(parseFloat(e.target.value) || 0)} className="w-[100px] p-1 border border-input rounded-md text-right" />
                    <span className="ml-2 text-sm text-muted-foreground w-10">kg</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propGessoPercent}</span>
                  </div>

                  <div className="flex items-center py-1">
                    <Label htmlFor="filito" className="w-[180px] text-sm text-muted-foreground pl-2">Filito:</Label>
                    <Input type="number" id="filito" value={filito} min="0" step="0.1" onChange={(e) => setFilito(parseFloat(e.target.value) || 0)} className="w-[100px] p-1 border border-input rounded-md text-right" />
                    <span className="ml-2 text-sm text-muted-foreground w-10">kg</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propFilitoPercent}</span>
                  </div>

                  <div className="flex items-center py-1">
                    <Label htmlFor="propCalVirgem" className="w-[180px] text-sm text-muted-foreground pl-2">Cal Virgem:</Label>
                    <Input type="number" id="propCalVirgem" value={calVirgemProp} min="0" step="0.01" onChange={(e) => setCalVirgemProp(parseFloat(e.target.value) || 0)} className="w-[100px] p-1 border border-input rounded-md text-right" />
                    <span className="ml-2 text-sm text-muted-foreground w-10">%</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{calVirgemKg.toFixed(2)} kg</span>
                  </div>

                  {customBasicMaterials.map(item => (
                    <div key={item.id} className="flex items-center py-1">
                      <Label htmlFor={item.id} className="w-[180px] text-sm text-muted-foreground pl-2">{item.name}:</Label>
                      <Input
                        type="number"
                        id={item.id}
                        value={item.value}
                        min="0"
                        step="0.1"
                        onChange={(e) => setCustomBasicMaterials(prev => prev.map(mat => mat.id === item.id ? { ...mat, value: parseFloat(e.target.value) || 0 } : mat))}
                        className="w-[100px] p-1 border border-input rounded-md text-right"
                      />
                      <span className="ml-2 text-sm text-muted-foreground w-10">{item.unit}</span>
                      <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{item.proportion || '-'}</span>
                      <X className="ml-2 h-4 w-4 text-destructive cursor-pointer hover:text-destructive/80" onClick={() => removeItem(item.id, 'materiaisBasicos')} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <div className="font-semibold text-primary mb-3 pb-1 border-b border-border flex justify-between items-center">
                  <span>Agregados</span>
                  <AppButton variant="outline" className="add-btn text-xs h-auto py-1 px-2" onClick={() => openModal('agregados')}>
                    <Plus className="h-3 w-3 mr-1" /> Adicionar
                  </AppButton>
                </div>

                <div className="flex items-center py-1 font-medium text-foreground border-b border-border mb-2 text-sm">
                  <div className="w-[180px] pl-2">Material</div>
                  <div className="w-[100px] text-center">Valor</div>
                  <div className="ml-2 w-10">Unid.</div>
                  <div className="ml-2 w-[60px] text-center">% Forma</div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center py-1">
                    <Label htmlFor="terra" className="w-[180px] text-sm text-muted-foreground pl-2">Terra:</Label>
                    <Input type="number" id="terra" value={terra} min="0" step="0.1" onChange={(e) => setTerra(parseFloat(e.target.value) || 0)} className="w-[100px] p-1 border border-input rounded-md text-right" />
                    <span className="ml-2 text-sm text-muted-foreground w-10">L</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propTerraPercent}</span>
                  </div>

                  <div className="flex items-center py-1">
                    <Label htmlFor="eps" className="w-[180px] text-sm text-muted-foreground pl-2">EPS:</Label>
                    <Input type="number" id="eps" value={eps} min="0" step="0.1" onChange={(e) => setEps(parseFloat(e.target.value) || 0)} className="w-[100px] p-1 border border-input rounded-md text-right" />
                    <span className="ml-2 text-sm text-muted-foreground w-10">L</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propEPSPercent}</span>
                  </div>

                  <div className="flex items-center py-1">
                    <Label htmlFor="microfibra" className="w-[180px] text-sm text-muted-foreground pl-2">Microfibra de Vidro:</Label>
                    <Input type="number" id="microfibra" value={microfibra} min="0" step="0.1" onChange={(e) => setMicrofibra(parseFloat(e.target.value) || 0)} className="w-[100px] p-1 border border-input rounded-md text-right" />
                    <span className="ml-2 text-sm text-muted-foreground w-10">g</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propMicrofibraRatio}</span>
                  </div>

                  <div className="flex items-center py-1">
                    <Label htmlFor="espuma" className="w-[180px] text-sm text-muted-foreground pl-2">Espuma:</Label>
                    <Input type="number" id="espuma" value={espuma} min="0" step="0.1" onChange={(e) => setEspuma(parseFloat(e.target.value) || 0)} className="w-[100px] p-1 border border-input rounded-md text-right" />
                    <span className="ml-2 text-sm text-muted-foreground w-10">L</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propEspumaPercent}</span>
                  </div>

                  {customAggregates.map(item => (
                    <div key={item.id} className="flex items-center py-1">
                      <Label htmlFor={item.id} className="w-[180px] text-sm text-muted-foreground pl-2">{item.name}:</Label>
                      <Input
                        type="number"
                        id={item.id}
                        value={item.value}
                        min="0"
                        step="0.1"
                        onChange={(e) => setCustomAggregates(prev => prev.map(mat => mat.id === item.id ? { ...mat, value: parseFloat(e.target.value) || 0 } : mat))}
                        className="w-[100px] p-1 border border-input rounded-md text-right"
                      />
                      <span className="ml-2 text-sm text-muted-foreground w-10">{item.unit}</span>
                      <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{item.proportion || '-'}</span>
                      <X className="ml-2 h-4 w-4 text-destructive cursor-pointer hover:text-destructive/80" onClick={() => removeItem(item.id, 'agregados')} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <div className="font-semibold text-primary mb-3 pb-1 border-b border-border flex justify-between items-center">
                  <span>Aditivos e Líquidos</span>
                  <AppButton variant="outline" className="add-btn text-xs h-auto py-1 px-2" onClick={() => openModal('aditivos')}>
                    <Plus className="h-3 w-3 mr-1" /> Adicionar
                  </AppButton>
                </div>

                <div className="flex items-center py-1 font-medium text-foreground border-b border-border mb-2 text-sm">
                  <div className="w-[180px] pl-2">Material</div>
                  <div className="w-[100px] text-center">Valor</div>
                  <div className="ml-2 w-10">Unid.</div>
                  <div className="ml-2 w-[60px] text-center">Proporção</div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center py-1">
                    <Label htmlFor="aluminio" className="w-[180px] text-sm text-muted-foreground pl-2">Alumínio em pó:</Label>
                    <Input type="number" id="aluminio" value={aluminio} min="0" step="0.1" onChange={(e) => setAluminio(parseFloat(e.target.value) || 0)} className="w-[100px] p-1 border border-input rounded-md text-right" />
                    <span className="ml-2 text-sm text-muted-foreground w-10">g</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propAluminioRatio}</span>
                  </div>

                  <div className="flex items-center py-1">
                    <Label htmlFor="soda" className="w-[180px] text-sm text-muted-foreground pl-2">Soda Cáustica:</Label>
                    <Input type="number" id="soda" value={soda} min="0" step="0.1" onChange={(e) => setSoda(parseFloat(e.target.value) || 0)} className="w-[100px] p-1 border border-input rounded-md text-right" />
                    <span className="ml-2 text-sm text-muted-foreground w-10">ml</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propSodaRatio}</span>
                  </div>

                  <div className="flex items-center py-1">
                    <Label htmlFor="sulfato" className="w-[180px] text-sm text-muted-foreground pl-2">Sulfato de Sódio:</Label>
                    <Input type="number" id="sulfato" value={sulfato} min="0" step="0.1" onChange={(e) => setSulfato(parseFloat(e.target.value) || 0)} className="w-[100px] p-1 border border-input rounded-md text-right" />
                    <span className="ml-2 text-sm text-muted-foreground w-10">ml</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propSulfatoRatio}</span>
                  </div>

                  <div className="flex items-center py-1">
                    <Label htmlFor="agua" className="w-[180px] text-sm text-muted-foreground pl-2">Água:</Label>
                    <Input type="number" id="agua" value={agua} min="0" step="0.1" onChange={(e) => setAgua(parseFloat(e.target.value) || 0)} className="w-[100px] p-1 border border-input rounded-md text-right" />
                    <span className="ml-2 text-sm text-muted-foreground w-10">L</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propAguaRatio}</span>
                  </div>

                  {customAdditives.map(item => (
                    <div key={item.id} className="flex items-center py-1">
                      <Label htmlFor={item.id} className="w-[180px] text-sm text-muted-foreground pl-2">{item.name}:</Label>
                      <Input
                        type="number"
                        id={item.id}
                        value={item.value}
                        min="0"
                        step="0.1"
                        onChange={(e) => setCustomAdditives(prev => prev.map(mat => mat.id === item.id ? { ...mat, value: parseFloat(e.target.value) || 0 } : mat))}
                        className="w-[100px] p-1 border border-input rounded-md text-right"
                      />
                      <span className="ml-2 text-sm text-muted-foreground w-10">{item.unit}</span>
                      <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{item.proportion || '-'}</span>
                      <X className="ml-2 h-4 w-4 text-destructive cursor-pointer hover:text-destructive/80" onClick={() => removeItem(item.id, 'aditivos')} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Coluna da direita - Resultados */}
            <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
              <h3 className="font-semibold text-primary mb-3 pb-1 border-b border-border">Resultados do Cálculo</h3>

              <div className="mb-4">
                <h4 className="font-medium text-primary mb-2">Materiais Base</h4>
                <div className="space-y-1">
                  <div className="flex items-center py-1">
                    <Label className="w-[180px] text-sm text-muted-foreground pl-2">Cimento:</Label>
                    <span className="w-[100px] font-medium text-right pr-2">{cimento.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground w-10">kg</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propCimentoPercent}</span>
                  </div>
                  <div className="flex items-center py-1">
                    <Label className="w-[180px] text-sm text-muted-foreground pl-2">Areia:</Label>
                    <span className="w-[100px] font-medium text-right pr-2">{areia.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground w-10">kg</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propAreiaPercent}</span>
                  </div>
                  <div className="flex items-center py-1">
                    <Label className="w-[180px] text-sm text-muted-foreground pl-2">Gesso:</Label>
                    <span className="w-[100px] font-medium text-right pr-2">{gesso.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground w-10">kg</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propGessoPercent}</span>
                  </div>
                  <div className="flex items-center py-1">
                    <Label className="w-[180px] text-sm text-muted-foreground pl-2">Filito:</Label>
                    <span className="w-[100px] font-medium text-right pr-2">{filito.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground w-10">kg</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propFilitoPercent}</span>
                  </div>
                  <div className="flex items-center py-1">
                    <Label className="w-[180px] text-sm text-muted-foreground pl-2">Cal Virgem:</Label>
                    <span className="w-[100px] font-medium text-right pr-2">{calVirgemKg.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground w-10">kg</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propCalVirgemPercent}</span>
                  </div>
                  {customBasicMaterials.map(item => (
                    <div key={`result-${item.id}`} className="flex items-center py-1">
                      <Label className="w-[180px] text-sm text-muted-foreground pl-2">{item.name}:</Label>
                      <span className="w-[100px] font-medium text-right pr-2">{item.value.toFixed(2)}</span>
                      <span className="text-sm text-muted-foreground w-10">{item.unit}</span>
                      <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{item.proportion || '-'}</span>
                    </div>
                  ))}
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
                  <div className="flex items-center py-1">
                    <Label className="w-[180px] text-sm text-muted-foreground pl-2">Terra:</Label>
                    <span className="w-[100px] font-medium text-right pr-2">{terra.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground w-10">L</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propTerraPercent}</span>
                  </div>
                  <div className="flex items-center py-1">
                    <Label className="w-[180px] text-sm text-muted-foreground pl-2">EPS:</Label>
                    <span className="w-[100px] font-medium text-right pr-2">{eps.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground w-10">L</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propEPSPercent}</span>
                  </div>
                  <div className="flex items-center py-1">
                    <Label className="w-[180px] text-sm text-muted-foreground pl-2">Microfibra de Vidro:</Label>
                    <span className="w-[100px] font-medium text-right pr-2">{microfibra.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground w-10">g</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propMicrofibraRatio}</span>
                  </div>
                  <div className="flex items-center py-1">
                    <Label className="w-[180px] text-sm text-muted-foreground pl-2">Espuma:</Label>
                    <span className="w-[100px] font-medium text-right pr-2">{espuma.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground w-10">L</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propEspumaPercent}</span>
                  </div>
                  {customAggregates.map(item => (
                    <div key={`result-${item.id}`} className="flex items-center py-1">
                      <Label className="w-[180px] text-sm text-muted-foreground pl-2">{item.name}:</Label>
                      <span className="w-[100px] font-medium text-right pr-2">{item.value.toFixed(2)}</span>
                      <span className="text-sm text-muted-foreground w-10">{item.unit}</span>
                      <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{item.proportion || '-'}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <h4 className="font-medium text-primary mb-2">Aditivos e Líquidos</h4>
                <div className="space-y-1">
                  <div className="flex items-center py-1">
                    <Label className="w-[180px] text-sm text-muted-foreground pl-2">Alumínio em pó:</Label>
                    <span className="w-[100px] font-medium text-right pr-2">{aluminio.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground w-10">g</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propAluminioRatio}</span>
                  </div>
                  <div className="flex items-center py-1">
                    <Label className="w-[180px] text-sm text-muted-foreground pl-2">Soda Cáustica:</Label>
                    <span className="w-[100px] font-medium text-right pr-2">{soda.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground w-10">ml</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propSodaRatio}</span>
                  </div>
                  <div className="flex items-center py-1">
                    <Label className="w-[180px] text-sm text-muted-foreground pl-2">Sulfato de Sódio:</Label>
                    <span className="w-[100px] font-medium text-right pr-2">{sulfato.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground w-10">ml</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propSulfatoRatio}</span>
                  </div>
                  <div className="flex items-center py-1">
                    <Label className="w-[180px] text-sm text-muted-foreground pl-2">Água:</Label>
                    <span className="w-[100px] font-medium text-right pr-2">{agua.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground w-10">L</span>
                    <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{propAguaRatio}</span>
                  </div>
                  {customAdditives.map(item => (
                    <div key={`result-${item.id}`} className="flex items-center py-1">
                      <Label className="w-[180px] text-sm text-muted-foreground pl-2">{item.name}:</Label>
                      <span className="w-[100px] font-medium text-right pr-2">{item.value.toFixed(2)}</span>
                      <span className="text-sm text-muted-foreground w-10">{item.unit}</span>
                      <span className="ml-2 text-sm text-muted-foreground w-[60px] text-right">{item.proportion || '-'}</span>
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
            <AppButton variant="outline" onClick={closeModal}>
              Cancelar
            </AppButton>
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