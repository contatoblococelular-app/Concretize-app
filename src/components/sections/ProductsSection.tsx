import React from "react";
import ProductCard from "@/components/cards/ProductCard";
import { useCart } from "@/hooks/useCart";
import { useNavigate } from "react-router-dom";

const ProductsSection: React.FC = () => {
  const { addToCart } = useCart();
  const navigate = useNavigate();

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
            Nossos Planos
          </h2>
          <p className="mx-auto mt-5 max-w-3xl text-base text-muted-foreground md:text-lg">
            Escolha o plano ideal para suas necessidades e comece a produzir com mais eficiência.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3">
          <ProductCard
            title="Plano Gratuito"
            description="Comece a otimizar seus traços hoje mesmo com nossa ferramenta essencial."
            price="Grátis"
            priceDetails="Para sempre"
            features={[
              "Calculadora de Dosagem",
              "Biblioteca de Materiais Padrão",
              "Salvar até 3 traços",
              "Exportar para PDF",
            ]}
            buttonText="Acessar Calculadora"
            onButtonClick={() => navigate("/calculator")}
          />
          <ProductCard
            title="Plano Profissional"
            description="Desbloqueie todo o potencial da nossa plataforma com o curso completo e ferramentas avançadas."
            price="R$ 497"
            priceDetails="Pagamento único"
            features={[
              "Tudo do plano Gratuito",
              "Curso Completo em vídeo",
              "Materiais personalizados ilimitados",
              "Salvar traços ilimitados",
            ]}
            isPopular={true}
            buttonText="Comprar Agora"
            onButtonClick={() => addToCart('plano-pro', 'Plano Profissional', 497)}
          />
          <ProductCard
            title="Comunidade Exclusiva"
            description="Acesso a um acervo de videos e ideias de formas, design, otimizações de trabalho entre outros."
            price="R$ 29"
            priceDetails="/mês"
            features={[
              "Grupo de estudos no WhatsApp",
              "Lives com especialistas",
              "Networking com produtores",
              "Acesso a vídeos exclusivos",
            ]}
            buttonText="Assinar Agora"
            onButtonClick={() => addToCart('comunidade', 'Comunidade Exclusiva', 29)}
          />
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;