import React from "react";
import { Link } from "react-router-dom";
import { Wrench } from "lucide-react";

const CalculatorPageII: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-6 text-center">
      <Wrench className="h-24 w-24 text-primary mb-6 animate-bounce" />
      <h1 className="text-4xl font-bold text-primary mb-4">Calculadora II</h1>
      <p className="text-lg text-muted-foreground mb-8 max-w-prose">
        Esta página está em construção. Em breve, você terá acesso a funcionalidades avançadas para seus traços de concreto!
      </p>
      <Link to="/">
        <button className="px-6 py-3 bg-primary text-white rounded-full font-semibold hover:bg-primary-dark transition-colors duration-300">
          Voltar para o Início
        </button>
      </Link>
    </div>
  );
};

export default CalculatorPageII;