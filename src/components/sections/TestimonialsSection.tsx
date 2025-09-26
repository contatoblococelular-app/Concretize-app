import React from "react";
import TestimonialCard from "@/components/cards/TestimonialCard";

const TestimonialsSection: React.FC = () => {
  return (
    <section id="testimonials" className="relative bg-white py-24 md:py-16">
      <div className="absolute left-0 top-0 z-0 h-36 w-full bg-background"></div>
      <div className="container relative z-10">
        <div className="mb-16 text-center md:mb-10">
          <h2 className="relative mb-4 inline-block text-3xl font-bold text-foreground after:absolute after:-bottom-2 after:left-1/2 after:h-1 after:w-16 after:-translate-x-1/2 after:rounded-sm after:bg-primary md:text-4xl">
            O Que Nossos Alunos Dizem
          </h2>
          <p className="mx-auto mt-5 max-w-3xl text-base text-muted-foreground md:text-lg">
            Depoimentos reais de quem já transformou sua produção com nosso
            método
          </p>
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          <TestimonialCard
            text="O curso mudou completamente meu negócio! Aprendi a produzir blocos de alta qualidade e reduzi meus custos em 40%. Recomendo para todos da construção civil."
            authorName="José Carlos"
            authorTitle="Proprietário de Construtora"
            authorInitials="JC"
          />
          <TestimonialCard
            text="As ferramentas digitais são incríveis! A calculadora de dosagem me economizou semanas de testes. Agora tenho a dosagem perfeita em segundos."
            authorName="Maria Alice"
            authorTitle="Engenheira Civil"
            authorInitials="MA"
          />
          <TestimonialCard
            text="Compramos o pacote completo e valeu cada centavo. Os vídeos técnicos são claros e objetivos. Hoje temos uma produção eficiente e de qualidade."
            authorName="Roberto Silva"
            authorTitle="Fabricante de Blocos"
            authorInitials="RS"
          />
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;