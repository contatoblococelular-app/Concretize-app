import React from "react";
import { Link } from "react-router-dom";
import AppButton from "@/components/AppButton";

const CalculatorPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-6 text-center">
      <h1 className="text-5xl font-bold text-primary mb-6 animate-[fadeInUp_1s_ease-out]">
        Calculadora de Dosagem Digital
      </h1>
      <p className="text-xl text-muted-foreground max-w-2xl mb-8 animate-[fadeInUp_1s_ease-out] animation-delay-1s">
        Bem-vindo à sua ferramenta exclusiva para calcular a dosagem perfeita dos materiais para diferentes resistências do concreto celular.
        Esta página será o lar da sua calculadora!
      </p>
      <div className="flex flex-col sm:flex-row gap-4 animate-[fadeInUp_1s_ease-out] animation-delay-2s">
        <AppButton onClick={() => alert("Funcionalidade da calculadora em breve!")}>
          Usar Calculadora (Em Breve)
        </AppButton>
        <Link to="/">
          <AppButton variant="outline">
            Voltar para a Página Inicial
          </AppButton>
        </Link>
      </div>
    </div>
  );
};

export default CalculatorPage;