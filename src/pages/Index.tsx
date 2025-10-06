import React, { useEffect } from "react";
import HeroSection from "@/components/sections/HeroSection";
import FeaturesSection from "@/components/sections/FeaturesSection";
import ProductsSection from "@/components/sections/ProductsSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import CTASection from "@/components/sections/CTASection";
import Footer from "@/components/layout/Footer";

const Index = () => {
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
      <main>
        <HeroSection />
        <ProductsSection /> {/* ProductsSection agora vem antes de FeaturesSection */}
        <FeaturesSection />
        <TestimonialsSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;