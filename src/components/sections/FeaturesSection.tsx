import React from "react";
import FeatureCard from "@/components/cards/FeatureCard";
import {
  Leaf,
  ShieldCheck,
  Thermometer,
  Gauge,
  Flame,
  DollarSign,
} from "lucide-react";

const FeaturesSection: React.FC = () => {
  // SVG background for features section
  const chemicalBgSvg = `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><g fill="none" stroke="rgba(105, 103, 244, 0.15)" stroke-width="1"><circle cx="50" cy="50" r="8" fill="rgba(105, 103, 244, 0.2)"/><circle cx="150" cy="50" r="8" fill="rgba(105, 103, 244, 0.2)"/><circle cx="100" cy="100" r="10" fill="rgba(105, 103, 244, 0.3)"/><circle cx="50" cy="150" r="8" fill="rgba(105, 103, 244, 0.2)"/><circle cx="150" cy="150" r="8" fill="rgba(105, 103, 244, 0.2)"/><line x1="50" y1="50" x2="100" y2="100"/><line x1="150" y1="50" x2="100" y2="100"/><line x1="100" y1="100" x2="50" y2="150"/><line x1="100" y1="100" x2="150" y2="150"/><line x1="50" y1="50" x2="150" y2="50"/><line x1="50" y1="150" x2="150" y2="150"/></g></svg>')`;

  return (
    <section id="features" className="relative bg-white py-24 md:py-16">
      <div
        className="absolute inset-0 z-0 opacity-60"
        style={{ backgroundImage: chemicalBgSvg, backgroundSize: "200px 200px" }}
      ></div>
      <div className="container relative z-10">
        <div className="mb-16 text-center md:mb-10">
          <h2 className="relative mb-4 inline-block text-3xl font-bold text-foreground after:absolute after:-bottom-2 after:left-1/2 after:h-1 after:w-16 after:-translate-x-1/2 after:rounded-sm after:bg-primary md:text-4xl">
            Por Que Escolher Nosso Método?
          </h2>
          <p className="mx-auto mt-5 max-w-3xl text-base text-muted-foreground md:text-lg">
            Descubra as vantagens exclusivas do concreto celular e nossa
            metodologia de ensino
          </p>
        </div>
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3">
          <FeatureCard
            icon={Leaf}
            title="Sustentável"
            description="Tecnologia ecologicamente correta com baixo impacto ambiental e materiais renováveis"
          />
          <FeatureCard
            icon={ShieldCheck}
            title="Alta Resistência"
            description="Blocos com excelente resistência mecânica e durabilidade comprovada em diversas condições"
          />
          <FeatureCard
            icon={Thermometer}
            title="Isolamento Térmico"
            description="Propriedades superiores de isolamento térmico e acústico para maior conforto"
          />
          <FeatureCard
            icon={Gauge}
            title="Rápida Aplicação"
            description="Facilidade no manuseio e instalação, reduzindo tempo e custos da obra"
          />
          <FeatureCard
            icon={Flame}
            title="Resistente ao Fogo"
            description="Alta resistência ao fogo, aumentando a segurança das edificações"
          />
          <FeatureCard
            icon={DollarSign}
            title="Custo-Benefício"
            description="Redução significativa nos custos de construção e manutenção a longo prazo"
          />
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;