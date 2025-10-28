import React from "react";
import AppButton from "@/components/AppButton";
import WhatsAppButton from "@/components/WhatsAppButton"; // Importando o novo componente

const CTASection: React.FC = () => {
  // SVG background for CTA section
  const ctaBgSvg = `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><g fill="none" stroke="rgba(255, 255, 255, 0.08)" stroke-width="1.5"><circle cx="100" cy="100" r="12" fill="rgba(255, 255, 255, 0.1)"/><circle cx="200" cy="100" r="10" fill="rgba(255, 255, 255, 0.08)"/><circle cx="150" cy="180" r="14" fill="rgba(255, 255, 255, 0.12)"/><circle cx="80" cy="200" r="9" fill="rgba(255, 255, 255, 0.08)"/><circle cx="220" cy="200" r="11" fill="rgba(255, 255, 255, 0.1)"/><line x1="100" y1="100" x2="200" y2="100"/><line x1="200" y1="100" x2="150" y2="180"/><line x1="150" y1="180" x2="80" y2="200"/><line x1="150" y1="180" x2="220" y2="200"/><line x1="100" y1="100" x2="150" y2="180"/><line x1="200" y1="100" x2="220" y2="200"/><line x1="100" y1="100" x2="80" y2="200"/></g></svg>')`;

  const smoothScroll = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      window.scrollTo({
        top: target.offsetTop - 80, // Adjust for fixed header height
        behavior: "smooth",
      });
    }
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-gradient-to-br from-primary to-primary-dark py-24 text-center text-white md:py-16"
    >
      <div
        className="absolute inset-0 z-0 opacity-30"
        style={{ backgroundImage: ctaBgSvg, backgroundSize: "300px 300px" }}
      ></div>
      <div className="container relative z-10">
        <h2 className="mb-5 text-4xl font-bold md:text-3xl">
          Pronto para Revolucionar sua Produção?
        </h2>
        <p className="mx-auto mb-10 max-w-3xl text-xl opacity-90 md:text-lg">
          Adquira agora nosso curso completo e as ferramentas digitais
          especializadas
        </p>
        <div className="flex flex-col items-center justify-center gap-4 md:flex-row"> {/* Adicionado flexbox para alinhar botões */}
          <AppButton onClick={() => smoothScroll("products")}>
            Garanta seu Acesso
          </AppButton>
          <WhatsAppButton link="https://chat.whatsapp.com/F0MLkuM57KfL3bp3CVjrgt">
            Entrar no Grupo de Estudos
          </WhatsAppButton>
        </div>
      </div>
    </section>
  );
};

export default CTASection;