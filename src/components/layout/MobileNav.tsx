import React from "react";
    import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
    import { Button } from "@/components/ui/button";
    import { Menu, ShoppingCart, UserCircle, LogOut } from "lucide-react"; // Adicionado UserCircle e LogOut
    import { cn } from "@/lib/utils";
    import { NavigateFunction } from "react-router-dom";
    import { useAuth } from "@/contexts/AuthContext"; // Importando useAuth

    interface MobileNavProps {
      cartCount: number;
      toggleCart: () => void;
      smoothScroll: (id: string) => void;
      navigate: NavigateFunction;
    }

    const MobileNav: React.FC<MobileNavProps> = ({ cartCount, toggleCart, smoothScroll, navigate }) => {
      const [isOpen, setIsOpen] = React.useState(false);
      const { user, profile, signOut } = useAuth(); // Usando useAuth

      const handleLinkClick = (id: string) => {
        if (id === "home") {
          navigate("/");
        } else {
          smoothScroll(id);
        }
        setIsOpen(false);
      };

      const handleLogout = async () => {
        await signOut();
        navigate("/login");
        setIsOpen(false);
      };

      return (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden">
              <Menu className="h-6 w-6" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[250px] sm:w-[300px] p-6">
            <SheetHeader className="mb-8">
              <SheetTitle className="text-2xl font-bold text-foreground">Concretize</SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-6">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick("home");
                }}
                className="text-lg font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                Início
              </a>
              <a
                href="#features"
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick("features");
                }}
                className="text-lg font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                Vantagens
              </a>
              <a
                href="#products"
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick("products");
                }}
                className="text-lg font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                Produtos
              </a>
              <a
                href="#testimonials"
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick("testimonials");
                }}
                className="text-lg font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                Depoimentos
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick("contact");
                }}
                className="text-lg font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                Contato
              </a>
              <div className="relative mt-4 cursor-pointer text-xl text-muted-foreground transition-colors hover:text-primary flex items-center gap-2" onClick={() => { toggleCart(); setIsOpen(false); }}>
                <div className="relative">
                  <ShoppingCart className="h-6 w-6" />
                  <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-xs font-bold text-white">
                    {cartCount}
                  </span>
                </div>
                <span className="text-lg font-medium">Carrinho</span>
              </div>
              {user && profile && (
                <>
                  <div className="flex items-center gap-2 text-lg font-medium text-muted-foreground">
                    <UserCircle className="h-6 w-6" />
                    <span>{profile.username}</span>
                  </div>
                  <Button
                    variant="ghost"
                    className="flex items-center justify-start gap-2 text-lg font-medium text-muted-foreground hover:text-primary"
                    onClick={handleLogout}
                  >
                    <LogOut className="h-6 w-6" />
                    <span>Sair</span>
                  </Button>
                </>
              )}
            </nav>
          </SheetContent>
        </Sheet>
      );
    };

    export default MobileNav;