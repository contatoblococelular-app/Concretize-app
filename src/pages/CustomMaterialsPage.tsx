import React from "react";
import { Link } from "react-router-dom";
import { Settings } from "lucide-react";

const CustomMaterialsPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-6 text-center">
      <Settings className="h-24 w-24 text-primary mb-6 animate-pulse" />
      <h1 className="text-4xl font-bold text-primary mb-4">Meus Materiais Personalizados</h1>
      <p className="text-lg text-muted-foreground mb-8 max-w-prose">
        Aqui você poderá gerenciar seus materiais personalizados, adicionar novos itens à sua biblioteca e editar os detalhes dos materiais existentes.
      </p>
      <Link to="/calculator">
        <button className="px-6 py-3 bg-primary text-white rounded-full font-semibold hover:bg-primary-dark transition-colors duration-300">
          Voltar para a Calculadora
        </button>
      </Link>
    </div>
  );
};

export default CustomMaterialsPage;