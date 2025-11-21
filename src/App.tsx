import { Toaster } from "@/components/ui/toaster";
    import { Toaster as Sonner } from "@/components/ui/sonner";
    import { TooltipProvider } from "@/components/ui/tooltip";
    import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
    import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
    import Index from "./pages/Index";
    import NotFound from "./pages/NotFound";
    import CalculatorPage from "./pages/CalculatorPage";
    import MaterialManagerPage from "./pages/MaterialManagerPage"; // Importando a nova página
    import HeaderComponent from "@/components/layout/HeaderComponent";
    import CartModal from "@/components/CartModal";
    import { useCart } from "@/hooks/useCart";
    import Login from "./pages/Login"; // Importando a página de Login
    import { AuthProvider, useAuth } from "./contexts/AuthContext"; // Importando AuthProvider e useAuth
    import { CalculatorProvider } from "./contexts/CalculatorContext"; // Importando CalculatorProvider
    import React from "react"; // Importando React para o componente ProtectedRoute

    const queryClient = new QueryClient();

    // Componente para proteger rotas
    const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
      const { user, loading } = useAuth();

      if (loading) {
        return (
          <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
            Carregando autenticação...
          </div>
        );
      }

      if (!user) {
        return <Navigate to="/login" replace />;
      }

      return (<>{children}</>);
    };

    const AppContent = () => {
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
      } = useCart();

      return (
        <BrowserRouter>
          <HeaderComponent cartCount={cartCount} toggleCart={toggleCart} />
          <main className="pt-[80px]">
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route
                path="/calculator"
                element={
                  <ProtectedRoute>
                    <CalculatorPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/material-manager" // Nova rota
                element={
                  <ProtectedRoute>
                    <MaterialManagerPage />
                  </ProtectedRoute>
                }
              />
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
          />
        </BrowserRouter>
      );
    };

    const App = () => {
      return (
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <AuthProvider>
              <CalculatorProvider> {/* Wrap with CalculatorProvider */}
                <AppContent />
              </CalculatorProvider>
            </AuthProvider>
          </TooltipProvider>
        </QueryClientProvider>
      );
    };

    export default App;