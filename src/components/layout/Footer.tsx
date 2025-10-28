import React from "react";
import {
  Facebook,
  Instagram,
  Youtube,
  MessageSquare,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

const Footer: React.FC = () => {
  // SVG background for footer
  const footerBgSvg = `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><g fill="none" stroke="rgba(255, 255, 255, 0.05)" stroke-width="1"><circle cx="50" cy="50" r="8" fill="rgba(255, 255, 255, 0.03)"/><circle cx="150" cy="50" r="8" fill="rgba(255, 255, 255, 0.03)"/><circle cx="100" cy="100" r="10" fill="rgba(255, 255, 255, 0.05)"/><circle cx="50" cy="150" r="8" fill="rgba(255, 255, 255, 0.03)"/><circle cx="150" cy="150" r="8" fill="rgba(255, 255, 255, 0.03)"/><line x1="50" y1="50" x2="100" y2="100"/><line x1="150" y1="50" x2="100" y2="100"/><line x1="100" y1="100" x2="50" y2="150"/><line x1="100" y1="100" x2="150" y2="150"/><line x1="50" y1="50" x2="150" y2="50"/><line x1="50" y1="150" x2="150" y2="150"/></g></svg>')`;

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
    <footer
      className="relative bg-foreground py-20 text-white md:py-16"
      id="footer"
    >
      <div
        className="absolute inset-0 z-0 opacity-50"
        style={{ backgroundImage: footerBgSvg, backgroundSize: "200px 200px" }}
      ></div>
      <div className="container relative z-10">
        <div className="mb-12 grid grid-cols-1 gap-12 text-center sm:text-left md:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col items-center sm:items-start">
            <h3 className="relative mb-6 inline-block text-xl font-semibold text-white after:absolute after:-bottom-2 after:left-0 after:h-[3px] after:w-10 after:rounded-sm after:bg-primary">
              Concreto Celular Pro
            </h3>
            <p className="mb-5 leading-relaxed text-gray-400">
              Especialistas em tecnologia para fabricação de concreto celular de
              alta qualidade.
            </p>
            <div className="mt-4 flex gap-4">
              <a
                href="#"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-300 hover:-translate-y-1 hover:bg-primary"
              >
                <Facebook size={20} />
              </a>
              <a
                href="#"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-300 hover:-translate-y-1 hover:bg-primary"
              >
                <Instagram size={20} />
              </a>
              <a
                href="#"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-300 hover:-translate-y-1 hover:bg-primary"
              >
                <Youtube size={20} />
              </a>
              <a
                href="#"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-300 hover:-translate-y-1 hover:bg-primary"
              >
                <MessageSquare size={20} /> {/* Using MessageSquare for Whatsapp */}
              </a>
            </div>
          </div>

          <div>
            <h3 className="relative mb-6 inline-block text-xl font-semibold text-white after:absolute after:-bottom-2 after:left-0 after:h-[3px] after:w-10 after:rounded-sm after:bg-primary">
              Links Rápidos
            </h3>
            <ul className="list-none">
              <li className="mb-4">
                <a
                  href="#home"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScroll("home");
                  }}
                  className="inline-block text-gray-400 transition-all duration-300 hover:translate-x-1 hover:text-primary"
                >
                  Início
                </a>
              </li>
              <li className="mb-4">
                <a
                  href="#features"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScroll("features");
                  }}
                  className="inline-block text-gray-400 transition-all duration-300 hover:translate-x-1 hover:text-primary"
                >
                  Vantagens
                </a>
              </li>
              <li className="mb-4">
                <a
                  href="#products"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScroll("products");
                  }}
                  className="inline-block text-gray-400 transition-all duration-300 hover:translate-x-1 hover:text-primary"
                >
                  Produtos
                </a>
              </li>
              <li className="mb-4">
                <a
                  href="#testimonials"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScroll("testimonials");
                  }}
                  className="inline-block text-gray-400 transition-all duration-300 hover:translate-x-1 hover:text-primary"
                >
                  Depoimentos
                </a>
              </li>
              <li className="mb-4">
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScroll("contact");
                  }}
                  className="inline-block text-gray-400 transition-all duration-300 hover:translate-x-1 hover:text-primary"
                >
                  Contato
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="relative mb-6 inline-block text-xl font-semibold text-white after:absolute after:-bottom-2 after:left-0 after:h-[3px] after:w-10 after:rounded-sm after:bg-primary">
              Produtos
            </h3>
            <ul className="list-none">
              <li className="mb-4">
                <a
                  href="#"
                  className="inline-block text-gray-400 transition-all duration-300 hover:translate-x-1 hover:text-primary"
                >
                  Curso Completo
                </a>
              </li>
              <li className="mb-4">
                <a
                  href="#"
                  className="inline-block text-gray-400 transition-all duration-300 hover:translate-x-1 hover:text-primary"
                >
                  Calculadora de Dosagem
                </a>
              </li>
              <li className="mb-4">
                <a
                  href="#"
                  className="inline-block text-gray-400 transition-all duration-300 hover:translate-x-1 hover:text-primary"
                >
                  E-book de Receitas
                </a>
              </li>
              <li className="mb-4">
                <a
                  href="#"
                  className="inline-block text-gray-400 transition-all duration-300 hover:translate-x-1 hover:text-primary"
                >
                  Biblioteca de Vídeos
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="relative mb-6 inline-block text-xl font-semibold text-white after:absolute after:-bottom-2 after:left-0 after:h-[3px] after:w-10 after:rounded-sm after:bg-primary">
              Contato
            </h3>
            <p className="mb-4 flex items-center justify-center sm:justify-start text-gray-400">
              <Mail size={18} className="mr-3 text-primary" />{" "}
              contato@concretocelularpro.com.br
            </p>
            <p className="mb-4 flex items-center justify-center sm:justify-start text-gray-400">
              <Phone size={18} className="mr-3 text-primary" /> (11) 99999-9999
            </p>
            <p className="mb-4 flex items-center justify-center sm:justify-start text-gray-400">
              <MapPin size={18} className="mr-3 text-primary" /> São Paulo,
              Brasil
            </p>
          </div>
        </div>
        <div className="relative border-t border-white/10 pt-8 text-center text-sm text-gray-500">
          <p>© 2023 Concreto Celular Pro - Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;