import React from "react";
import { ShoppingCart, UserCircle, RefreshCw } from "lucide-react"; // Changed LogOut to RefreshCw
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import MobileNav from "./MobileNav";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext"; // Still need useAuth for signOut
import { Button } from "@/components/ui/button";

interface HeaderProps {
  cartCount: number;
  toggleCart: () => void;
}

const HeaderComponent: React.FC<HeaderProps> = ({ cartCount, toggleCart }) => {
  const [scrolled, setScrolled] = React.useState(false);
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const { user, signOut } = useAuth(); // Only user and signOut are relevant now

  React.useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("change", handleScroll); // Changed to removeEventListener("change")
  }, []);

  const smoothScroll = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      window.scrollTo({
        top: target.offsetTop - 80,
        behavior: "smooth",
      });
    }
  };

  const handleHomeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    navigate("/");
  };

  const handleNewSession = async () => {
    await signOut(); // This will clear the guestId and generate a new one
    navigate("/"); // Redirect to home or calculator after new session
  };

  return (
    <header
      className={cn(
        "relative fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-screen-xl w-[calc(100%-2rem)] bg-background/95 backdrop-blur-md transition-all duration-300 ease-in-out rounded-3xl overflow-hidden border border-border shadow-sm",
        scrolled && "shadow-lg",
      )}
    >
      <div className="absolute top-1 right-3 text-xs text-muted-foreground/50 select-none">
        v.0.31
      </div>
      <div className="container flex items-center justify-between py-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center">
          <img
            src="https://i.imgur.com/lsiDvgt.png"
            alt="Logo Concreto Celular Pro"
            className="mr-4 h-[50px] transition-transform duration-300 ease-in-out hover:scale-105"
          />
          <div className="flex flex-col">
            <div className="text-2xl font-bold text-foreground">Concretize</div>
            <div className="text-sm font-light text-muted-foreground">Soluções Construtivas</div>
          </div>
        </div>

        {isMobile ? (
          <div className="flex items-center gap-4">
            {user && (
              <div className="flex items-center text-muted-foreground text-sm">
                <UserCircle className="h-5 w-5 mr-1" />
                {user.username}
              </div>
            )}
            <MobileNav cartCount={cartCount} toggleCart={toggleCart} smoothScroll={smoothScroll} />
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
              {user && (
                <li className="ml-8 flex items-center gap-2">
                  <UserCircle className="h-5 w-5 text-muted-foreground" />
                  <span className="font-medium text-muted-foreground">{user.username}</span>
                  <Button variant="ghost" size="icon" onClick={handleNewSession} className="ml-2">
                    <RefreshCw className="h-5 w-5 text-muted-foreground hover:text-primary" />
                  </Button>
                </li>
              )}
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
};

export default HeaderComponent;