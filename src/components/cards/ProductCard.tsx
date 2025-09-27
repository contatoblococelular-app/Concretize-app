import React from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  title: string;
  description: string;
  price: string;
  priceDetails: string;
  features: string[];
  isPopular?: boolean;
  buttonText: string;
  onButtonClick: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  title,
  description,
  price,
  priceDetails,
  features,
  isPopular = false,
  buttonText,
  onButtonClick,
}) => {
  // Altera a descrição dinamicamente se o título for "Comunidade Exclusiva"
  const finalDescription = title === "Comunidade Exclusiva"
    ? "Acesso a um acervo de videos e ideias de formas, design, otimizações de trabalho entre outros."
    : description;

  return (
    <div
      className={cn(
        "flex h-full flex-col rounded-2xl border bg-card p-8 shadow-sm transition-all duration-300",
        isPopular ? "border-primary shadow-lg" : "border-border"
      )}
    >
      {isPopular && (
        <div className="mb-4 text-center font-semibold text-primary">
          Mais Popular
        </div>
      )}
      <h3 className="mb-2 text-xl font-semibold text-foreground">{title}</h3>
      <p className="mb-4 flex-grow text-muted-foreground">{finalDescription}</p>
      <div className="mt-auto flex flex-col items-center gap-4">
        <span
          className={cn(
            "text-4xl font-bold text-foreground",
            isPopular && "text-primary"
          )}
        >
          {price}
        </span>
        <span className="text-sm text-muted-foreground">{priceDetails}</span>
        <Button
          onClick={onButtonClick}
          className={cn(
            "w-full",
            isPopular ? "bg-primary hover:bg-primary/90" : "bg-secondary hover:bg-secondary/90 text-secondary-foreground"
          )}
        >
          {buttonText}
        </Button>
        <ul className="mt-4 w-full space-y-2 text-left">
          {features.map((feature, index) => (
            <li key={index} className="flex items-center">
              <CheckCircle className="mr-2 h-5 w-5 text-green-500" />
              <span className="text-muted-foreground">{feature}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default ProductCard;