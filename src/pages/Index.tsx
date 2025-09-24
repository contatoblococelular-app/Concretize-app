import React, { useEffect } from "react";
// import HeaderComponent from "@/components/layout/HeaderComponent"; // Removido
import HeroSection from "@/components/sections/HeroSection";
import FeaturesSection from "@/components/sections/FeaturesSection";
import ProductsSection from "@/components/sections/ProductsSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import CTASection from "@/components/sections/CTASection";
import Footer from "@/components/layout/Footer";
// import CartModal from "@/components/CartModal"; // Removido
// import { useCart } from "@/hooks/useCart"; // Removido

const Index = () => {
  // O hook useCart e o estado do carrinho agora estão no App.tsx
  // const {
  //   cart,
  //   cartCount,
  //   cartTotal,
  //   isCartOpen,
  //   toggleCart,
  //   updateQuantity,
  //   removeFromCart,
  //   clearCart,
  //   checkout,
  // } = useCart();

  // Add animation on scroll effect
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: "0px",
      threshold: 0.1,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animate-fadeInUp");
          entry.target.classList.remove("opacity-0", "translate-y-5");
        } else {
          // Optional: reset animation when out of view
          // entry.target.classList.remove("animate-fadeInUp");
          // entry.target.classList.add("opacity-0", "translate-y-5");
        }
      });
    }, observerOptions);

    const cards = document.querySelectorAll(
      ".feature-card, .product-card, .testimonial-card",
    );
    cards.forEach((card) => {
      card.classList.add("opacity-0", "translate-y-5"); // Initial state for animation
      card.classList.add("transition-all", "duration-700", "ease-out"); // Add transition properties
      observer.observe(card);
    });

    return () => {
      cards.forEach((card) => observer.unobserve(card));
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* HeaderComponent agora é renderizado no App.tsx */}
      {/* <HeaderComponent cartCount={cartCount} toggleCart={toggleCart} /> */}
      <main>
        <HeroSection />
        <FeaturesSection />
        <ProductsSection />
        <TestimonialsSection />
        <CTASection />
      </main>
      <Footer />
      {/* CartModal agora é renderizado no App.tsx */}
      {/* <CartModal
        isOpen={isCartOpen}
        onClose={toggleCart}
        cartItems={cart}
        cartTotal={cartTotal}
        updateQuantity={updateQuantity}
        removeFromCart={removeFromCart}
        clearCart={clearCart}
        checkout={checkout}
      /> */}
    </div>
  );
};

export default Index;