import React from "react";
import { ShoppingCart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import MobileNav from "./MobileNav";
import { useNavigate } from "react-router-dom"; // Importando useNavigate

interface HeaderProps {
  cartCount: number;
  toggleCart: () => void;
}

const HeaderComponent: React.FC<HeaderProps> = ({ cartCount, toggleCart }) => {
  const [scrolled, setScrolled] = React.useState(false);
  const isMobile = useIsMobile();
  const navigate = useNavigate(); // Inicializando useNavigate

  React.useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const smoothScroll = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      window.scrollTo({
        top: target.offsetTop - 80, // Adjust for fixed header height
        behavior: "smooth",
      });
    }
  };

  const handleHomeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    navigate("/"); // Navega para a página principal
  };

  return (
    <header
      className={cn(
        "fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-screen-xl w-[calc(100%-2rem)] bg-white/95 backdrop-blur-md transition-all duration-300 ease-in-out rounded-3xl overflow-hidden", // Adicionado rounded-3xl, max-w-screen-xl, w-[calc(100%-2rem)], top-4, left-1/2, -translate-x-1/2 e overflow-hidden
        scrolled && "shadow-lg",
      )}
    >
      <div className="container flex items-center justify-between py-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center">
          {/* Placeholder for logo image */}
          <img
            src="https://i.imgur.com/lsiDvgt.png"
            alt="Logo Concreto Celular Pro"
            className="mr-4 h-[50px] transition-transform duration-300 ease-in-out hover:scale-105"
          />
          <div className="text-2xl font-bold text-foreground">Concretize</div>
        </div>

        {isMobile ? (
          <div className="flex items-center gap-4">
            <MobileNav cartCount={cartCount} toggleCart={toggleCart} smoothScroll={smoothScroll} navigate={navigate} />
          </div>
        ) : (
          <nav>
            <ul className="flex list-none items-center">
              <li className="ml-8">
                <a
                  href="/"
                  onClick={handleHomeClick}
                  className="relative font-medium text-muted-foreground transition-colors hover:text-primary after:absolute after:bottom-[-5px] after:left-0 after:h-[2px] after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full"
                >
                  Início
                </a>
              </li>
              <li className="ml-8">
                <a
                  href="#features"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScroll("features");
                  }}
                  className="relative font-medium text-muted-foreground transition-colors hover:text-primary after:absolute after:bottom-[-5px] after:left-0 after:h-[2px] after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full"
                >
                  Vantagens
                </a>
              </li>
              <li className="ml-8">
                <a
                  href="#products"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScroll("products");
                  }}
                  className="relative font-medium text-muted-foreground transition-colors hover:text-primary after:absolute after:bottom-[-5px] after:left-0 after:h-[2px] after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full"
                >
                  Produtos
                </a>
              </li>
              <li className="ml-8">
                <a
                  href="#testimonials"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScroll("testimonials");
                  }}
                  className="relative font-medium text-muted-foreground transition-colors hover:text-primary after:absolute after:bottom-[-5px] after:left-0 after:h-[2px] after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full"
                >
                  Depoimentos
                </a>
              </li>
              <li className="ml-8">
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScroll("contact");
                  }}
                  className="relative font-medium text-muted-foreground transition-colors hover:text-primary after:absolute after:bottom-[-5px] after:left-0 after:h-[2px] after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full"
                >
                  Contato
                </a>
              </li>
              <li className="relative ml-5 cursor-pointer text-xl text-muted-foreground transition-colors hover:text-primary" onClick={toggleCart}>
                <ShoppingCart className="h-5 w-5" />
                <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-xs font-bold text-white">
                  {cartCount}
                </span>
              </li>
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
};

export default HeaderComponent;