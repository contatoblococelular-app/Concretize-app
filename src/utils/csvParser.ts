import { MaterialPayload } from "@/types/materials";

type MaterialType = 'materiaisBasicos' | 'agregados' | 'aditivos';

const inferMaterialType = (name: string, categories: string[]): MaterialType => {
  const lowerName = name.toLowerCase();
  const lowerCategories = categories.map(c => c.toLowerCase());

  // Prioridade para categorias explícitas
  if (lowerCategories.includes('agregado') || lowerCategories.includes('agregados')) return 'agregados';
  if (lowerCategories.includes('aditivo') || lowerCategories.includes('aditivos')) return 'aditivos';
  if (lowerCategories.includes('materiais basicos') || lowerCategories.includes('materiais básicos')) return 'materiaisBasicos';

  // Inferência baseada no nome
  if (lowerName.includes('cimento') || lowerName.includes('cal virgem') || lowerName.includes('gesso') || lowerName.includes('areia fina') || lowerName.includes('filito')) {
    return 'materiaisBasicos';
  }
  if (lowerName.includes('fibra') || lowerName.includes('isopor') || lowerName.includes('terra vermelha') || lowerName.includes('macrofibra') || lowerName.includes('capim')) {
    return 'agregados';
  }
  // Se não for claramente um básico ou agregado, assume-se aditivo
  return 'aditivos';
};

const parseQuantityAndUnit = (quantityStr: string): { traceQuantity: number; traceUnit: string; baseQuantity: number; baseUnit: string } => {
  let traceQuantity = 0;
  let traceUnit = 'un';
  let baseQuantity = 0;
  let baseUnit = 'un';

  const lowerStr = quantityStr.toLowerCase();

  // Regex para encontrar números e unidades comuns
  const quantityMatch = lowerStr.match(/(\d+(\.\d+)?)\s*(kg|g|l|ml|saco|colher|tampa|un)?/);
  const packMatch = lowerStr.match(/(\d+(\.\d+)?)\s*(kg|g|l|ml)\s*(de)?\s*(produto|saco|pacote)?/);

  if (quantityMatch) {
    traceQuantity = parseFloat(quantityMatch[1]);
    traceUnit = quantityMatch[3] || 'un';
  }

  // Tentar extrair baseQuantity/baseUnit de formatos como "1 SACO DE CIMENTO 50KG" ou "Saco 40kg"
  const fullPackMatch = lowerStr.match(/(\d+)\s*(saco|kg|l)\s*(de)?\s*(\d+)\s*(kg|g|l|ml)/);
  if (fullPackMatch) {
    const numPacks = parseFloat(fullPackMatch[1]);
    const packUnit = fullPackMatch[2]; // e.g., 'saco'
    const packSize = parseFloat(fullPackMatch[4]);
    const packSizeUnit = fullPackMatch[5]; // e.g., 'kg'

    if (packUnit === 'saco') {
      baseQuantity = packSize;
      baseUnit = packSizeUnit;
      traceQuantity = numPacks * packSize; // Assume trace quantity is total of packs
      traceUnit = packSizeUnit;
    } else { // e.g., "10kg de produto"
      baseQuantity = traceQuantity;
      baseUnit = traceUnit;
    }
  } else if (packMatch) { // "10kg de produto"
    baseQuantity = parseFloat(packMatch[1]);
    baseUnit = packMatch[3];
  } else if (lowerStr.includes('meio litto')) { // "40ml meio litto"
    baseQuantity = 500;
    baseUnit = 'ml';
  } else if (lowerStr.includes('50kg de cimento') && traceUnit === 'tampa') { // "1 tampa por 50kg de cimento Usa-se 1,5g"
    baseQuantity = 800; // Assuming 800g pack for Rebotermic
    baseUnit = 'g';
  } else if (lowerStr.includes('1/800 para cada 50kg')) { // "1/800 PARA CADA 50KG"
    traceQuantity = 50000 / 800; // 62.5g
    traceUnit = 'g';
    baseQuantity = 1000; // Default 1kg pack
    baseUnit = 'g';
  } else if (lowerStr.includes('50gr/15kg')) { // "50 gramas de fibra por bloco 50gr/15kg"
    traceQuantity = 50;
    traceUnit = 'g';
    baseQuantity = 1000; // Default 1kg pack
    baseUnit = 'g';
  } else if (lowerStr.includes('25kg cimento') && traceUnit === 'ml') { // "50ml por 25kg cimento"
    baseQuantity = 1000; // Default 1L pack
    baseUnit = 'ml';
  } else if (lowerStr.includes('600 litros') && traceUnit === 'l') { // "6L" from "ISOPOR MOIDO 600 L"
    baseQuantity = 600;
    baseUnit = 'l';
  } else if (lowerStr.includes('2kg - 40%') && traceUnit === 'kg') { // "2KG - 40%"
    baseQuantity = 2;
    baseUnit = 'kg';
  } else if (lowerStr.includes('15kg - 30%') && traceUnit === 'kg') { // "15KG - 30%"
    baseQuantity = 15;
    baseUnit = 'kg';
  } else if (lowerStr.includes('32-kg') && traceUnit === 'kg') { // "32-kg "
    baseQuantity = 32;
    baseUnit = 'kg';
  } else if (lowerStr.includes('5% a 10% do volume de cimento')) { // "5% a 10% do volume de cimento"
    traceQuantity = 5; // Default to 5kg
    traceUnit = 'kg';
    baseQuantity = 25; // Default cement pack size
    baseUnit = 'kg';
  } else if (lowerStr.includes('saco 40kg')) { // "Saco 40kg"
    traceQuantity = 40;
    traceUnit = 'kg';
    baseQuantity = 40;
    baseUnit = 'kg';
  } else if (lowerStr.includes('1 saco de cimento 50kg')) { // "1 SACO DE CIMENTO 50KG"
    traceQuantity = 50;
    traceUnit = 'kg';
    baseQuantity = 50;
    baseUnit = 'kg';
  } else if (lowerStr.includes('3 sacos de 50kg')) { // "3 SACOS DE 50KG"
    traceQuantity = 150;
    traceUnit = 'kg';
    baseQuantity = 150;
    baseUnit = 'kg';
  }


  // Default base to trace if not specifically found
  if (baseQuantity === 0 && traceQuantity > 0) {
    baseQuantity = traceQuantity;
    baseUnit = traceUnit;
  }
  if (baseUnit === 'un' && traceUnit !== 'un') {
    baseUnit = traceUnit;
  }

  // Default trace quantity for "colheres" if not specified
  if (traceUnit === 'colher' && traceQuantity === 0) {
    traceQuantity = 10; // Default to 10g per spoon
    traceUnit = 'g';
  }
  if (traceUnit === 'tampa' && traceQuantity === 0) {
    traceQuantity = 1.5; // Default to 1.5g per cap
    traceUnit = 'g';
  }

  return { traceQuantity, traceUnit, baseQuantity, baseUnit };
};

export const parseCsvMaterial = (row: any, userId: string): MaterialPayload | null => {
  const name = row['ITEM (Clique no item +info)']?.trim();
  if (!name) return null;

  const description = row['Texto']?.trim() || '';
  const quantityStr = row['QUANTIDADE / L']?.trim() || '';
  const priceStr = row['R$']?.trim() || '0';
  const categoryStr = row['Categoria']?.trim() || '';
  const url1 = row['URL']?.trim();
  const url2 = row['URL 2']?.trim();

  const { traceQuantity, traceUnit, baseQuantity, baseUnit } = parseQuantityAndUnit(quantityStr);

  const fullPrice = parseFloat(priceStr.replace(',', '.')) || 0;

  const functionDescriptions = categoryStr
    .split(',')
    .map((f: string) => f.trim())
    .filter((f: string) => f !== '' && f !== 'INDISPENSAVEL' && f !== 'AGREGADO'); // Filter out generic terms

  const type = inferMaterialType(name, functionDescriptions);

  const purchaseLinks: string[] = [];
  if (url1) purchaseLinks.push(url1);
  if (url2) purchaseLinks.push(url2);

  return {
    id: undefined, // ID will be generated by Supabase for new inserts
    user_id: userId,
    name,
    description,
    functionDescriptions,
    traceQuantity,
    traceUnit,
    baseQuantity,
    baseUnit,
    fullPrice,
    type,
    isDefault: false, // Imported materials are user-specific, not system defaults
    is_deleted: false,
    purchaseLinks,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
};