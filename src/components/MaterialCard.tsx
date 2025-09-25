import React from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Pencil } from "lucide-react"; // Importando Pencil
import { Material } from "@/types/materials";
import { cn } from "@/lib/utils";

interface MaterialCardProps {
  material: Material;
  onAdd: (material: Material) => void;
  onEdit: (material: Material) => void; // Nova prop para edição
  isAdded: boolean;
}

const MaterialCard: React.FC<MaterialCardProps> = ({ material, onAdd, onEdit, isAdded }) => {
  return (
    <Card className={cn(
      "flex flex-col justify-between h-full transition-all duration-200 ease-in-out",
      isAdded ? "opacity-60 cursor-not-allowed" : "hover:shadow-lg hover:-translate-y-1"
    )}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-foreground">{material.name}</CardTitle>
        <CardDescription className="text-sm text-muted-foreground min-h-[40px]">{material.description}</CardDescription>
        {material.functionDescription && (
          <p className="text-xs text-primary font-medium mt-1">Função: {material.functionDescription}</p>
        )}
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          Preço por {material.baseQuantity} {material.baseUnit}: <span className="font-medium text-foreground">R$ {material.fullPrice.toFixed(2).replace(".", ",")}</span>
        </p>
      </CardContent>
      <CardFooter className="flex flex-col gap-2"> {/* Ajustado para flex-col para botões */}
        <Button
          onClick={() => onAdd(material)}
          disabled={isAdded}
          className="w-full"
          variant={isAdded ? "secondary" : "default"}
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          {isAdded ? "Adicionado" : "Adicionar"}
        </Button>
        <Button
          onClick={() => onEdit(material)}
          className="w-full"
          variant="outline"
        >
          <Pencil className="mr-2 h-4 w-4" /> Editar
        </Button>
      </CardFooter>
    </Card>
  );
};

export default MaterialCard;