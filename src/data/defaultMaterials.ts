import { Material } from "@/types/materials";

// NOTA: Para materiais onde a dosagem é complexa (ex: % sobre a massa, colheres),
// uma quantidade inicial padrão (ex: 10g) foi definida para 'traceQuantity'.
// O usuário deve ajustar este valor na calculadora conforme a necessidade.
// As instruções de dosagem detalhadas foram mantidas na descrição.

export const defaultBasicMaterials: Material[] = [
  {
    id: 'cimento-cpii',
    user_id: '', // Será preenchido pelo sistema
    name: 'Cimento CPII',
    traceQuantity: 50,
    traceUnit: 'kg',
    baseQuantity: 50,
    baseUnit: 'kg',
    fullPrice: 30.00,
    calculatedCost: 0,
    type: 'materiaisBasicos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00%',
    description: 'Recomendado para início. Usar CPV para fins estruturais e CPII para vedação.',
    functionDescriptions: ['Aglomerante', 'Ag. Exotérmico'],
    purchaseLinks: []
  },
  {
    id: 'cimento-cpv',
    user_id: '', // Será preenchido pelo sistema
    name: 'Cimento CPV',
    traceQuantity: 50,
    traceUnit: 'kg',
    baseQuantity: 50,
    baseUnit: 'kg',
    fullPrice: 35.00,
    calculatedCost: 0,
    type: 'materiaisBasicos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00%',
    description: 'Cimento de alta resistência inicial, ideal para concreto estrutural e obras que exigem desforma rápida.',
    functionDescriptions: ['Aglomerante', 'Resistência Estrutural', 'Acelerador de Pega'],
    purchaseLinks: []
  },
  {
    id: 'cimento-cpiii',
    user_id: '', // Será preenchido pelo sistema
    name: 'Cimento CPIII',
    traceQuantity: 50,
    traceUnit: 'kg',
    baseQuantity: 50,
    baseUnit: 'kg',
    fullPrice: 32.00,
    calculatedCost: 0,
    type: 'materiaisBasicos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00%',
    description: 'Cimento de baixo calor de hidratação, indicado para grandes volumes de concreto e ambientes agressivos.',
    functionDescriptions: ['Aglomerante', 'Retardante'],
    purchaseLinks: []
  },
  {
    id: 'areia-fina',
    user_id: '', // Será preenchido pelo sistema
    name: 'Areia Fina Peneirada',
    traceQuantity: 15,
    traceUnit: 'kg',
    baseQuantity: 15,
    baseUnit: 'kg',
    fullPrice: 8.00,
    calculatedCost: 0,
    type: 'materiaisBasicos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00%',
    description: 'Sempre peneire e seque a areia antes do uso para garantir a qualidade.',
    functionDescriptions: ['Agregado Miúdo'],
    purchaseLinks: []
  },
  {
    id: 'cal-virgem',
    user_id: '', // Será preenchido pelo sistema
    name: 'Cal Virgem',
    traceQuantity: 5,
    traceUnit: 'kg',
    baseQuantity: 20, // Preço de JP Ferragens
    baseUnit: 'kg',
    fullPrice: 35.00, // Preço de JP Ferragens
    calculatedCost: 0,
    type: 'materiaisBasicos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00%',
    description: 'Responsável por gerar calor (reação exotérmica). Deve ser "queimada" (hidratada) antes do uso.',
    functionDescriptions: ['Ag. Exotérmico', 'Plasticidade'],
    purchaseLinks: []
  },
  {
    id: 'gesso',
    user_id: '', // Será preenchido pelo sistema
    name: 'Gesso',
    traceQuantity: 10,
    traceUnit: 'kg',
    baseQuantity: 40,
    baseUnit: 'kg',
    fullPrice: 29.00,
    calculatedCost: 0,
    type: 'materiaisBasicos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00%',
    description: 'Atua como regulador de pega e contribui para a reação exotérmica.',
    functionDescriptions: ['Regulador de Pega', 'Ag. Exotérmico'],
    purchaseLinks: []
  },
  {
    id: 'filito',
    user_id: '', // Será preenchido pelo sistema
    name: 'Filito',
    traceQuantity: 2.5,
    traceUnit: 'kg',
    baseQuantity: 25,
    baseUnit: 'kg',
    fullPrice: 65.00,
    calculatedCost: 0,
    type: 'materiaisBasicos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00%',
    description: 'Aumenta a resistência a fissuras e pode diminuir a necessidade de cimento. Usar de 5% a 10% do volume de cimento.',
    functionDescriptions: ['Pozolânico', 'Controle de Fissuras'],
    purchaseLinks: []
  },
];

export const defaultAggregates: Material[] = [
  {
    id: 'fibra-vidro',
    user_id: '', // Será preenchido pelo sistema
    name: 'Fibra de Vidro',
    traceQuantity: 50,
    traceUnit: 'g',
    baseQuantity: 9,
    baseUnit: 'kg',
    fullPrice: 105.00,
    calculatedCost: 0,
    type: 'agregados',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 g/kg',
    description: 'Dosagem ideal: 1/800 para cada 50kg de produto (aprox. 62.5g). Mínimo de 100g por traço. Uma mão cheia tem aprox. 50-60g.',
    functionDescriptions: ['Controle de Fissuras', 'Resistência Estrutural'],
    purchaseLinks: ['https://produto.mercadolivre.com.br/MLB-1972814860-9-kg-de-fibra-de-vidro-picada-para-concreto-e-reboco-_JM']
  },
  {
    id: 'isopor-moido',
    user_id: '', // Será preenchido pelo sistema
    name: 'Isopor Moído (EPS)',
    traceQuantity: 6,
    traceUnit: 'L',
    baseQuantity: 600,
    baseUnit: 'L',
    fullPrice: 103.23,
    calculatedCost: 0,
    type: 'agregados',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00%',
    description: 'Agregado leve para enchimento, leveza e isolamento térmico.',
    functionDescriptions: ['Agregado Leve', 'Isolamento Térmico'],
    purchaseLinks: ['https://produto.mercadolivre.com.br/MLB-4042972687-saco-isopor-moido-em-pedacos-enchimento-obra-600-litros-_JM']
  },
  {
    id: 'terra-vermelha',
    user_id: '', // Será preenchido pelo sistema
    name: 'Terra Vermelha Peneirada',
    traceQuantity: 12,
    traceUnit: 'L',
    baseQuantity: 20,
    baseUnit: 'L',
    fullPrice: 10.00,
    calculatedCost: 0,
    type: 'agregados',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00%',
    description: 'Agregado leve. Atenção: a terra não deve ser à base de saibro.',
    functionDescriptions: ['Agregado Leve'],
    purchaseLinks: []
  },
  {
    id: 'macrofibra-estrutural',
    user_id: '', // Será preenchido pelo sistema
    name: 'Macrofibra Estrutural',
    traceQuantity: 100,
    traceUnit: 'g',
    baseQuantity: 32,
    baseUnit: 'kg',
    fullPrice: 0.00, // Preço não especificado
    calculatedCost: 0,
    type: 'agregados',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 g/kg',
    description: 'Macrofibras (geralmente de aço ou polímero) para reforço estrutural do concreto.',
    functionDescriptions: ['Resistência Estrutural'],
    purchaseLinks: ['https://produto.mercadolivre.com.br/MLB-2706418789-32-kg-macrofibra-estrutural-concreto-aguenta-4-tonelada-pm-_JM']
  },
  {
    id: 'fibra-capim',
    user_id: '', // Será preenchido pelo sistema
    name: 'Fibra de Capim',
    traceQuantity: 50,
    traceUnit: 'g',
    baseQuantity: 1,
    baseUnit: 'kg',
    fullPrice: 0.00,
    calculatedCost: 0,
    type: 'agregados',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 g/kg',
    description: 'Fibra orgânica que aumenta a resistência à tração e flexão. Dosagem: 1/800 para cada 50kg.',
    functionDescriptions: ['Agregado Leve', 'Controle de Fissuras'],
    purchaseLinks: []
  },
];

export const defaultAdditives: Material[] = [
  {
    id: 'sulfato-aluminio',
    user_id: '', // Será preenchido pelo sistema
    name: 'Sulfato de Alumínio',
    traceQuantity: 50,
    traceUnit: 'g',
    baseQuantity: 1,
    baseUnit: 'kg',
    fullPrice: 15.00,
    calculatedCost: 0,
    type: 'aditivos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 g/kg',
    description: 'Aditivo utilizado como acelerador de pega em algumas aplicações de concreto.',
    functionDescriptions: ['Acelerador de Pega'],
    purchaseLinks: []
  },
  {
    id: 'plv4000',
    user_id: '', // Será preenchido pelo sistema
    name: 'PLV 4000 Alcalino Reforçado',
    traceQuantity: 1.5,
    traceUnit: 'g',
    baseQuantity: 1,
    baseUnit: 'kg',
    fullPrice: 608.00,
    calculatedCost: 0,
    type: 'aditivos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 g/kg',
    description: 'Para alta flexão, tração e durabilidade. Dosagem: 1 colher de café (1,5g) ou 0,2% do total da massa.',
    functionDescriptions: ['Flexibilidade'],
    purchaseLinks: ['http://aditex.com.br']
  },
  {
    id: 'plv2000',
    user_id: '', // Será preenchido pelo sistema
    name: 'PLV 2000 Neutro',
    traceQuantity: 1.5,
    traceUnit: 'g',
    baseQuantity: 1,
    baseUnit: 'kg',
    fullPrice: 392.00,
    calculatedCost: 0,
    type: 'aditivos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 g/kg',
    description: 'Multiuso que promove o aumento de aderência. Dosagem: 1 colher de café (1,5g) ou 0,2% do total da massa.',
    functionDescriptions: ['Aderência', 'Flexibilidade'],
    purchaseLinks: ['+55 11 3797-3400']
  },
  {
    id: 'formiato-calcio',
    user_id: '', // Será preenchido pelo sistema
    name: 'Formiato de Cálcio',
    traceQuantity: 1.5,
    traceUnit: 'g',
    baseQuantity: 1,
    baseUnit: 'kg',
    fullPrice: 263.00,
    calculatedCost: 0,
    type: 'aditivos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 g/kg',
    description: 'Acelerador de pega que aumenta a resistência inicial. Dosagem: 1 colher de café (1,5g) ou 0,2%.',
    functionDescriptions: ['Acelerador de Pega', 'Ag. Exotérmico'],
    purchaseLinks: ['ADITEX']
  },
  {
    id: 'hpmc-k60',
    user_id: '', // Será preenchido pelo sistema
    name: 'HPMC - K60',
    traceQuantity: 1.5,
    traceUnit: 'g',
    baseQuantity: 500,
    baseUnit: 'g',
    fullPrice: 139.00,
    calculatedCost: 0,
    type: 'aditivos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 g/kg',
    description: 'Éter de celulose (Hidroxietilcelulose) que aumenta a viscosidade, retém água e melhora o tempo de trabalho.',
    functionDescriptions: ['Espessamento', 'Retardante'],
    purchaseLinks: ['https://produto.mercadolivre.com.br/MLB-2176227464-hidroxietilcelulose-cellosize-qp-100-500g-_JM']
  },
  {
    id: 'cloreto-calcio',
    user_id: '', // Será preenchido pelo sistema
    name: 'Cloreto de Cálcio',
    traceQuantity: 10,
    traceUnit: 'g',
    baseQuantity: 25,
    baseUnit: 'kg',
    fullPrice: 31.00,
    calculatedCost: 0,
    type: 'aditivos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 g/kg',
    description: 'Acelerador de pega mais barato que o Formiato de Cálcio. Dosagem: aprox. 2 colheres.',
    functionDescriptions: ['Acelerador de Pega', 'Ag. Exotérmico'],
    purchaseLinks: ['https://www.mercadolivre.com.br/cloreto-de-calcio-po-saco-25-kg--alimenticio/up/MLBU1472118064']
  },
  {
    id: 'estereato-calcio',
    user_id: '', // Será preenchido pelo sistema
    name: 'Estearato de Cálcio',
    traceQuantity: 10,
    traceUnit: 'g',
    baseQuantity: 1,
    baseUnit: 'kg',
    fullPrice: 62.00,
    calculatedCost: 0,
    type: 'aditivos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 g/kg',
    description: 'Impermeabilizante que retarda a pega e diminui a resistência inicial. Dosagem: aprox. 2 colheres.',
    functionDescriptions: ['Impermeabilizante', 'Retardante'],
    purchaseLinks: ['https://produto.mercadolivre.com.br/MLB-1703557172-estearato-de-calcio-com-1kg--_JM']
  },
  {
    id: 'caulim',
    user_id: '', // Será preenchido pelo sistema
    name: 'Caulim em Pó',
    traceQuantity: 10,
    traceUnit: 'g',
    baseQuantity: 1,
    baseUnit: 'kg',
    fullPrice: 39.00,
    calculatedCost: 0,
    type: 'aditivos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 g/kg',
    description: 'Silicato de alumínio hidratado. Veda os poros do concreto. Pode ser substituído por Filito. Dosagem: aprox. 2 colheres.',
    functionDescriptions: ['Espessamento', 'Pozolânico'],
    purchaseLinks: ['https://www.mercadolivre.com.br/caulim-em-po-silicato-de-aluminio-hidratado-creme-1kg/up/MLBU1707549613']
  },
  {
    id: 'talco-industrial',
    user_id: '', // Será preenchido pelo sistema
    name: 'Talco Industrial (Dolomita)',
    traceQuantity: 10,
    traceUnit: 'g',
    baseQuantity: 15,
    baseUnit: 'kg',
    fullPrice: 78.00,
    calculatedCost: 0,
    type: 'aditivos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 g/kg',
    description: 'Usado como filler (material de preenchimento fino) para reduzir retração e fissuras. Dosagem: aprox. 2 colheres.',
    functionDescriptions: ['Filler', 'Redutor de Retração'],
    purchaseLinks: ['https://produto.mercadolivre.com.br/MLB-3951844389-15kg-talco-industrial-branco-uso-em-resina-carga-mineral-_JM']
  },
  {
    id: 'silicato-sodio',
    user_id: '', // Será preenchido pelo sistema
    name: 'Silicato de Sódio (Vidro Líquido)',
    traceQuantity: 1,
    traceUnit: 'ml',
    baseQuantity: 5,
    baseUnit: 'L',
    fullPrice: 49.76,
    calculatedCost: 0,
    type: 'aditivos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 ml/kg',
    description: 'Impermeabilizante que retarda a pega e aumenta a resistência final. Torna o material mais forte.',
    functionDescriptions: ['Impermeabilizante', 'Retardante', 'Melhorador de Resistência'],
    purchaseLinks: ['https://www.mercadolivre.com.br/silicato-de-sodio-alcalino-vidro-liquido-frasco-5-litro/p/MLB51905091']
  },
  {
    id: 'acido-sulfonico',
    user_id: '', // Será preenchido pelo sistema
    name: 'Ácido Sulfônico',
    traceQuantity: 0.5,
    traceUnit: 'ml',
    baseQuantity: 1,
    baseUnit: 'kg',
    fullPrice: 35.00,
    calculatedCost: 0,
    type: 'aditivos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 ml/kg',
    description: 'Agente espumante (surfactante) que dá trabalhabilidade e retarda a pega. Base para detergente.',
    functionDescriptions: ['Agente Espumante', 'Retardante'],
    purchaseLinks: ['https://produto.mercadolivre.com.br/MLB-3820192205-acido-sulfnico-1kg-concentrado-uso-profissional-_JM']
  },
  {
    id: 'rebotermic',
    user_id: '', // Será preenchido pelo sistema
    name: 'Rebotermic',
    traceQuantity: 1.5,
    traceUnit: 'g',
    baseQuantity: 800,
    baseUnit: 'g',
    fullPrice: 40.00, // Preço aproximado
    calculatedCost: 0,
    type: 'aditivos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 g/kg',
    description: 'Aditivo hidrofugante. Dosagem: 1 tampa (aprox. 1,5g) por 50kg de cimento.',
    functionDescriptions: ['Hidrofugante', 'Ag. Exotérmico'],
    purchaseLinks: ['https://produto.mercadolivre.com.br/MLB-3892433223-rebotermic-impermeabilizante-800g-blinda-reboco-_JM']
  },
  {
    id: 'sal-naftaleno',
    user_id: '', // Será preenchido pelo sistema
    name: 'Sal de Naftaleno',
    traceQuantity: 10,
    traceUnit: 'g',
    baseQuantity: 1,
    baseUnit: 'kg',
    fullPrice: 0.00,
    calculatedCost: 0,
    type: 'aditivos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 g/kg',
    description: 'Superplastificante e acelerador de pega, encontrado em cimentos CPV.',
    functionDescriptions: ['Acelerador de Pega', 'Superplastificante'],
    purchaseLinks: []
  },
  {
    id: 'espuma-agente',
    user_id: '', // Será preenchido pelo sistema
    name: 'Espuma (Agente)',
    traceQuantity: 40,
    traceUnit: 'ml',
    baseQuantity: 1,
    baseUnit: 'L',
    fullPrice: 15.00,
    calculatedCost: 0,
    type: 'aditivos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 ml/kg',
    description: 'Agente espumante para criar a estrutura celular do concreto. Dosagem: 40ml para meio litro de água.',
    functionDescriptions: ['Agente Espumante'],
    purchaseLinks: []
  },
  {
    id: 'calcita-1000',
    user_id: '', // Será preenchido pelo sistema
    name: 'Calcita Malha 1000',
    traceQuantity: 100,
    traceUnit: 'g',
    baseQuantity: 2,
    baseUnit: 'kg',
    fullPrice: 21.00,
    calculatedCost: 0,
    type: 'aditivos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 g/kg',
    description: 'Impermeabilizante e filler. Dosagem: 40% do volume.',
    functionDescriptions: ['Impermeabilizante', 'Filler'],
    purchaseLinks: ['https://produto.mercadolivre.com.br/MLB-5256895114-2kg-calcita-carbonato-calcio-malha-1000-tinta-seladora-_JM']
  },
  {
    id: 'calcita-325',
    user_id: '', // Será preenchido pelo sistema
    name: 'Calcita 325',
    traceQuantity: 100,
    traceUnit: 'g',
    baseQuantity: 15,
    baseUnit: 'kg',
    fullPrice: 56.00,
    calculatedCost: 0,
    type: 'aditivos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 g/kg',
    description: 'Impermeabilizante e filler. Dosagem: 30% do volume.',
    functionDescriptions: ['Impermeabilizante', 'Filler'],
    purchaseLinks: ['https://produto.mercadolivre.com.br/MLB-5232323722-15kg-calcita-325-cimentos-cal-argamassa-corretor-de-ph-_JM']
  },
  {
    id: 'bianco',
    user_id: '', // Será preenchido pelo sistema
    name: 'Bianco',
    traceQuantity: 50,
    traceUnit: 'ml',
    baseQuantity: 1,
    baseUnit: 'L',
    fullPrice: 20.00,
    calculatedCost: 0,
    type: 'aditivos',
    isDefault: true,
    is_deleted: false,
    proportion: '0.00 ml/kg',
    description: 'Aditivo plastificante que melhora a aderência. Dosagem: 50ml por 25kg de cimento.',
    functionDescriptions: ['Plastificante', 'Aderência'],
    purchaseLinks: []
  },
];

// Array combinado para compatibilidade com o uso existente
export const allDefaultMaterials: Material[] = [
  ...defaultBasicMaterials,
  ...defaultAggregates,
  ...defaultAdditives,
];