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
  const isComingSoon = badge === "Em Breve";

  return (
    <div className="product-card relative flex flex-col overflow-hidden rounded-lg border bg-card shadow-lg transition-all duration-300 ease-in-out hover:scale-[1.02] hover:shadow-xl">
      {badge && (
        <span className="absolute right-5 top-5 z-10 rounded-full bg-destructive px-3 py-1 text-xs font-semibold text-white">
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
        <div className="mt-auto flex flex-col items-center gap-4">
          <span
            className={cn(
              "text-2xl font-bold leading-none",
              isComingSoon ? "text-muted-foreground" : (isFree ? "text-success" : "text-primary"),
            )}
          >
            {isComingSoon ? "Em Breve" : (isFree ? "Grátis" : `R$ ${price.toFixed(2).replace(".", ",")}`)}
          </span>
          <div className="flex flex-col w-full gap-2"> {/* Alterado para flex-col */}
            <Button variant="outline" onClick={onViewDetails} className="w-full"> {/* Alterado para w-full */}
              Ver Detalhes
            </Button>
            {!isFree && !isComingSoon && ( // O botão "Adicionar ao Carrinho" só aparece se não for gratuito e não for 'Em Breve'
              <Button onClick={onAddToCart} className="w-full"> {/* Alterado para w-full */}
                Adicionar ao Carrinho
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;