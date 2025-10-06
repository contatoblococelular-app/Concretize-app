import React, { useState, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, ExternalLink, Settings, Undo2, Upload, Download, XCircle } from "lucide-react";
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

  const { allUserCustomMaterials, availableFunctions, userId, dataLoading, importMaterialsFromCsv, exportMaterialsToCsv } = calculatorState;
  const { openEditMaterialModal, isCustomMaterialModalOpen, setIsCustomMaterialModalOpen, newMaterialInitialType, handleAddNewMaterial, isEditMaterialModalOpen, setIsEditMaterialModalOpen, editingMaterial, saveEditedMaterialHandler } = materialModals;
  const { softDeleteAndRemoveActiveItem, restoreMaterial, permanentlyDeleteItem } = materialActions;

  const [isDeletedMaterialsModalOpen, setIsDeletedMaterialsModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Agora exibe TODOS os materiais, incluindo os deletados
  const allMaterialsToDisplay = useMemo(() => {
    return allUserCustomMaterials;
  }, [allUserCustomMaterials]);

  const handleEditMaterial = (material: Material) => {
    openEditMaterialModal(material);
  };

  const handleToggleMaterialStatus = async (material: Material) => {
    if (material.is_deleted) {
      // Se o material está desativado, restaurar
      await restoreMaterial(material);
    } else {
      // Se o material está ativo, desativar
      if (material.isDefault) {
        toast.info("Materiais padrão do sistema não podem ser excluídos, apenas desativados.");
      }
      await softDeleteAndRemoveActiveItem(material);
    }
  };

  const handlePermanentlyDeleteMaterial = async (material: Material) => {
    await permanentlyDeleteItem(material);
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

  // CSV content provided by the user
  const userProvidedCsvContent = `Nome do Material,Descrição,Quantidade Traço,Unidade Traço,Quantidade Base,Unidade Base,Preço Total,Funções,Link de Compra 1,Link de Compra 2,Tipo,É Padrão,Está Deletado
Espuma (Agente),Agente espumante para criar a estrutura celular do concreto. Dosagem: 40ml para meio litro de água.,40,kg,1,L,"15,00",Agente Espumante,,,Aditivos,Sim,Não
Silicato de Sódio (Vidro Líquido),Impermeabilizante que retarda a pega e aumenta a resistência final. Torna o material mais forte.,1,mL,5,L,"49,76","Impermeabilizante, Retardante, Melhorador de Resistência",https://www.mercadolivre.com.br/silicato-de-sodio-alcalino-vidro-liquido-frasco-5-litro/p/MLB51905091,,Aditivos,Sim,Não
Ácido Sulfônico,Agente espumante (surfactante) que dá trabalhabilidade e retarda a pega. Base para detergente.,1,mL,1,kg,"35,00","Agente Espumante, Retardante",https://produto.mercadolivre.com.br/MLB-3820192205-acido-sulfnico-1kg-concentrado-uso-profissional-_JM,,Aditivos,Sim,Não
Cimento CPV,"Cimento de alta resistência inicial, ideal para concreto estrutural e obras que exigem desforma rápida.",6,kg,40,kg,"39,00","Aglomerante, Resistência Estrutural, Acelerador de Pega",,,Materiais Básicos,Sim,Não
Gesso,Atua como regulador de pega e contribui para a reação exotérmica.,10,kg,40,kg,"30,00","Regulador de Pega, Ag. Exotérmico",,,Materiais Básicos,Sim,Não
Fibra de Vidro,Dosagem ideal: 1/800 para cada 50kg de produto (aprox. 62.5g). Mínimo de 100g por traço. Uma mão cheia tem aprox. 50-60g.,70,g,9,kg,"105,00","Controle de Fissuras, Resistência Estrutural",https://produto.mercadolivre.com.br/MLB-1972814860-9-kg-de-fibra-de-vidro-picada-para-concreto-e-reboco-_JM,,Agregados,Sim,Não
Cimento CPV,"Cimento de alta resistência inicial, ideal para concreto estrutural e obras que exigem desforma rápida.",50,kg,39.5,kg,"39,00","Aglomerante, Resistência Estrutural, Acelerador de Pega",,,Materiais Básicos,Sim,Não
Macrofibra Estrutural,Macrofibras (geralmente de aço ou polímero) para reforço estrutural do concreto.,3,kg,231,kg,"234,00",Controle de Fissuras,,,Agregados,Não,Não
PLV 2000 NEUTRO,"ADERENCIA, FLEXIBILIDADE","1 COLHER DE CAFE: 1,5 g - 0,2% Do total da masssa",g,,,392,"Co polimero multiuso, acetado de vinila e etileno.
Promove o aumento de aderência permitindo maior durabilidade. ",+55 11 3797-3400,,,,
PLV 4000 ALCALINO REFORÇADO,FLEXIBILIDADE,"1 COLHER DE CAFE: 1,5 g - 0,2% Do total da masssa",g,,,608,"co polimero altamente flexivel em po, composto por acetato de vinila e etileno. Usado para necessidades de alta flexao tração deformação e variacao dimensional, maior durabilidade de produtos.",aditex.com.br,,,,
CIMENTO,"AG.EXOTERMICO, AGREGADO, INDISPENSAVEL",1 SACO DE CIMENTO 50KG,kg,,,30,"USA-SE CPV OU CPII, VAI DEPENDER SE VOCE QUER ESTRUTURAL OU VEDAÇÃO.
EU RECOMENDO O CPII PARA INICIO",,,,,
GESSO,"AG.EXOTERMICO, AGREGADO",Saco 40kg,kg,,,29,Direto de pernambuco,,,,,
CAL VIRGEM (TEM QUE QUEIMAR),"AG.EXOTERMICO, AGREGADO",3 SACOS DE 50KG,g,,,40,Ele é responsavel por gerar calor na massa,,,,,
TERRA VERMELHA PENEIRADA,AGREGADO,12L,kg,,,,"AGREGADO 
MUITA ATENÇÃO PARA QUE A TERRA NÃO SEJA A BASE DE SAIBRO",,,,,
25kg Talco Industrial Brancol DOLOMITA BRANCA,FILLER,2 colheres,g,,,78,"usado corretamente como filler (material de preenchimento fino)
Reduz retração e fissuras",https://produto.mercadolivre.com.br/MLB-3951844389-15kg-talco-industrial-branco-uso-em-resina-carga-mineral-_JM#polycard_client=search-nordic&position=10&search_layout=stack&type=item&tracking_id=317f4431-30d3-41c6-8a25-eaad4edc2779&wid=MLB3951844389&sid=search,,,,
Cloreto de Cálcio ,"ACELERADOR DE PEGA, AG.EXOTERMICO",2 colheres,g,,,31,"MAIS BARATO QUE FORMIATO DE CALCIO E PODE-SE USAR MAIS
(CUIDADO É TIPO UM SAL)",https://www.mercadolivre.com.br/cloreto-de-calcio-po-saco-25-kg--alimenticio/up/MLBU1472118064#polycard_client=search-nordic&searchVariation=MLBU1472118064&wid=MLB4480041430&position=7&search_layout=stack&type=product&tracking_id=0b47bbdf-b04f-422f-aaf4-190df8a6b68c&sid=search,https://www.mercadolivre.com.br/fertilizante-cloreto-de-calcio-27-ca-1kg-ferti-foliar/p/MLB32669534#polycard_client=search-nordic&searchVariation=MLB32669534&wid=MLB4441861930&position=5&search_layout=stack&type=product&tracking_id=b5312f51-b015-475d-9f98-6ab0d9f97b56&sid=search,,,
FIBRA DE VIDRO  10KG,"INDISPENSAVEL, RESISTENCIA ESTRUTURAL","Use luvas de borracha.
A medida é uma mão disso, aproximadamente 60 a 120g.",g,,,105,"1/800 PARA CADA 50KG DE PRODUTO É O IDEAL

100G NO MINIMO",https://produto.mercadolivre.com.br/MLB-1972814860-9-kg-de-fibra-de-vidro-picada-para-concreto-e-reboco-_JM#polycard_client=recommendations_vip-seller_items-above&reco_backend=ranker-retsys-same-seller&reco_model=rk_entity_sameseller&reco_client=vip-seller_items-above&reco_item_pos=0&reco_backend_type=low_level&reco_id=927c6060-79bf-4811-aa87-f75bd8a0d1a0&wid=MLB1972814860&sid=recos,,,,
CAPIM ,AGREGADO,1/800 PARA CADA 50KG,l,,,,"AGREGADO
qualquer fibra aumenta a resistencia a tração e flexão",,,,,
ISOPOR MOIDO 600 L,AGREGADO,6L,l,,,"103,23",AGREGADO,https://produto.mercadolivre.com.br/MLB-4042972687-saco-isopor-moido-em-pedacos-enchimento-obra-600-litros-_JM?attributes=VOLTAGE%3ANjAwIExpdHJvcw%3D%3D&picker=true&searchVariation=187671895435&quantity=1,,,,
Acido Sulfônico - 1kg - Concentrado - Uso Profissional,"INDISPENSAVEL, RETARDANTE","1,5ML ",ml,,,35,"oleoso / dar trabalhabilidade na massa / RETARDANTE de pega
/ base forte para detergente /
se colocar de mais vai demorar mais pra secar o bloco",https://produto.mercadolivre.com.br/MLB-3820192205-acido-sulfnico-1kg-concentrado-uso-profissional-_JM#polycard_client=search-nordic&position=1&search_layout=stack&type=item&tracking_id=b282dab4-ac4f-44b7-97da-81d80324abf3&wid=MLB3820192205&sid=search,https://www.casadosquimicos.com.br/produto/acido-sulfonico-90-1-litro-151372?srsltid=AfmBOooko0OYJSJJN_J2T_ILgZnSo-6bV4GDoWrtq8DNL9nsXYV-befZ,,,
Silicato De Sódio Alcalino ( Vidro Líquido ) Frasco 5 Litro,"AG.EXOTERMICO, IMPERMEABILIZANTE",2ML,ml,,,"49,76",oleoso / impermeabilizante / retarda pega / aumenta resitencia final / vidro liquido / arborite / torna o material forte,https://www.mercadolivre.com.br/silicato-de-sodio-alcalino-vidro-liquido-frasco-5-litro/p/MLB51905091?pdp_filters=item_id:MLB5468942592#wid=MLB5468942592&sid=search&is_advertising=true&searchVariation=MLB51905091&backend_model=search-backend&position=1&search_layout=stack&type=pad&tracking_id=841c1d40-ada5-4473-8385-0c5072200d60&is_advertising=true&ad_domain=VQCATCORE_LST&ad_position=1&ad_click_id=YTUwNDViMmYtNzRlOC00ODU1LTlhNWMtZTMxMjEyZDI1MzZm,,,,
Macrofibra Estrutural Concreto Aguenta 4 Tonelada P/m²,RESISTENCIA ESTRUTURAL,32-kg ,g,,,,microfobras de aço para concreto,https://produto.mercadolivre.com.br/MLB-2706418789-32-kg-macrofibra-estrutural-concreto-aguenta-4-tonelada-pm-_JM?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic,1100,,,
Caulim Em Pó / Silicato De Aluminio Hidratado 1kg,ESPESSAMENTO,2 colheres,g,,,39,"Silicato de alumínio hidratado
Vai vedar os poros do concreto
Pode ser substituito por Filito
3.EXPLICAÇÃO 7:30",https://www.mercadolivre.com.br/caulim-em-po-silicato-de-aluminio-hidratado-creme-1kg/up/MLBU1707549613?pdp_filters=item_id:MLB1095259635,https://produto.mercadolivre.com.br/MLB-3996160279-5kg-caulim-argila-branco-po-tintas-fertilizantes-cermicas-_JM#polycard_client=search-nordic&position=32&search_layout=stack&type=item&tracking_id=d9493a76-60af-433a-a9c7-b36e20f9685e&wid=MLB3996160279&sid=search,,,
Estearato De Calcio - Com 1kg,"-RESITENCIA INICIAL, IMPERMEABILIZANTE, RETARDANTE",2 colheres,g,,,62,"-RETARDA A PEGA DA MASSA
-DIMINUI A RESISTENCIA INICIAL DO BLOCO
-IMPERMEABILIZANTE",https://produto.mercadolivre.com.br/MLB-1703557172-estearato-de-calcio-com-1kg--_JM#polycard_client=search-nordic&position=19&search_layout=stack&type=item&tracking_id=395eb1c7-ed0b-4c17-8b7c-19457f70312a&wid=MLB1703557172&sid=search,,,,
Calcita Carbonato Cálcio Malha 1000 Tinta Seladora,IMPERMEABILIZANTE,2KG - 40%,g,,,21,IMPERMEABILIZANTE,https://produto.mercadolivre.com.br/MLB-5256895114-2kg-calcita-carbonato-calcio-malha-1000-tinta-seladora-_JM#polycard_client=search-nordic&position=30&search_layout=stack&type=item&tracking_id=5b5b0488-744b-408d-ae78-8a1f99155cc0&wid=MLB5256895114&sid=search,,,,
Calcita 325 Cimentos Cal Argamassa Corretor De Ph,IMPERMEABILIZANTE,15KG - 30%,g,,,56,IMPERMEABILIZANTE,https://produto.mercadolivre.com.br/MLB-5232323722-15kg-calcita-325-cimentos-cal-argamassa-corretor-de-ph-_JM#polycard_client=search-nordic&position=23&search_layout=stack&type=item&tracking_id=b4104fe4-9656-49dc-b4b6-c75d57ac67a4&wid=MLB5232323722&sid=search,,,,
FILITO,AGREGADO,5% a 10% do volume de cimento,g,,,65,Resistencia a fissura e diminui a quantidade de cimento,,,,,
Bianco,"AG.EXOTERMICO, PLASTIFICANTE",50ml por 25kg cimento,ml,,,,Plastificante,,,,,
Rebotermic 500g,"AG.EXOTERMICO, HIDROFUGANTE","1 tampa por 50kg de cimento
Usa-se 1,5g",g,,,,HIDROFUGANTE,https://produto.mercadolivre.com.br/MLB-3892433223-rebotermic-impermeabilizante-800g-blinda-reboco-_JM#is_advertising=true&backend_model=search-backend&position=1&search_layout=grid&type=pad&tracking_id=910113f3-aca4-4332-be2f-068b6c11a7c2&is_advertising=true&ad_domain=VQCATCORE_LST&ad_position=1&ad_click_id=ZDU0ZjY0MmUtYTNiOC00NzcyLTg0MTEtODMzNjdhNTdjMTM5,120,,,
HPMC - K60 - Hidroxietilcelulose Cellosize Qp 100 500g,ACELERADOR DE PEGA,"1 COLHER DE CAFE: 1,5 g - 0,2%",g,,,139,"Eter de celulose Premium de alta viscosidade ( HPMC ) Aumenta viscsosidade e retem agua. Melhora o tempo de trabalho, auxilia aderencia mecanica e outors produtos cimenticios",https://produto.mercadolivre.com.br/MLB-2176227464-hidroxietilcelulose-cellosize-qp-100-500g-_JM?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic,ADITEX,,,
AREIA FINA,AGREGADO,15kg,g,,,8,"SEMPRE PENERE, E SEQUE SUA AREIA",,,,,
Formiato de Cálcio,"ACELERADOR DE PEGA, AG.EXOTERMICO","1 COLHER DE CAFE: 1,5 g - 0,2%",g,,,263,"ACELERADOR DE PEGA Aumenta reistencia inicial do produto 
Se encontra no cimento CPV",ADITEX,,,,
SAL DE NAFTALENO,ACELERADOR DE PEGA,,kg,,,,"contem isso no cpV formiato de calcio ou sal de naftaleno como acelarador de pega, e cinzas de auto forno",,,,,
ITAU CIMENTO CPV OBRAS ESPECIAIS 40KG,,,kg,,,45,,JP FERRAGENS,,,,
ITAU CAL 20KG,,,kg,,,35,"Usamos a cal virgem para liberar calor na massa assim
ajudar o processo de aceleração de pega . Ajudando nossos aditivos aceleradores de pega
como FORMIATO DE CALCIO CLORETO DE CALCIO SAL DE NAFTALENO
devemos adicionar 1% do total da massa de cal virgem ex. se você
fez 500 litros de mix deve adicionar 5 litros de cal v",JP FERRAGENS,,,,
AREIA FINA SACO 15KG,,,kg,,,8,,JP FERRAGENS,,,,
FIBRAS ORGANICAS,,,,,,,"50 gramas de fibra por bloco
50gr/15kg",,,,,
Silano/Siloxano ,,,g,,,,para Proteção Superficial,,,,,
ESPUMA,,40ml meio litto,g,,,,,,,,,
Amida 90,"ESPESSAMENTO, ESTABILIZANTE",,ml,,,,"o segredo para espuma estável, cremosa e resistente no concreto celular.",https://produto.mercadolivre.com.br/MLB-3167943560-amida-90-1-litro-_JM#polycard_client=cart_list,,,,
Glicerina,,,ml,,,"31,25",(ESPUMA),,,,,
Lauril,,,ml,,,"15,61",(ESPUMA),https://www.mercadolivre.com.br/p/MLB32361938?pdp_filters=item_id%3AMLB4435572834#polycard_client=cart_list&wid=MLB4435572834&sid=cart,,,,
Goma Xantana,,,g,,,17,(ESPUMA),https://produto.mercadolivre.com.br/MLB-1689721999-goma-xantana-alimenticia-sem-gluten-100g-ingredientes-online-_JM#polycard_client=cart_list,,,,
Alcool Isopropilico,,,ml,,,79,(ESPUMA),https://www.mercadolivre.com.br/alcool-para-limpeza-de-componentes-eletronicos-e-pci-1l/up/MLBU3235192828?pdp_filters=item_id:MLB4092469493#polycard_client=cart_list,,,,
Proteina Hidrolisada,,,ml,,,13,(ESPUMA),https://www.mercadolivre.com.br/p/MLB20973431?pdp_filters=item_id%3AMLB4084304645#polycard_client=cart_list&wid=MLB4084304645&sid=cart,,,,
Sulfato de Aluminio,,,g,,,,SULT,https://www.mercadolivre.com.br/decantador-de-impurezas-2kg-piscina-sulfato-de-aluminio/p/MLB2040171779?pdp_filters=item_id:MLB3861274269#is_advertising=true&searchVariation=MLB2040171779&backend_model=search-backend&position=1&search_layout=grid&type=pad&tracking_id=4acb54fd-5089-4731-a0b6-80b528e9f04f&ad_domain=VQCATCORE_LST&ad_position=1&ad_click_id=YTAwODZkY2MtMjBkYS00Y2NlLTg0ODUtMzgyYTliMTZmODMx,,,,
Nitrato de calcio,,,g,,,"28,9",,https://www.mercadolivre.com.br/nitrato-de-calcio-adubo-soluvel-para-hidroponia-foliar-1-kg/up/MLBU1941795182?has_official_store=false&highlight=false&headerTopBrand=false#polycard_client=search-nordic&search_layout=grid&position=3&type=product&tracking_id=54a41e99-97d4-4ebd-8f35-cfb651572cf5&wid=MLB2090884339&sid=search,,,,
Sorbitol,,,ml,,,,,,,,,
Ácido Esteárico,,,g,,,,,,,,,`;

  React.useEffect(() => {
    if (userId && !dataLoading && allUserCustomMaterials.length === 0) {
      // Only import if user is logged in, data is not loading, and there are no custom materials yet.
      // This prevents re-importing on every page load if materials are already there.
      // This is a one-time import for initial setup.
      importMaterialsFromCsv(userProvidedCsvContent);
    }
  }, [userId, dataLoading, allUserCustomMaterials.length, importMaterialsFromCsv, userProvidedCsvContent]);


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
              <Button variant="outline" className="h-9 px-3 text-sm" onClick={exportMaterialsToCsv}>
                <Download className="h-4 w-4 mr-2" /> Exportar CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            {allMaterialsToDisplay.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-muted-foreground/30 rounded-md text-muted-foreground text-sm">
                <p>Nenhum material encontrado.</p>
                <p className="mt-1">Adicione um novo material ou importe via CSV para começar!</p>
              </div>
            ) : (
              <div className="overflow-x-auto"> {/* Keep overflow-x-auto here to allow scrolling if content is too wide */}
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Quant. Traço</TableHead>
                      <TableHead>Unid. Traço</TableHead>
                      <TableHead>Quant. Compra</TableHead>
                      <TableHead>Unid. Compra</TableHead>
                      <TableHead>Preço Total</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead className="text-center">Funções</TableHead>
                      <TableHead className="text-center">Links</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allMaterialsToDisplay.map((material) => (
                      <TableRow key={material.id} className={cn(material.is_deleted && "opacity-60 bg-muted/50")}>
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
                        <TableCell>
                          {material.is_deleted ? (
                            <span className="inline-flex items-center rounded-md bg-destructive/10 px-2 py-1 text-xs font-medium text-destructive ring-1 ring-inset ring-destructive/20">
                              <XCircle className="h-3 w-3 mr-1" /> Desativado
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-md bg-success/10 px-2 py-1 text-xs font-medium text-success ring-1 ring-inset ring-success/20">
                              Ativo
                            </span>
                          )}
                        </TableCell>
                        <TableCell>{material.traceQuantity.toFixed(2)}</TableCell>
                        <TableCell>{material.traceUnit}</TableCell>
                        <TableCell>{material.baseQuantity.toFixed(2)}</TableCell>
                        <TableCell>{material.baseUnit}</TableCell>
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
                            {material.is_deleted ? (
                              <>
                                <Button variant="outline" size="icon" className="h-8 w-8 text-primary border-primary hover:bg-primary hover:text-white" onClick={() => handleToggleMaterialStatus(material)}>
                                  <Undo2 className="h-4 w-4" />
                                </Button>
                                <Button variant="destructive" size="icon" className="h-8 w-8" onClick={() => handlePermanentlyDeleteMaterial(material)}>
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </>
                            ) : (
                              <Button variant="destructive" size="icon" className="h-8 w-8" onClick={() => handleToggleMaterialStatus(material)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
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