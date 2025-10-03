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
            className="mr-4 h-[60px] transition-transform duration-300 ease-in-out hover:scale-105" // Aumentado h-[60px]
          />
          <div className="flex flex-col">
            <div className="text-3xl font-bold text-foreground">Concretize</div> {/* Aumentado text-3xl */}
            <div className="text-base font-light text-muted-foreground">Soluções Construtivas</div> {/* Aumentado text-base */}
          </div>
        </div>

        {isMobile ? (
          <div className="flex items-center gap-4">
            {user && profile && (
              <div className="flex items-center text-muted-foreground text-base"> {/* Aumentado text-base */}
                <UserCircle className="h-6 w-6 mr-1" /> {/* Aumentado h-6 w-6 */}
                {profile.username}
              </div>
            )}
            <MobileNav cartCount={cartCount} toggleCart={toggleCart} smoothScroll={smoothScroll} navigate={navigate} />
          </div>
        ) : (
          <nav>
            <ul className="flex list-none items-center">
              <li className="ml-10"> {/* Aumentado ml-10 */}
                <a
                  href="/"
                  onClick={handleHomeClick}
                  className="relative font-semibold text-muted-foreground transition-colors hover:text-primary after:absolute after:bottom-[-5px] after:left-0 after:h-[2px] after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full text-lg" // Aumentado text-lg, font-semibold
                >
                  Início
                </a>
              </li>
              <li className="ml-10"> {/* Aumentado ml-10 */}
                <a
                  href="#features"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScroll("features");
                  }}
                  className="relative font-semibold text-muted-foreground transition-colors hover:text-primary after:absolute after:bottom-[-5px] after:left-0 after:h-[2px] after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full text-lg" // Aumentado text-lg, font-semibold
                >
                  Vantagens
                </a>
              </li>
              <li className="ml-10"> {/* Aumentado ml-10 */}
                <a
                  href="#products"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScroll("products");
                  }}
                  className="relative font-semibold text-muted-foreground transition-colors hover:text-primary after:absolute after:bottom-[-5px] after:left-0 after:h-[2px] after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full text-lg" // Aumentado text-lg, font-semibold
                >
                  Produtos
                </a>
              </li>
              <li className="ml-10"> {/* Aumentado ml-10 */}
                <a
                  href="#testimonials"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScroll("testimonials");
                  }}
                  className="relative font-semibold text-muted-foreground transition-colors hover:text-primary after:absolute after:bottom-[-5px] after:left-0 after:h-[2px] after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full text-lg" // Aumentado text-lg, font-semibold
                >
                  Depoimentos
                </a>
              </li>
              <li className="ml-10"> {/* Aumentado ml-10 */}
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScroll("contact");
                  }}
                  className="relative font-semibold text-muted-foreground transition-colors hover:text-primary after:absolute after:bottom-[-5px] after:left-0 after:h-[2px] after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full text-lg" // Aumentado text-lg, font-semibold
                >
                  Contato
                </a>
              </li>
              <li className="relative ml-5 cursor-pointer text-xl text-muted-foreground transition-colors hover:text-primary" onClick={toggleCart}>
                <ShoppingCart className="h-6 w-6" /> {/* Aumentado h-6 w-6 */}
                <span className="absolute -right-3 -top-3 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-sm font-bold text-white"> {/* Aumentado h-6 w-6, text-sm, -right-3 -top-3 */}
                  {cartCount}
                </span>
              </li>
              {user && profile && (
                <li className="ml-8 flex items-center gap-2">
                  <UserCircle className="h-6 w-6 text-muted-foreground" /> {/* Aumentado h-6 w-6 */}
                  <span className="font-medium text-muted-foreground text-base">{profile.username}</span> {/* Aumentado text-base */}
                  <Button variant="ghost" size="icon" onClick={handleLogout} className="ml-2">
                    <LogOut className="h-6 w-6 text-muted-foreground hover:text-primary" /> {/* Aumentado h-6 w-6 */}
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