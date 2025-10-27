import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom"; // Removed Navigate
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import CalculatorPage from "./pages/CalculatorPage";
import MaterialManagerPage from "./pages/MaterialManagerPage";
import HeaderComponent from "@/components/layout/HeaderComponent";
import CartModal from "@/components/CartModal";
import { useCart } from "@/hooks/useCart";
import { AuthProvider } from "./contexts/AuthContext"; // useAuth is no longer needed here
import { CalculatorProvider } from "./contexts/CalculatorContext";
import React from "react";

const queryClient = new QueryClient();

// ProtectedRoute is no longer needed as login is removed
// const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const { user, loading } = useAuth();

//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
//         Carregando autenticação...
//       </div>
//     );
//   }

//   if (!user) {
//     return <Navigate to="/login" replace />;
//   }

//   return (<>{children}</>);
// };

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
          {/* Login route removed */}
          <Route
            path="/calculator"
            element={
              // ProtectedRoute removed, app is now open access
              <CalculatorPage />
            }
          />
          <Route
            path="/material-manager"
            element={
              // ProtectedRoute removed, app is now open access
              <MaterialManagerPage />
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
        <Sonner />
        <AuthProvider>
          <CalculatorProvider>
            <AppContent />
          </CalculatorProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;