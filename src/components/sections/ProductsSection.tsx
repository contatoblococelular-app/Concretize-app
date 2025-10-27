import React from "react";
import ProductCard from "@/components/ProductCard";
import { useCart } from "@/hooks/useCart";
import { useNavigate } from "react-router-dom";

const ProductsSection: React.FC = () => {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const products = [
    {
      id: 'calculadora-dosagem-digital',
      name: 'Calculadora de Dosagem Digital',
      description: 'Ferramenta exclusiva para calcular a dosagem perfeita dos materiais para diferentes resistências.',
      price: 0.0,
      imageUrl: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?q=80&w=2076&auto=format&fit=crop',
      isFree: true, // Marcado como gratuito
    },
    // Outros produtos estão temporariamente ocultos
    // {
    //   id: 'curso-completo',
    //   name: 'Curso Completo',
    //   description: 'Aprenda do zero a produzir concreto celular de alta qualidade com nosso curso detalhado.',
    //   price: 497.00,
    //   imageUrl: 'https://images.unsplash.com/photo-1531573532-52016b4559a1?q=80&w=2070&auto=format&fit=crop',
    //   isBestSeller: true,
    // },
    // {
    //   id: 'ebook-receitas',
    //   name: 'E-book de Receitas',
    //   description: 'Um guia completo com diversas receitas de traços para diferentes aplicações e resistências.',
    //   price: 47.00,
    //   imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1974&auto=format&fit=crop',
    // },
  ];

  const handleAddToCart = (product: typeof products[0]) => {
    addToCart(product.id, product.name, product.price);
  };

  // SVG background for products section
  const chemicalBgAltSvg = `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><g fill="none" stroke="rgba(105, 103, 244, 0.1)" stroke-width="1.5"><circle cx="100" cy="100" r="12" fill="rgba(105, 103, 244, 0.15)"/><circle cx="200" cy="100" r="10" fill="rgba(105, 103, 244, 0.12)"/><circle cx="150" cy="180" r="14" fill="rgba(105, 103, 244, 0.18)"/><circle cx="80" cy="200" r="9" fill="rgba(105, 103, 244, 0.12)"/><circle cx="220" cy="200" r="11" fill="rgba(105, 103, 244, 0.14)"/><line x1="100" y1="100" x2="200" y2="100"/><line x1="200" y1="100" x2="150" y2="180"/><line x1="150" y1="180" x2="80" y2="200"/><line x1="150" y1="180" x2="220" y2="200"/><line x1="100" y1="100" x2="150" y2="180"/><line x1="200" y1="100" x2="220" y2="200"/><line x1="100" y1="100" x2="80" y2="200"/></g></svg>')`;

  return (
    <section id="products" className="relative bg-background py-24 md:py-16">
      <div
        className="absolute inset-0 z-0 opacity-70"
        style={{
          backgroundImage: chemicalBgAltSvg,
          backgroundSize: "300px 300px",
        }}
      ></div>
      <div className="container relative z-10">
        <div className="mb-16 text-center md:mb-10">
          <h2 className="relative mb-4 inline-block text-3xl font-bold text-foreground after:absolute after:-bottom-2 after:left-1/2 after:h-1 after:w-16 after:-translate-x-1/2 after:rounded-sm after:bg-primary md:text-4xl">
            Nossos Produtos
          </h2>
          <p className="mx-auto mt-5 max-w-3xl text-base text-muted-foreground md:text-lg">
            Soluções completas para você dominar a produção de concreto celular.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={product.isFree ? undefined : handleAddToCart} // Não adiciona ao carrinho se for gratuito
              onNavigate={product.id === 'calculadora-dosagem-digital' ? () => navigate('/calculator') : undefined} // Navega para a calculadora
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;