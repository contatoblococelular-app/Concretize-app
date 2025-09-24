import React from "react";
import { LucideIcon } from "lucide-react";
import AppButton from "@/components/AppButton";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  price: number;
  badge?: string;
  onAddToCart?: () => void; // Tornando opcional
  onViewDetails: () => void;
  className?: string;
}

const ProductCard: React.FC<ProductCardProps> = ({
  icon: Icon,
  title,
  description,
  price,
  badge,
  onAddToCart,
  onViewDetails,
  className,
}) => {
  // SVG background for product image
  const productImgSvg = `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><g fill="none" stroke="rgba(255, 255, 255, 0.1)" stroke-width="1"><circle cx="30" cy="30" r="5" fill="rgba(255, 255, 255, 0.1)"/><circle cx="70" cy="30" r="5" fill="rgba(255, 255, 255, 0.1)"/><circle cx="50" cy="50" r="6" fill="rgba(255, 255, 255, 0.15)"/><circle cx="30" cy="70" r="5" fill="rgba(255, 255, 255, 0.1)"/><circle cx="70" cy="70" r="5" fill="rgba(255, 255, 255, 0.1)"/><line x1="30" y1="30" x2="50" y2="50"/><line x1="70" y1="30" x2="50" y2="50"/><line x1="50" y1="50" x2="30" y2="70"/><line x1="50" y1="50" x2="70" y2="70"/><line x1="30" y1="30" x2="70" y2="30"/><line x1="30" y1="70" x2="70" y2="70"/></g></svg>')`;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl bg-white shadow-md transition-all duration-300 ease-in-out hover:-translate-y-2 hover:shadow-lg",
        className,
      )}
    >
      {badge && (
        <span className="absolute right-5 top-5 z-10 rounded-full bg-destructive px-3 py-1 text-xs font-semibold text-white">
          {badge}
        </span>
      )}
      <div
        className="relative flex h-52 items-center justify-center bg-gradient-to-br from-primary to-primary-dark text-6xl text-white"
        style={{ backgroundImage: productImgSvg, backgroundSize: "100px 100px" }}
      >
        <Icon size={64} />
      </div>
      <div className="p-8">
        <h3 className="mb-4 text-xl font-semibold text-foreground">{title}</h3>
        <p className="mb-6 text-muted-foreground">{description}</p>
        <div className="mb-6 text-3xl font-bold text-primary">
          {price === 0 ? "Grátis" : `R$ ${price.toFixed(2).replace(".", ",")}`}
        </div>
        <div className="flex flex-col gap-4 md:flex-row">
          {onAddToCart && ( // Renderiza o botão apenas se onAddToCart for fornecido
            <AppButton onClick={onAddToCart}>Adicionar ao Carrinho</AppButton>
          )}
          <AppButton variant={onAddToCart ? "outline" : "primary"} onClick={onViewDetails}>
            Ver Detalhes
          </AppButton>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;