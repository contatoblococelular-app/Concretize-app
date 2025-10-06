import React from "react";
import ProductCard from "@/components/cards/ProductCard";
import { GraduationCap, Calculator, Video, FlaskConical, Settings } from "lucide-react"; // Importando Settings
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
          <h2 className="relative mb-4 inline-block text-4xl font-bold text-foreground after:absolute after:-bottom-2 after:left-1/2 after:h-1 after:w-16 after:-translate-x-1/2 after:rounded-sm after:bg-primary md:text-3xl">
            Nossos Produtos Exclusivos
          </h2>
          <p className="mx-auto mt-5 max-w-3xl text-lg text-muted-foreground md:text-base">
            Curso completo e ferramentas digitais especializadas para sua
            produção
          </p>
        </div>
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Calculadora de Dosagem Digital - AGORA É O PRIMEIRO E GRATUITO */}
          <ProductCard
            icon={Calculator}
            title="Calculadora de Dosagem Digital"
            description="Ferramenta exclusiva para calcular a dosagem perfeita dos materiais para diferentes resistências"
            price={0.0} // Gratuito
            badge="Grátis" // Adicionando badge de Grátis
            onViewDetails={() => navigate("/calculator")} // Redireciona para a nova página
            bgColorClass="bg-blue-600" // Cor de fundo personalizada
            // onAddToCart removido, pois é gratuito
          />
          <ProductCard
            icon={GraduationCap}
            title="Curso Completo de Concreto Celular"
            description="Aprenda todo o processo de fabricação, desde a seleção de materiais até a produção em escala industrial"
            price={0.0} // Alterado para 0.0
            badge="Em Breve" // Alterado para Em Breve
            onViewDetails={() => console.log("Curso em breve")} // Ação para 'Em Breve'
            bgColorClass="bg-green-600" // Cor de fundo personalizada
          />
          <ProductCard
            icon={Video}
            title="Biblioteca de Vídeos Técnicos"
            description="Acesso a vídeos detalhados mostrando cada etapa do processo produtivo"
            price={0.0} // Alterado para 0.0
            badge="Em Breve" // Adicionado badge Em Breve
            onViewDetails={() => console.log("Biblioteca de vídeos em breve")} // Ação para 'Em Breve'
            bgColorClass="bg-orange-600" // Cor de fundo personalizada
          />
          <ProductCard
            icon={FlaskConical} // Novo ícone para Aditivos
            title="Aditivos Especiais"
            description="Aditivos especiais para otimizar a performance e durabilidade do seu concreto celular."
            price={0.0} // Preço 0.0 para 'Em Breve'
            badge="Em Breve"
            onViewDetails={() => console.log("Aditivos em breve")}
            bgColorClass="bg-cyan-600" // Cor de fundo personalizada
          />
          <ProductCard
            icon={Settings} // Ícone para Meus Materiais Personalizados
            title="Meus Materiais Personalizados"
            description="Gerencie seus materiais personalizados, adicione novos e edite os existentes."
            price={0.0} // Gratuito
            badge="Grátis"
            onViewDetails={() => navigate("/custom-materials")} // Redireciona para a nova página
            bgColorClass="bg-purple-500" // Cor de fundo personalizada
          />
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;