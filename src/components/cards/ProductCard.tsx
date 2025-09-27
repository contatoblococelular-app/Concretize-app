import React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

interface ProductCardProps {
  title: string;
  description: string;
  price: string;
  link: string;
  imgSrc: string;
  comingSoon?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ title, description, price, link, imgSrc, comingSoon }) => {
  const navigate = useNavigate();

  const handleClick = (e: React.MouseEvent) => {
    if (comingSoon || link === "#") {
      e.preventDefault();
      return;
    }
    navigate(link);
  };

  return (
    <div
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card shadow-lg transition-transform duration-300 ease-in-out hover:scale-105 hover:shadow-xl",
        comingSoon && "grayscale cursor-not-allowed"
      )}
    >
      <img src={imgSrc} alt={title} className="h-48 w-full object-cover" />
      <div className="flex flex-grow flex-col p-6">
        <h3 className="mb-2 text-xl font-semibold text-foreground">{title}</h3>
        <p className="mb-4 flex-grow text-muted-foreground">{description}</p>
        <div className="mt-auto flex flex-col items-center gap-4">
          <span
            className={cn(
              "text-2xl font-bold",
              comingSoon ? "text-muted-foreground" : "text-primary"
            )}
          >
            {price}
          </span>
          <Button
            onClick={handleClick}
            className={cn("w-full")}
            disabled={comingSoon}
            aria-disabled={comingSoon}
          >
            {comingSoon ? "Em Breve" : "Acessar"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;