import React from "react";
import { ShoppingCart, LogOut, UserCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import MobileNav from "./MobileNav";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  cartCount: number;
  toggleCart: () => void;
}

const HeaderComponent: React.FC<HeaderProps> = ({ cartCount, toggleCart }) => {
  const [scrolled, setScrolled] = React.useState(false);
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const { user, profile, signOut, loading } = useAuth();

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
        top: target.offsetTop - 80,
        behavior: "smooth",
      });
    }
  };

  const handleHomeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    navigate("/");
  };

  const handleLogout = async () => {
    await signOut();
    navigate("/login");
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
            className="mr-4 h-[50px] transition-transform duration-300 ease-in-out hover:scale-105" // Revertido h-[50px]
          />
          <div className="flex flex-col">
            <div className="text-2xl font-bold text-foreground">Concretize</div> {/* Revertido text-2xl */}
            <div className="text-sm font-light text-muted-foreground">Soluções Construtivas</div> {/* Revertido text-sm */}
          </div>
        </div>

        {isMobile ? (
          <div className="flex items-center gap-4">
            {user && profile && (
              <div className="flex items-center text-muted-foreground text-sm"> {/* Revertido text-sm */}
                <UserCircle className="h-5 w-5 mr-1" /> {/* Revertido h-5 w-5 */}
                {profile.username}
              </div>
            )}
            <MobileNav cartCount={cartCount} toggleCart={toggleCart} smoothScroll={smoothScroll} navigate={navigate} />
          </div>
        ) : (
          <nav>
            <ul className="flex list-none items-center">
              <li className="ml-8"> {/* Revertido ml-8 */}
                <a
                  href="/"
                  onClick={handleHomeClick}
                  className="relative font-semibold text-muted-foreground transition-colors hover:text-primary after:absolute after:bottom-[-5px] after:left-0 after:h-[2px] after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full text-base" // Revertido text-base
                >
                  Início
                </a>
              </li>
              <li className="ml-8"> {/* Revertido ml-8 */}
                <a
                  href="#features"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScroll("features");
                  }}
                  className="relative font-semibold text-muted-foreground transition-colors hover:text-primary after:absolute after:bottom-[-5px] after:left-0 after:h-[2px] after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full text-base" // Revertido text-base
                >
                  Vantagens
                </a>
              </li>
              <li className="ml-8"> {/* Revertido ml-8 */}
                <a
                  href="#products"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScroll("products");
                  }}
                  className="relative font-semibold text-muted-foreground transition-colors hover:text-primary after:absolute after:bottom-[-5px] after:left-0 after:h-[2px] after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full text-base" // Revertido text-base
                >
                  Produtos
                </a>
              </li>
              <li className="ml-8"> {/* Revertido ml-8 */}
                <a
                  href="#testimonials"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScroll("testimonials");
                  }}
                  className="relative font-semibold text-muted-foreground transition-colors hover:text-primary after:absolute after:bottom-[-5px] after:left-0 after:h-[2px] after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full text-base" // Revertido text-base
                >
                  Depoimentos
                </a>
              </li>
              <li className="ml-8"> {/* Revertido ml-8 */}
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScroll("contact");
                  }}
                  className="relative font-semibold text-muted-foreground transition-colors hover:text-primary after:absolute after:bottom-[-5px] after:left-0 after:h-[2px] after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full text-base" // Revertido text-base
                >
                  Contato
                </a>
              </li>
              <li className="relative ml-5 cursor-pointer text-base text-muted-foreground transition-colors hover:text-primary" onClick={toggleCart}>
                <ShoppingCart className="h-5 w-5" /> {/* Revertido h-5 w-5 */}
                <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-xs font-bold text-white"> {/* Revertido h-5 w-5, text-xs, -right-2 -top-2 */}
                  {cartCount}
                </span>
              </li>
              {user && profile && (
                <li className="ml-8 flex items-center gap-2">
                  <UserCircle className="h-5 w-5 text-muted-foreground" /> {/* Revertido h-5 w-5 */}
                  <span className="font-medium text-muted-foreground text-sm">{profile.username}</span> {/* Revertido text-sm */}
                  <Button variant="ghost" size="icon" onClick={handleLogout} className="ml-2">
                    <LogOut className="h-5 w-5 text-muted-foreground hover:text-primary" /> {/* Revertido h-5 w-5 */}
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