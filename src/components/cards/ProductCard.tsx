import React from "react";
import { Button } from "@/components/ui/button";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  price: number;
  badge?: string;
  onAddToCart?: () => void;
  onViewDetails: () => void;
  bgColorClass?: string; // Nova prop para a cor de fundo do ícone
}

const ProductCard: React.FC<ProductCardProps> = ({
  icon: IconComponent,
  title,
  description,
  price,
  badge,
  onAddToCart,
  onViewDetails,
  bgColorClass = "bg-primary", // Cor padrão se não for fornecida
}) => {
  const isFree = price === 0;

  return (
    <div className="product-card flex flex-col overflow-hidden rounded-lg border bg-card shadow-lg transition-all duration-300 ease-in-out hover:scale-[1.02] hover:shadow-xl">
      {badge && (
        <span className="absolute right-0 top-0 rounded-bl-lg bg-primary px-3 py-1 text-xs font-semibold uppercase text-primary-foreground">
          {badge}
        </span>
      )}
      <div
        className={cn(
          "relative flex h-52 items-center justify-center text-6xl text-white",
          bgColorClass, // Usando a nova prop para a cor de fundo
        )}
      >
        {IconComponent && <IconComponent className="h-24 w-24" />} {/* Ícone maior */}
      </div>
      <div className="flex flex-grow flex-col p-6">
        <h3 className="mb-2 text-xl font-semibold text-foreground">{title}</h3>
        <p className="mb-4 flex-grow text-muted-foreground">{description}</p>
        <div className="mt-auto flex items-center justify-between">
          <span
            className={cn(
              "text-3xl font-extrabold leading-none", // Aumentado o tamanho e o peso da fonte
              isFree ? "text-success" : "text-primary", // Usando text-success para "Grátis"
            )}
          >
            {isFree ? "Grátis" : `R$ ${price.toFixed(2).replace(".", ",")}`}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onViewDetails}>
              Ver Detalhes
            </Button>
            {!isFree && (
              <Button onClick={onAddToCart}>Adicionar ao Carrinho</Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;