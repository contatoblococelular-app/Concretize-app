import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingCart } from "lucide-react";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isNew?: boolean;
  isBestSeller?: boolean;
  isFree?: boolean; // Adicionado para indicar produtos gratuitos
}

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void; // Tornar opcional
  onNavigate?: () => void; // Nova prop para navegação
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, onNavigate }) => {
  return (
    <Card className="relative flex h-full flex-col overflow-hidden rounded-lg shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl">
      <div className="relative h-48 w-full overflow-hidden">
        <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
        <div className="absolute left-4 top-4 flex flex-col gap-2">
          {product.isNew && (
            <span className="rounded-full bg-green-500 px-3 py-1 text-xs font-semibold text-white">
              Novo
            </span>
          )}
          {product.isBestSeller && (
            <span className="rounded-full bg-yellow-500 px-3 py-1 text-xs font-semibold text-white">
              Mais Vendido
            </span>
          )}
          {product.isFree && (
            <span className="rounded-full bg-blue-500 px-3 py-1 text-xs font-semibold text-white">
              Grátis
            </span>
          )}
        </div>
      </div>
      <CardHeader className="flex-grow">
        <CardTitle className="text-xl font-semibold text-foreground">{product.name}</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-sm text-muted-foreground">{product.description}</p>
        <p className="mt-2 text-lg font-bold text-primary">
          {product.isFree ? "Grátis" : `R$ ${product.price.toFixed(2).replace(".", ",")}`}
        </p>
      </CardContent>
      <CardFooter>
        {onNavigate ? (
          <Button className="w-full" onClick={onNavigate}>
            Acessar Calculadora
          </Button>
        ) : (
          <Button className="w-full" onClick={() => onAddToCart && onAddToCart(product)}>
            <ShoppingCart className="mr-2 h-4 w-4" /> Adicionar ao Carrinho
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default ProductCard;