import React from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu, ShoppingCart } from "lucide-react";
import { cn } from "@/lib/utils";
import { NavigateFunction } from "react-router-dom"; // Importando NavigateFunction

interface MobileNavProps {
  cartCount: number;
  toggleCart: () => void;
  smoothScroll: (id: string) => void;
  navigate: NavigateFunction; // Adicionando a prop navigate
}

const MobileNav: React.FC<MobileNavProps> = ({ cartCount, toggleCart, smoothScroll, navigate }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  const handleLinkClick = (id: string) => {
    if (id === "home") {
      navigate("/"); // Navega para a página principal
    } else {
      smoothScroll(id);
    }
    setIsOpen(false); // Fecha o sheet após clicar em um link
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden">
          <Menu className="h-7 w-7" /> {/* Aumentado h-7 w-7 */}
          <span className="sr-only">Toggle navigation menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[250px] sm:w-[300px] p-6">
        <SheetHeader className="mb-8">
          <SheetTitle className="text-3xl font-bold text-foreground">Concretize</SheetTitle> {/* Aumentado text-3xl */}
        </SheetHeader>
        <nav className="flex flex-col gap-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick("home");
            }}
            className="text-xl font-medium text-muted-foreground hover:text-primary transition-colors" // Aumentado text-xl
          >
            Início
          </a>
          <a
            href="#features"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick("features");
            }}
            className="text-xl font-medium text-muted-foreground hover:text-primary transition-colors" // Aumentado text-xl
          >
            Vantagens
          </a>
          <a
            href="#products"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick("products");
            }}
            className="text-xl font-medium text-muted-foreground hover:text-primary transition-colors" // Aumentado text-xl
          >
            Produtos
          </a>
          <a
            href="#testimonials"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick("testimonials");
            }}
            className="text-xl font-medium text-muted-foreground hover:text-primary transition-colors" // Aumentado text-xl
          >
            Depoimentos
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick("contact");
            }}
            className="text-xl font-medium text-muted-foreground hover:text-primary transition-colors" // Aumentado text-xl
          >
            Contato
          </a>
          <div className="relative mt-4 cursor-pointer text-xl text-muted-foreground transition-colors hover:text-primary flex items-center gap-2" onClick={() => { toggleCart(); setIsOpen(false); }}>
            <div className="relative"> {/* Adicionado um div relativo para posicionar o badge */}
              <ShoppingCart className="h-7 w-7" /> {/* Aumentado h-7 w-7 */}
              <span className="absolute -right-3 -top-3 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-sm font-bold text-white"> {/* Aumentado h-6 w-6, text-sm, -right-3 -top-3 */}
                {cartCount}
              </span>
            </div>
            <span className="text-xl font-medium">Carrinho</span> {/* Aumentado text-xl */}
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
};

export default MobileNav;