import React from "react";
import AppButton from "@/components/AppButton";
import { cn } from "@/lib/utils";

const HeroSection: React.FC = () => {
  const smoothScroll = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      window.scrollTo({
        top: target.offsetTop - 80, // Adjust for fixed header height
        behavior: "smooth",
      });
    }
  };

  // SVG background for hero section
  const heroBgSvg = `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><g fill="none" stroke="rgba(255, 255, 255, 0.08)" stroke-width="2"><circle cx="100" cy="100" r="15" fill="rgba(255, 255, 255, 0.1)"/><circle cx="300" cy="100" r="12" fill="rgba(255, 255, 255, 0.08)"/><circle cx="200" cy="200" r="18" fill="rgba(255, 255, 255, 0.12)"/><circle cx="100" cy="300" r="14" fill="rgba(255, 255, 255, 0.09)"/><circle cx="300" cy="300" r="16" fill="rgba(255, 255, 255, 0.11)"/><line x1="100" y1="100" x2="300" y2="100"/><line x1="300" y1="100" x2="200" y2="200"/><line x1="200" y1="200" x2="100" y2="300"/><line x1="200" y1="200" x2="300" y2="300"/><line x1="100" y1="100" x2="200" y2="200"/><line x1="300" y1="100" x2="300" y2="300"/><line x1="100" y1="100" x2="100" y2="300"/><line x1="100" y1="300" x2="300" y2="300"/></g></svg>')`;

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[url('https://images.unsplash.com/photo-1587293855524-86fc6e4f3e0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1950&q=80')] bg-cover bg-center py-44 text-center text-white md:py-32"
    >
      {/* Overlay para o gradiente */}
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-primary to-primary-dark opacity-90"></div>
      {/* Overlay para o padrão SVG */}
      <div
        className="absolute inset-0 z-0 opacity-60"
        style={{ backgroundImage: heroBgSvg, backgroundSize: "400px 400px" }}
      ></div>
      <div className="floating absolute left-[10%] top-[10%] h-20 w-20 rounded-full bg-white/10 animate-float"></div>
      <div className="floating absolute left-[80%] top-[70%] h-32 w-32 rounded-full bg-white/10 animate-float animation-delay-1s"></div>
      <div className="floating absolute left-[5%] top-[40%] h-16 w-16 rounded-full bg-white/10 animate-float animation-delay-2s"></div>

      <div className="container relative z-10 animate-[fadeInUp_1s_ease-out]">
        <h1 className="mb-5 text-5xl font-bold text-white drop-shadow-lg md:text-4xl">
          Domine a Arte do Concreto Celular
        </h1>
        <p className="mx-auto mb-10 max-w-3xl text-xl opacity-90 md:text-lg">
          Aprenda técnicas avançadas e utilize ferramentas digitais
          especializadas para produzir blocos de concreto celular de alta
          qualidade
        </p>
        <div className="flex flex-col items-center justify-center gap-4 md:flex-row">
          <AppButton variant="light" onClick={() => smoothScroll("products")}>
            Explorar Produtos
          </AppButton>
          <AppButton
            variant="light" // Usando a nova variante 'light'
            onClick={() => smoothScroll("features")}
          >
            Conheça as Vantagens
          </AppButton>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;