import React from 'react';
import { Material } from '@/types/materials';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit, Trash2, Star, StarOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MaterialCardProps {
  material: Material;
  onEdit: (material: Material) => void;
  onDelete: (materialId: string) => void;
  onToggleDefault: (material: Material) => void;
}

const MaterialCard: React.FC<MaterialCardProps> = ({ material, onEdit, onDelete, onToggleDefault }) => {
  return (
    <Card className="relative group">
      <CardHeader>
        <CardTitle className="flex justify-between items-center">
          {material.name}
          <div className="flex-shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full text-muted-foreground hover:bg-accent/80"
              onClick={() => onEdit(material)}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full text-muted-foreground hover:bg-accent/80"
              onClick={() => onDelete(material.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            {/*
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "h-8 w-8 rounded-full",
                material.isDefault ? "text-yellow-500 hover:bg-yellow-100" : "text-muted-foreground hover:bg-accent/80"
              )}
              onClick={() => onToggleDefault(material)}
            >
              {material.isDefault ? <StarOff className="h-4 w-4" /> : <Star className="h-4 w-4" />}
            </Button>
            */}
          </div>
        </CardTitle>
        <CardDescription>{material.description || "Sem descrição"}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">Tipo: {material.type}</p>
        <p className="text-sm text-muted-foreground">Preço: R$ {material.fullPrice.toFixed(2)}</p>
        {material.functionDescriptions && material.functionDescriptions.length > 0 && (
          <div className="mt-2">
            <h4 className="text-sm font-medium">Funções:</h4>
            <ul className="list-disc list-inside text-sm text-muted-foreground">
              {material.functionDescriptions.map((func, index) => (
                <li key={index}>{func}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MaterialCard;