import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import CalculatorPage from "./pages/CalculatorPage";
import HeaderComponent from "@/components/layout/HeaderComponent";
import CartModal from "@/components/CartModal";
import { useCart } from "@/hooks/useCart";
import Login from "./pages/Login";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { CalculatorProvider } from "./contexts/CalculatorContext";
import CustomMaterialsPage from "./pages/CustomMaterialsPage";
import ProjectPage from "./pages/ProjectPage"; // Importar a nova página
import React from "react";

const queryClient = new QueryClient();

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
    <> {/* Fragmento React para envolver os elementos */}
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
            path="/custom-materials"
            element={
              <ProtectedRoute>
                <CustomMaterialsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/calculator-ii"
            element={
              <ProtectedRoute>
                <ProjectPage /> {/* Usar ProjectPage aqui */}
              </ProtectedRoute>
            }
          />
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
    </>
  );
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Sonner />
        <AuthProvider>
          <CalculatorProvider>
            <BrowserRouter> {/* BrowserRouter agora envolve AppContent */}
              <AppContent />
            </BrowserRouter>
          </CalculatorProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;