import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import CalculatorPage from "./pages/CalculatorPage";
import MaterialEditorPage from "./pages/MaterialEditorPage"; // Importando a nova página
import HeaderComponent from "@/components/layout/HeaderComponent"; // Importando HeaderComponent
import CartModal from "@/components/CartModal"; // Importando CartModal
import { useCart } from "@/hooks/useCart"; // Importando useCart

const queryClient = new QueryClient();

const App = () => {
  const {
    cart,
    cartCount,
    cartTotal,
    isCartOpen,
    toggleCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    checkout,
  } = useCart(); // Inicializando useCart aqui

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <HeaderComponent cartCount={cartCount} toggleCart={toggleCart} /> {/* Renderizando HeaderComponent aqui */}
          <main className="pt-[80px]"> {/* Adicionando padding-top para compensar o header fixo */}
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/calculator" element={<CalculatorPage />} />
              <Route path="/material-editor" element={<MaterialEditorPage />} /> {/* Nova rota */}
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <CartModal
            isOpen={isCartOpen}
            onClose={toggleCart}
            cartItems={cart}
            cartTotal={cartTotal}
            updateQuantity={updateQuantity}
            removeFromCart={removeFromCart}
            clearCart={clearCart}
            checkout={checkout}
          /> {/* Renderizando CartModal aqui */}
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;