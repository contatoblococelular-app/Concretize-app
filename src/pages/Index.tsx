"use client";

import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const IndexPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4">
      <h1 className="text-4xl font-bold mb-6">Bem-vindo à Calculadora de Traços</h1>
      <p className="text-lg text-center mb-8 max-w-prose">
        Gerencie seus materiais e calcule as proporções para seus projetos de construção.
      </p>
      <Link to="/calculator">
        <Button size="lg">Ir para a Calculadora</Button>
      </Link>
    </div>
  );
};

export default IndexPage;